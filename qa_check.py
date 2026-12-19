"""
P5-Math-Quest 自動化 QA 巡檢腳本
模擬 iPad 視窗巡檢目標網址（預設 https://p5-math-quest.jeanhim.workers.dev/），
覆蓋 RPG 冒險大廳、全部 8 個已開放課題秘笈圖、24 款副任小遊戲註冊與跨三章互動、
以及主線副本作答流程。支援 --url 與 --no-report 參數供本機回歸測試。
"""

import argparse
from datetime import datetime
from pathlib import Path
import sys
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

DEFAULT_TARGET_URL = "https://p5-math-quest.jeanhim.workers.dev/"
REPORT_PATH = Path(__file__).resolve().parent / "BUG_REPORT.md"
IPAD_VIEWPORT = {"width": 820, "height": 1180}

UNLOCKED_TOPICS = [
    "p5_multi_digit",
    "p5_fraction_add_sub",
    "p5_polygon_area",
    "p5_fraction_mul",
    "p5_algebra_intro",
    "p5_compound_barchart",
    "p5_ancient_numerals",
    "p5_circle",
]

SAMPLE_MINIGAMES = [
    ("p5_multi_digit", "md_grade_slicer"),
    ("p5_compound_barchart", "bc_scale_scanner"),
    ("p5_circle", "cir_parts_scanner"),
]


def check_images_in_dom(page, scope_name: str) -> list[str]:
    """檢查當前頁面中所有可見 <img> 是否成功載入。"""
    results = page.evaluate(
        """() => {
            const imgs = Array.from(document.querySelectorAll('img'));
            return imgs.map(img => ({
                src: img.getAttribute('src') || '',
                complete: img.complete,
                naturalWidth: img.naturalWidth,
                visible: !!(img.offsetWidth || img.offsetHeight || img.getClientRects().length)
            }));
        }"""
    )
    broken = []
    for item in results:
        if item["visible"] and (not item["complete"] or item["naturalWidth"] == 0):
            broken.append(f"[{scope_name}] 圖片載入失敗: {item['src']}")
    return broken


def _mark_crash(errors: list[str]) -> None:
    errors.append("頁面發生 Crash（瀏覽器分頁崩潰）")


