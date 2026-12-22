#!/usr/bin/env python3
"""
P5-Math-Quest Pre-Commit Testing & Debugging Gate
執行 5 道檢查閘門：
  1. JS 語法檢查（node --check）
  2. index.html 本機資源引用檢查（HTMLParser）
  3. 課題/總評估 JSON 結構、答案一致性與離線 fallback bundle 同步檢查
  4. 動態變題引擎壓力測試（110 題型 x 5 組變題）
  5. 本機 HTTP 伺服器 + Playwright iPad E2E 回歸巡檢（qa_check.py --no-report）
"""

from __future__ import annotations

import argparse
from functools import partial
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import sys
import threading
from urllib.parse import unquote, urlparse

REPO_ROOT = Path(__file__).resolve().parent.parent


class _AssetParser(HTMLParser):
    TARGET_TAGS = {"script", "link", "img", "source", "audio", "video"}

    def __init__(self) -> None:
        super().__init__()
        self.refs: list[tuple[str, str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        t = tag.lower()
        if t not in self.TARGET_TAGS:
            return
        for key, value in attrs:
            k = key.lower()
            if k in ("src", "href") and value is not None:
                self.refs.append((t, k, value))


class _SilentHandler(SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:  # noqa: A002
        return


def _run_cmd(cmd: list[str], cwd: Path = REPO_ROOT) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        cmd,
        cwd=str(cwd),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )


def gate_1_js_syntax() -> list[str]:
    errors: list[str] = []
    js_files: list[Path] = []
    for folder in ("assets", "minigames", "data", "tools"):
        target = REPO_ROOT / folder
        if target.is_dir():
            js_files.extend(sorted(target.rglob("*.js")))
    for path in js_files:
        rel = path.relative_to(REPO_ROOT)
        proc = _run_cmd(["node", "--check", str(path)])
        if proc.returncode != 0:
            detail = (proc.stderr or proc.stdout).strip()
            errors.append(f"{rel}: {detail}")
    if not errors:
        print(f"  已檢查 {len(js_files)} 個 .js 檔案")
    return errors


def gate_2_html_assets() -> list[str]:
    errors: list[str] = []
    index_path = REPO_ROOT / "index.html"
    if not index_path.is_file():
        return ["找不到 index.html"]

    parser = _AssetParser()
    parser.feed(index_path.read_text(encoding="utf-8"))

    checked = 0
    for tag, attr, raw_val in parser.refs:
        val = raw_val.strip()
        if not val or val.startswith("#"):
            continue
        lower = val.lower()
        if lower.startswith(("http://", "https://", "data:", "mailto:", "javascript:")):
            continue
        if "${" in val:
            continue

        parsed = urlparse(val)
        clean_path = unquote(parsed.path).lstrip("/")
        if not clean_path:
            continue
        checked += 1
        target = (REPO_ROOT / clean_path).resolve()
        if not target.is_file():
            errors.append(f"<{tag} {attr}=\"{val}\"> -> 找不到檔案 {clean_path}")

    if not errors:
        print(f"  已驗證 {checked} 個本機資源引用")
    return errors


def _validate_question(q: object, source: str, seen_ids: set[str], errors: list[str]) -> None:
    if not isinstance(q, dict):
        errors.append(f"{source}: 題目並非物件")
        return

    qid = q.get("id")
    if not isinstance(qid, str) or not qid.strip():
        errors.append(f"{source}: 題目缺少有效 id")
        return
    if qid in seen_ids:
        errors.append(f"{source}: 題目 id 重複：{qid}")
    seen_ids.add(qid)

    level = q.get("level")
    if level not in (1, 2, 3):
        errors.append(f"{source} [{qid}]: level 必須為 1/2/3，實際為 {level!r}")

    options = q.get("options")
    if (
        not isinstance(options, list)
        or len(options) != 4
        or not all(isinstance(o, str) and o.strip() for o in options)
    ):
        errors.append(f"{source} [{qid}]: options 必須為 4 個非空字串")
        return
    if len(set(options)) != 4:
        errors.append(f"{source} [{qid}]: options 存在重複選項 {options!r}")

    answer = q.get("answer")
    if answer not in options:
        errors.append(f"{source} [{qid}]: answer ({answer!r}) 不在 options 內")

    common_mistake = q.get("commonMistake")
    if common_mistake not in options:
        errors.append(f"{source} [{qid}]: commonMistake ({common_mistake!r}) 不在 options 內")
    elif common_mistake == answer:
        errors.append(f"{source} [{qid}]: commonMistake 不得等於 answer ({answer!r})")

    feedback = q.get("mistakeFeedback")
    if not isinstance(feedback, str) or not feedback.strip():
        errors.append(f"{source} [{qid}]: 缺少非空 mistakeFeedback")

    hints = q.get("hintSteps")
    if (
        not isinstance(hints, list)
        or len(hints) < 2
        or not all(isinstance(h, str) and h.strip() for h in hints)
    ):
        errors.append(f"{source} [{qid}]: hintSteps 必須為至少 2 個非空字串")


def gate_3_json_and_bundles() -> list[str]:
    errors: list[str] = []
    manifest_path = REPO_ROOT / "data" / "manifest.json"
    exams_manifest_path = REPO_ROOT / "data" / "exams_manifest.json"

    try:
        topics_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        exams_manifest = json.loads(exams_manifest_path.read_text(encoding="utf-8"))
    except Exception as exc:
        return [f"讀取 manifest JSON 失敗：{exc}"]

    if not isinstance(topics_manifest, list) or not all(isinstance(p, str) for p in topics_manifest):
        errors.append("data/manifest.json 必須為字串陣列")
        topics_manifest = []
    if not isinstance(exams_manifest, list) or not all(isinstance(p, str) for p in exams_manifest):
        errors.append("data/exams_manifest.json 必須為字串陣列")
        exams_manifest = []

    disk_topics = sorted(
        p.relative_to(REPO_ROOT).as_posix() for p in (REPO_ROOT / "data").glob("topic_*.json")
    )
    disk_exams = sorted(
        p.relative_to(REPO_ROOT).as_posix() for p in (REPO_ROOT / "data").glob("exam_*.json")
    )

    for rel in disk_topics:
        if rel not in topics_manifest:
            errors.append(f"data/manifest.json 漏列課題檔：{rel}")
    for rel in disk_exams:
        if rel not in exams_manifest:
            errors.append(f"data/exams_manifest.json 漏列總評估檔：{rel}")

    seen_topic_ids: set[str] = set()
    seen_exam_ids: set[str] = set()
    seen_question_ids: set[str] = set()

    for rel in topics_manifest:
        fpath = REPO_ROOT / rel
        if not fpath.is_file():
            errors.append(f"manifest 引用不存在的檔案：{rel}")
            continue
        try:
            data = json.loads(fpath.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"{rel}: JSON 解析失敗：{exc}")
            continue

        for req in ("topicId", "topicTitle", "unitName", "cheatSheetImage", "questions"):
            if req not in data:
                errors.append(f"{rel}: 缺少必要欄位 {req}")

        tid = data.get("topicId")
        if isinstance(tid, str) and tid:
            if tid in seen_topic_ids:
                errors.append(f"{rel}: topicId 重複：{tid}")
            seen_topic_ids.add(tid)

        cs_img = data.get("cheatSheetImage")
        if isinstance(cs_img, str) and cs_img.strip():
            if not (REPO_ROOT / cs_img).is_file():
                errors.append(f"{rel}: cheatSheetImage 不存在：{cs_img}")

        qs = data.get("questions")
        if isinstance(qs, list):
            for q in qs:
                _validate_question(q, rel, seen_question_ids, errors)
        else:
            errors.append(f"{rel}: questions 必須為陣列")

    for rel in exams_manifest:
        fpath = REPO_ROOT / rel
        if not fpath.is_file():
            errors.append(f"exams_manifest 引用不存在的檔案：{rel}")
            continue
        try:
            data = json.loads(fpath.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"{rel}: JSON 解析失敗：{exc}")
            continue

        for req in ("examId", "title", "units", "questions"):
            if req not in data:
                errors.append(f"{rel}: 缺少必要欄位 {req}")

        eid = data.get("examId")
        if isinstance(eid, str) and eid:
            if eid in seen_exam_ids:
                errors.append(f"{rel}: examId 重複：{eid}")
            seen_exam_ids.add(eid)

        qs = data.get("questions")
        if isinstance(qs, list):
            for q in qs:
                _validate_question(q, rel, seen_question_ids, errors)
        else:
            errors.append(f"{rel}: questions 必須為陣列")

    bundle_script = """
const fs = require("fs");
const vm = require("vm");
const checks = [
  ["data/manifest.json", "data/topics_bundle.js", "P5_TOPICS_FALLBACK"],
  ["data/exams_manifest.json", "data/exams_bundle.js", "P5_EXAMS_FALLBACK"],
];
const errs = [];
for (const [manifestPath, bundlePath, globalKey] of checks) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const expected = manifest.map((p) => JSON.parse(fs.readFileSync(p, "utf8")));
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(bundlePath, "utf8"), ctx);
  const actual = ctx.window[globalKey];
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    errs.push(`${bundlePath} (${globalKey}) 與 ${manifestPath} 內容不同步`);
  }
}
if (errs.length) {
  console.error(errs.join("\\n"));
  process.exit(1);
}
"""
    proc = _run_cmd(["node", "-e", bundle_script])
    if proc.returncode != 0:
        detail = (proc.stderr or proc.stdout).strip()
        for line in detail.splitlines():
            if line.strip():
                errors.append(line.strip())

    if not errors:
        print(
            f"  已驗證 {len(topics_manifest)} 個課題、{len(exams_manifest)} 份總評估、"
            f"{len(seen_question_ids)} 題及兩個 fallback bundle 同步狀態"
        )
    return errors


def gate_4_question_variants() -> list[str]:
    variant_script = """
const fs = require("fs");
require("./assets/question_variants.js");
const api = globalThis.P5QuestionVariants;
if (!api) {
  console.error("找不到 window/globalThis.P5QuestionVariants");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync("data/manifest.json", "utf8"));
const examsManifest = JSON.parse(fs.readFileSync("data/exams_manifest.json", "utf8"));
const supported = new Set(api.getSupportedIds());
const errs = [];
let totalSlots = 0;
let totalGenerated = 0;

for (const p of [...manifest, ...examsManifest]) {
  const data = JSON.parse(fs.readFileSync(p, "utf8"));
  for (const q of data.questions) {
    totalSlots++;
    if (!supported.has(q.id)) {
      errs.push(`${p} [${q.id}]: 未納入 P5QuestionVariants.getSupportedIds()`);
      continue;
    }
    for (let i = 0; i < 5; i++) {
      totalGenerated++;
      let v;
      try {
        v = api.generateVariant(q);
      } catch (e) {
        errs.push(`${p} [${q.id}] #${i + 1}: generateVariant 拋出例外 ${e.message}`);
        continue;
      }
      if (!api.isValidQuestion(v)) {
        errs.push(`${p} [${q.id}] #${i + 1}: isValidQuestion(v) 回傳 false`);
      }
      if (v.id !== q.id) {
        errs.push(`${p} [${q.id}] #${i + 1}: 變題 id 變動 (${v.id})`);
      }
      if (!Array.isArray(v.options) || v.options.length !== 4) {
        errs.push(`${p} [${q.id}] #${i + 1}: options 長度並非 4`);
      } else {
        if (new Set(v.options).size !== 4) {
          errs.push(`${p} [${q.id}] #${i + 1}: options 重複 ${JSON.stringify(v.options)}`);
        }
        if (!v.options.includes(v.answer)) {
          errs.push(`${p} [${q.id}] #${i + 1}: answer 不在 options 內`);
        }
        if (!v.options.includes(v.commonMistake)) {
          errs.push(`${p} [${q.id}] #${i + 1}: commonMistake 不在 options 內`);
        }
      }
      const blob = JSON.stringify([v.question, v.options, v.mistakeFeedback, v.hintSteps]);
      if (/\\bNaN\\b|\\bundefined\\b/.test(blob)) {
        errs.push(`${p} [${q.id}] #${i + 1}: 變題文字包含 NaN 或 undefined`);
      }
    }
  }
}

if (errs.length) {
  console.error(errs.slice(0, 30).join("\\n"));
  if (errs.length > 30) {
    console.error(`...（另有 ${errs.length - 30} 個錯誤）`);
  }
  process.exit(1);
}
console.log(`已測試 ${totalSlots} 個題型，共生成並驗證 ${totalGenerated} 題變題`);
"""
    proc = _run_cmd(["node", "-e", variant_script])
    if proc.returncode != 0:
        detail = (proc.stderr or proc.stdout).strip()
        return [line for line in detail.splitlines() if line.strip()] or ["變題引擎測試失敗"]
    if proc.stdout.strip():
        print(f"  {proc.stdout.strip()}")
    return []


def gate_5_playwright_e2e() -> list[str]:
    handler = partial(_SilentHandler, directory=str(REPO_ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        url = f"http://127.0.0.1:{port}/"
        proc = _run_cmd(
            [sys.executable, str(REPO_ROOT / "qa_check.py"), "--url", url, "--no-report"]
        )
        if proc.stdout.strip():
            for line in proc.stdout.strip().splitlines():
                print(f"  {line}")
        if proc.returncode != 0:
            err_lines = [line for line in (proc.stderr or "").strip().splitlines() if line.strip()]
            return err_lines or [f"qa_check.py 回傳非零狀態碼：{proc.returncode}"]
        return []
    finally:
        server.shutdown()
        server.server_close()


def main() -> int:
    parser = argparse.ArgumentParser(description="P5-Math-Quest Commit 前強制測試與除錯閘門")
    parser.add_argument("--skip-e2e", action="store_true", help="略過 Playwright iPad E2E 測試")
    args = parser.parse_args()

    gates = [
        ("Gate 1: JS 語法檢查 (node --check)", gate_1_js_syntax),
        ("Gate 2: index.html 本機資源引用檢查", gate_2_html_assets),
        ("Gate 3: JSON 結構、答案一致性與 Bundle 同步", gate_3_json_and_bundles),
        ("Gate 4: 動態變題引擎壓力測試 (5x)", gate_4_question_variants),
    ]
    if not args.skip_e2e:
        gates.append(("Gate 5: 本機伺服器 + Playwright iPad E2E", gate_5_playwright_e2e))

    results: list[tuple[str, bool]] = []
    any_failed = False

    for name, fn in gates:
        print(f"\n[{name}]")
        errs = fn()
        ok = len(errs) == 0
        results.append((name, ok))
        if ok:
            print(f"-> PASS: {name}")
        else:
            any_failed = True
            print(f"-> FAIL: {name} ({len(errs)} 個錯誤)")
            for err in errs:
                print(f"   - {err}")

    print("\n=== 檢查總結 ===")
    for name, ok in results:
        print(f"{'PASS' if ok else 'FAIL'} | {name}")
    if args.skip_e2e:
        print("SKIP | Gate 5: 本機伺服器 + Playwright iPad E2E (--skip-e2e)")

    return 1 if any_failed else 0


if __name__ == "__main__":
    sys.exit(main())
