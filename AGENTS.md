\# 專案名稱：P5-Math-Quest（香港小學五年級數學闖關大冒險）



\## 1. 角色與教學標準

\- \*\*目標對象：\*\* 香港小學五年級（P5）學生，支援 iPad（Safari / Chrome）觸控及 Windows 電腦瀏覽器。

\- \*\*語言規範：\*\* 全介面、題目、解題提示及口訣必須使用地道、親切的\*\*香港繁體中文\*\*及香港小學數學課程標準術語（例如：約至最簡、帶分數、假分數、通分母）。

\- \*\*數學格式：\*\* 所有分數必須使用 HTML/CSS 排版為標準「上下直式分數」（分子在上、分數線居中、分母在下），嚴禁在題目或選項中使用斜線 `3/4` 代替。



\## 2. 系統架構與檔案規範（卡帶式擴充）

專案必須維持以下模組化結構，方便按學期進度新增課題：

\- `index.html`：主選單大廳（顯示所有課題卡帶、學生總星數、金幣及「錯題急症室」）。

\- `assets/style.css`：全站共用可愛卡通風格（高對比色系、大按鈕、適合小學生點擊）。

\- `assets/engine.js`：共用 RPG 遊戲引擎（負責計分、連擊 Fever、Web Audio 音效合成、LocalStorage 進度存檔、透視鏡與護盾道具）。

\- `data/topic\_XX\_名稱.json`：各課題獨立題庫卡帶（例如 `topic\_01\_fraction\_mul.json`）。

\- `images/`：存放各課題可愛手繪風「秘笈筆記卡」PNG 圖片及怪獸頭像。



\## 3. 題庫 JSON 強制結構

新增任何課題卡帶時，必須包含：

1\. `topicId`、`topicTitle`、`unitName`、`cheatSheetImage`（對應 `images/` 內的筆記圖路徑）。

2\. `questions` 陣列，每題需按難度分為 Level 1（熱身）、Level 2（核心）、Level 3（挑戰）。

3\. 每題必須設有 `commonMistake`（高頻錯誤選項）及 `mistakeFeedback`（針對該錯誤的老師一對一防伏提醒），以及 `hintSteps`（分步解題提示）。

4\. 盡量為每個課題設計至少一種專屬互動機制（如：約簡斬擊、方格塗色、圖形分割拖拉），避免純粹文字四選一。


## 4. 版本控制與 Cloudflare 自動發佈流程
- 本專案的 GitHub 遠端儲存庫（`origin`：`jeanhim/p5-math-quest` 的 `main` 分支）連結 **Cloudflare** 自動部署（專案 `p5-math-quest`）。
- **Netlify 已停用：** 根目錄 `netlify.toml` 設有 `ignore = "exit 0"`，Netlify 會略過所有建置，Agent 不再需要（亦不應）為 Netlify 作任何發佈或驗證；切勿刪除 `netlify.toml`，除非使用者明確要求重新啟用 Netlify。
- **Commit 前強制測試與除錯閘門（Pre-Commit Testing & Debugging Gate）：**
  - 每次執行 `git commit` 及 `git push` 前，Agent **必須**先執行 `python3 tools/precommit_check.py` 完成全套自動測試（涵蓋 JS 語法檢查、`index.html` 本機資源引用檢查、課題／總評估 JSON 結構與答案一致性及 fallback bundle 同步檢查、動態變題引擎壓力測試，以及本機伺服器＋Playwright iPad E2E 巡檢 `qa_check.py --no-report`）。
  - 若任何一關失敗（語法錯誤、資源 404、結構／Bundle 不同步、Console／Page 錯誤或互動失敗），Agent **必須**先定位並除錯修復，重新執行 `python3 tools/precommit_check.py` 直至所有關卡通過（exit code `0`）。
  - **嚴禁**在測試未通過前 commit／push，亦嚴禁使用 `--no-verify` 略過 `.githooks/pre-commit`。新環境可執行 `git config core.hooksPath .githooks` 啟用本機 Git hook。
