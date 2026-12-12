"""
P5-Math-Quest 自動化 QA 巡檢腳本
模擬 iPad 視窗巡檢 https://p5-math-quest.jeanhim.workers.dev/，
並將結果覆寫至根目錄 BUG_REPORT.md。
"""

from datetime import datetime
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

TARGET_URL = "https://p5-math-quest.jeanhim.workers.dev/"
REPORT_PATH = Path(__file__).resolve().parent / "BUG_REPORT.md"
IPAD_VIEWPORT = {"width": 820, "height": 1180}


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


def run_qa() -> int:
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    console_errors: list[str] = []
    page_errors: list[str] = []
    http_errors: list[str] = []
    broken_images: list[str] = []
    repro_steps: list[str] = []

    http_status = None
    crashed = False
    interaction_ok = False
    interaction_detail = ""

    with sync_playwright() as p:
        # 優先使用 Playwright Chromium；若未下載則自動退回本機已安裝 Chrome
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

        page.on(
            "console",
            lambda msg: console_errors.append(msg.text)
            if msg.type == "error"
            else None,
        )
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on("crash", lambda: _mark_crash(page_errors))
        page.on(
            "response",
            lambda res: http_errors.append(f"HTTP {res.status} - {res.url}")
            if res.status >= 400 and TARGET_URL.rstrip("/") in res.url
            else None,
        )
        page.on(
            "requestfailed",
            lambda req: http_errors.append(
                f"FAILED ({req.failure}) - {req.url}"
            )
            if TARGET_URL.rstrip("/") in req.url
            else None,
        )

        try:
            # (a) 開啟主頁並確認 HTTP 200
            repro_steps.append(f"1. 使用 iPad 視窗 ({IPAD_VIEWPORT['width']}x{IPAD_VIEWPORT['height']}) 開啟 {TARGET_URL}")
            response = page.goto(TARGET_URL, wait_until="networkidle", timeout=30000)
            http_status = response.status if response else 0
            if http_status != 200:
                http_errors.append(f"主頁面回傳狀態碼 {http_status}（預期 200）")

            # 等待課題卡帶渲染完成
            page.wait_for_selector("#topicCardsGrid > div", timeout=15000)
            broken_images.extend(check_images_in_dom(page, "主選單大廳"))

            # (d) 點擊進入第一個數學課題
            repro_steps.append("2. 點擊第一個課題卡帶進入副本，開啟秘笈筆記彈窗")
            first_enter_btn = page.locator("#topicCardsGrid button:has-text('進入副本')").first
            if first_enter_btn.count() == 0:
                # 相容舊版按鈕文字
                first_enter_btn = page.locator("#topicCardsGrid button:not([disabled])").last
            first_enter_btn.click()

            page.wait_for_selector("#cheatSheetModal:not(.hidden)", timeout=10000)
            page.wait_for_timeout(500)
            broken_images.extend(check_images_in_dom(page, "秘笈筆記彈窗"))

            # 點擊「立即討伐怪獸」進入關卡
            repro_steps.append("3. 點擊秘笈筆記彈窗『立即討伐怪獸』按鈕進入題目畫面")
            page.locator("#csStartBtn").click()
            page.wait_for_selector("#quizView:not(.hidden)", timeout=10000)
            page.wait_for_selector("#questionText", timeout=10000)
            page.wait_for_timeout(400)
            broken_images.extend(check_images_in_dom(page, "戰鬥關卡"))

            # 若為塗色魔法陣，先測試塗色互動
            if page.locator("#paintArena:not(.hidden)").count() > 0:
                repro_steps.append("4. 測試『塗色魔法陣』橫向與縱向塗色按鈕")
                page.locator("#paintRowBtn").click()
                page.locator("#paintColBtn").click()

            # 試按選項按鈕，確認回饋正常顯示且無卡死
            repro_steps.append("5. 點擊能量炮作答選項，確認互動回饋正常出現")
            option_btns = page.locator("#optionsGrid .option-btn")
            opt_count = option_btns.count()
            if opt_count == 0:
                raise RuntimeError("找不到任何能量炮作答選項 (.option-btn)")

            clicked_any = False
            passed_question = False
            for i in range(opt_count):
                btn = option_btns.nth(i)
                if btn.is_disabled():
                    continue
                btn.click()
                clicked_any = True
                page.wait_for_selector("#feedbackBox:not(.hidden)", timeout=5000)
                if page.locator("#nextBtn:not(.hidden)").count() > 0:
                    passed_question = True
                    break

            if not clicked_any:
                raise RuntimeError("所有選項按鈕皆為停用狀態，無法作答")

            interaction_ok = True
            interaction_detail = (
                "成功進入第一課題、開啟秘笈、完成作答並觸發下一關按鈕"
                if passed_question
                else "成功觸發作答回饋，但未出現下一關按鈕"
            )
            if not passed_question:
                interaction_ok = False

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
        and interaction_ok
    )

    status_line = "STATUS: PASSED" if all_passed else "STATUS: FAILED"

    lines = [
        "# P5-Math-Quest 自動化 QA 巡檢報告",
        "",
        status_line,
        f"- **巡檢時間：** {timestamp}",
        f"- **目標網址：** {TARGET_URL}",
        f"- **模擬裝置：** iPad ({IPAD_VIEWPORT['width']}x{IPAD_VIEWPORT['height']}, Touch)",
        "",
        "## 檢測項目摘要",
        f"- **(a) HTTP 狀態碼：** {http_status} {'✅' if http_status == 200 else '❌'}",
        f"- **(b) JS Console / 頁面異常：** {len(console_errors) + len(page_errors)} 個錯誤 {'✅' if (len(console_errors) + len(page_errors)) == 0 else '❌'}",
        f"- **(c) 圖片與資源載入：** {len(broken_images) + len(http_errors)} 個異常 {'✅' if (len(broken_images) + len(http_errors)) == 0 else '❌'}",
        f"- **(d) 課題與互動流程：** {'通過 ✅' if interaction_ok else '失敗 ❌'}（{interaction_detail or '未能完成互動流程'}）",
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

    REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"[{timestamp}] {status_line} -> {REPORT_PATH}")
    return 0 if all_passed else 1


def _mark_crash(errors: list[str]) -> None:
    errors.append("頁面發生 Crash（瀏覽器分頁崩潰）")


if __name__ == "__main__":
    sys.exit(run_qa())
