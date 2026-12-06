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


## 4. 版本控制與 Netlify 自動發佈流程
- 本專案已連結 GitHub 遠端儲存庫（`main` 分支）及 Netlify 自動部署。
- 每當新增數學課題卡帶、修改題庫或更新介面後，只要使用者指示「發佈」、「上傳」或「更新網站」，Agent 必須自動在終端機執行 `git add .`、`git commit -m "更新內容簡述"` 及 `git push origin main`，確保 Netlify 線上版本即時同步。

## 5. 自動化 QA 巡檢與雙 Agent 修復閉環
- **分工機制：** 本專案設有「QA 測試腳本（負責定時巡檢線上網址）」與「主開發 Agent（負責修復錯誤與更新網站）」，雙方透過根目錄的 `BUG_REPORT.md` 交接。
- **報告格式：** 若線上網址 `https://p5mathquest.netlify.app/` 出現 Console 報錯、資源載入失敗（404）或關卡無法操作，`BUG_REPORT.md` 會記錄 `STATUS: FAILED`、發生時間、重現步驟及具體錯誤訊息。
- **自動修復原則：** 每當使用者要求「檢查錯誤報告」或發現 `BUG_REPORT.md` 狀態為 `FAILED` 時，主開發 Agent 必須優先根據報告內容定位並修復程式碼，確認無誤後執行 `git push` 同步至 Netlify，最後將 `BUG_REPORT.md` 更新為 `STATUS: RESOLVED`。