def run_qa(target_url: str, write_report: bool = True) -> int:
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    parsed = urlparse(target_url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    is_local = parsed.hostname in ("127.0.0.1", "localhost")

    console_errors: list[str] = []
    page_errors: list[str] = []
    http_errors: list[str] = []
    broken_images: list[str] = []
    repro_steps: list[str] = []

    http_status = None
    crashed = False
    cheat_sheets_ok = False
    minigames_ok = False
    interaction_ok = False
    minigames_detail = ""
    interaction_detail = ""

    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(headless=True)
        except Exception:
            browser = p.chromium.launch(headless=True, channel="chrome")

        context = browser.new_context(
            viewport=IPAD_VIEWPORT,
            has_touch=True,
            is_mobile=True,
            device_scale_factor=2,
        )
        page = context.new_page()

        def on_console(msg):
            if msg.type != "error":
                return
            if is_local and "ERR_NAME_NOT_RESOLVED" in msg.text:
                return
            console_errors.append(msg.text)

        page.on("console", on_console)
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on("crash", lambda: _mark_crash(page_errors))
        page.on(
            "response",
            lambda res: http_errors.append(f"HTTP {res.status} - {res.url}")
            if res.status >= 400 and origin in res.url
            else None,
        )
        page.on(
            "requestfailed",
            lambda req: http_errors.append(f"FAILED ({req.failure}) - {req.url}")
            if origin in req.url
            else None,
        )

        try:
            # (a) 開啟主頁並確認 HTTP 200 與 RPG 大廳渲染
            repro_steps.append(f"1. 使用 iPad 視窗 ({IPAD_VIEWPORT['width']}x{IPAD_VIEWPORT['height']}) 開啟 {target_url}")
            response = page.goto(target_url, wait_until="networkidle", timeout=30000)
            http_status = response.status if response else 0
            if http_status != 200:
                http_errors.append(f"主頁面回傳狀態碼 {http_status}（預期 200）")

            page.wait_for_selector("#topicCardsGrid > div", timeout=15000)
            broken_images.extend(check_images_in_dom(page, "RPG 主選單大廳"))

            # (b) 逐一開啟全部 8 個已開放課題秘笈圖並確認載入正常
            repro_steps.append("2. 巡檢全部 8 個已開放課題秘笈彈窗與圖片載入狀態")
            for tid in UNLOCKED_TOPICS:
                page.evaluate(f"openCheatSheetForTopic('{tid}', true)")
                page.wait_for_selector("#cheatSheetModal:not(.hidden)", timeout=8000)
                page.wait_for_timeout(200)
                broken_images.extend(check_images_in_dom(page, f"秘笈 {tid}"))
                page.evaluate("closeCheatSheetModal()")
                page.wait_for_timeout(120)
            cheat_sheets_ok = len(broken_images) == 0

            # (c) 驗證 P5MiniGames 24 款註冊、RPG 副任公會與跨三章小遊戲進出 unmount()
            repro_steps.append("3. 檢查副任公會與 24 款小遊戲註冊，並跨三章抽測小遊戲啟動與返回")
            mg_stats = page.evaluate(
                """() => ({
                    total: window.P5MiniGames ? window.P5MiniGames.getAllGames().length : 0,
                    topics: window.P5MiniGames ? window.P5MiniGames.getRegisteredTopicIds() : []
                })"""
            )
            if mg_stats["total"] < 24:
                raise RuntimeError(f"預期至少 24 款小遊戲，實際只有 {mg_stats['total']} 款")

            guild_tab = page.locator("button:has-text('副任公會')").first
            if guild_tab.count() > 0:
                guild_tab.click()
                page.wait_for_timeout(250)
                guild_txt = page.locator("#hubView").inner_text()
                if "24" not in guild_txt:
                    raise RuntimeError("副任公會畫面未顯示 24 款小遊戲總數")

            for tid, gid in SAMPLE_MINIGAMES:
                page.evaluate(f"openMiniGameHub('{tid}')")
                page.wait_for_selector("#miniGameHubView:not(.hidden)", timeout=6000)
                btn = page.locator(f'[data-launch-mg="{gid}"]')
                if btn.count() == 0:
                    raise RuntimeError(f"找不到小遊戲啟動按鈕：{tid}/{gid}")
                btn.click()
                page.wait_for_selector("#miniGamePlayView:not(.hidden)", timeout=6000)
                page.wait_for_timeout(200)
                page.evaluate("closeMiniGamePlay()")
                page.wait_for_selector("#miniGameHubView:not(.hidden)", timeout=6000)

            page.evaluate("goHome()")
            page.wait_for_selector("#hubView:not(.hidden)", timeout=6000)
            minigames_ok = True
            minigames_detail = f"已註冊 {mg_stats['total']} 款小遊戲，跨三章抽測與 unmount 正常"

            # (d) 進入第一個可玩主線副本並完成一次作答
            repro_steps.append("4. 進入主線副本（p5_multi_digit）、開啟秘笈並點擊作答確認回饋")
            page.evaluate("prepareTopic('p5_multi_digit')")
            page.wait_for_selector("#cheatSheetModal:not(.hidden)", timeout=8000)
            page.locator("#csStartBtn").click()
            page.wait_for_selector("#quizView:not(.hidden)", timeout=8000)
            page.wait_for_selector("#questionText", timeout=8000)
            page.wait_for_timeout(300)
            broken_images.extend(check_images_in_dom(page, "戰鬥關卡"))

            option_btns = page.locator("#optionsGrid .option-btn")
            opt_count = option_btns.count()
            if opt_count == 0:
                raise RuntimeError("找不到任何能量炮作答選項 (.option-btn)")

            passed_question = False
            for i in range(opt_count):
                btn = option_btns.nth(i)
                if btn.is_disabled():
                    continue
                btn.click()
                page.wait_for_selector("#feedbackBox:not(.hidden)", timeout=5000)
                if page.locator("#nextBtn:not(.hidden)").count() > 0:
                    passed_question = True
                    break

            interaction_ok = passed_question
            interaction_detail = (
                "成功進入主線副本、完成作答並觸發下一關按鈕"
                if passed_question
                else "觸發作答回饋，但未出現下一關按鈕"
            )

        except Exception as exc:
            crashed = True
            page_errors.append(f"互動巡檢例外：{exc}")
        finally:
            context.close()
            browser.close()

    all_passed = (
        http_status == 200
        and not crashed
        and len(console_errors) == 0
        and len(page_errors) == 0
        and len(http_errors) == 0
        and len(broken_images) == 0
        and cheat_sheets_ok
        and minigames_ok
        and interaction_ok
    )

    status_line = "STATUS: PASSED" if all_passed else "STATUS: FAILED"

    lines = [
        "# P5-Math-Quest 自動化 QA 巡檢報告",
        "",
        status_line,
        f"- **巡檢時間：** {timestamp}",
        f"- **目標網址：** {target_url}",
        f"- **模擬裝置：** iPad ({IPAD_VIEWPORT['width']}x{IPAD_VIEWPORT['height']}, Touch)",
        "",
        "## 檢測項目摘要",
        f"- **(a) HTTP 狀態碼：** {http_status} {'✅' if http_status == 200 else '❌'}",
        f"- **(b) JS Console / 頁面異常：** {len(console_errors) + len(page_errors)} 個錯誤 {'✅' if (len(console_errors) + len(page_errors)) == 0 else '❌'}",
        f"- **(c) 8 單元秘笈圖與資源載入：** {len(broken_images) + len(http_errors)} 個異常 {'✅' if (len(broken_images) + len(http_errors)) == 0 else '❌'}",
        f"- **(d) 24 款副任小遊戲與主線互動：** {'通過 ✅' if (minigames_ok and interaction_ok) else '失敗 ❌'}（{minigames_detail}；{interaction_detail}）",
        "",
    ]

    if not all_passed:
        lines.append("## 重現步驟")
        for step in repro_steps:
            lines.append(f"- {step}")
        lines.append("")
        lines.append("## 具體錯誤訊息")
        for err in http_errors:
            lines.append(f"- [網路/資源] {err}")
        for err in broken_images:
            lines.append(f"- [圖片] {err}")
        for err in console_errors:
            lines.append(f"- [Console Error] {err}")
        for err in page_errors:
            lines.append(f"- [Page Error] {err}")
        lines.append("")

    if write_report:
        REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")
        print(f"[{timestamp}] {status_line} -> {REPORT_PATH}")
    else:
        print("\n".join(lines))
    return 0 if all_passed else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="P5-Math-Quest iPad QA 巡檢腳本")
    parser.add_argument("--url", default=DEFAULT_TARGET_URL, help="巡檢目標網址")
    parser.add_argument("--no-report", action="store_true", help="只輸出結果，不覆寫 BUG_REPORT.md")
    args = parser.parse_args()
    return run_qa(args.url, write_report=not args.no_report)


if __name__ == "__main__":
    sys.exit(main())