- 每當新增數學課題卡帶、修改題庫或更新介面後，只要使用者指示「發佈」、「上傳」或「更新網站」，Agent 必須先完成上述測試與除錯閘門並確認全部通過，再自動在終端機執行 `git add .`、`git commit -m "更新內容簡述"` 及 `git push origin main`（如直接推送 `main` 被拒，則推送功能分支並開 Pull Request）；合併至 `origin/main` 即會觸發 Cloudflare 即時更新（專案維持純靜態根目錄 `/` 結構，無需額外建置步驟）。

## 5. 自動化 QA 巡檢與雙 Agent 修復閉環
- **分工機制：** 本專案設有「QA 測試腳本（負責定時巡檢線上網址）」與「主開發 Agent（負責修復錯誤與更新網站）」，雙方透過根目錄的 `BUG_REPORT.md` 交接。
- **報告格式：** 若線上網址 `https://p5-math-quest.jeanhim.workers.dev/` 出現 Console 報錯、資源載入失敗（404）或關卡無法操作，`BUG_REPORT.md` 會記錄 `STATUS: FAILED`、發生時間、重現步驟及具體錯誤訊息。
- **自動修復原則：** 每當使用者要求「檢查錯誤報告」或發現 `BUG_REPORT.md` 狀態為 `FAILED` 時，主開發 Agent 必須優先根據報告內容定位並修復程式碼，確認無誤後執行 `git push` 同步至 Cloudflare，最後將 `BUG_REPORT.md` 更新為 `STATUS: RESOLVED`。

## 6. 學生進度保護與向下相容守則
- **嚴禁重置進度：** 所有更新必須向下相容現有 `localStorage` 鍵名（`p5_math_quest_rpg_v3`）與資料結構，嚴禁在初始化或改版時重置學生的星數、金幣與錯題紀錄。
- **固定識別碼原則：** 已啟用的 `topicId` 與題目 `id` 不得隨意更改，確保跨版本及跨裝置「進度備份碼（`P5MQ-...`）」可永久準確還原。

## 7. 三設計師分工與檔案擁有權規範
為確保香港小五數學教學準確度、iPad／桌面遊戲互動品質，以及可持續擴充各課題獨立互動小遊戲，專案採取以下**三角色分工**：
- **數學內容設計師（Math Content Designer）：**
  - **負責檔案：** `data/topic_XX_*.json`、`data/exam_*.json`、`data/manifest.json`、`data/exams_manifest.json`。
  - **職責：** 依香港小五課程標準編寫主線練習與總評估題目（Level 1 熱身、Level 2 核心、Level 3 挑戰）、使用地道香港繁體中文、遵守 `docs/CARTRIDGE_SCHEMA.md` 分數與互動欄位合約、確保 `answer` 與 `commonMistake` 必存在於 `options` 內，並完成獨立數學驗算。
- **遊戲介面設計師（Game UI Designer）：**
  - **負責檔案：** `index.html`、`assets/style.css`、`assets/engine.js`。
  - **職責：** 維護主選單大廳、RPG 戰鬥與 VFX 引擎、雷達圖評估頁、`localStorage`（`p5_math_quest_rpg_v3`）與 `P5MQ-` 進度碼相容性，並提供共用的「數學遊樂場」外殼框架（雙入口按鈕、探索／60 秒限時模式切換、計時與連擊 HUD、金幣與存檔 API 橋接）。
- **互動小遊戲設計師（Mini-Game Designer）：**
  - **負責檔案：** `minigames/registry.js`、`minigames/mg_*.js`、`docs/MINIGAME_SCHEMA.md`。
  - **職責：** 針對特定 `topicId` 設計並實作具象操作小遊戲（參考 Matific 教具操作風格與雙模式題目生成）、遵守 `docs/MINIGAME_SCHEMA.md` 外掛合約、所有分數一律透過 `ctx.formatMathHTML()` 顯示直式分數、確保 iPad 觸控熱區尺寸，並絕不直接改寫 `localStorage`。
- **協作原則：** 任何新課題若需引入新題庫互動機制，須先於 `docs/CARTRIDGE_SCHEMA.md` 鎖定欄位合約；若需新增課題互動小遊戲，只需依 `docs/MINIGAME_SCHEMA.md` 新增 `minigames/mg_*.js` 並向 `P5MiniGames` 註冊，最後均以 Playwright iPad E2E 驗收。





