# P5-Math-Quest 互動小遊戲卡帶合約（Mini-Game Cartridge Schema）

> **維護者：** 互動小遊戲設計師（Mini-Game Designer）  
> **搭配檔案：** `minigames/registry.js`、`minigames/mg_<topic>.js`、`assets/engine.js`

---

## 1. 模組結構與載入順序

在 `index.html` 底部依以下順序載入（支援純靜態伺服器及離線 `file://` 開啟）：
1. `minigames/registry.js`（建立全域註冊表 `window.P5MiniGames`）
2. `minigames/mg_*.js`（各課題小遊戲卡帶呼叫 `window.P5MiniGames.registerTopicGames(topicId, games)`）
3. `assets/rpg_world.js`（RPG 世界觀、章節地圖與 Buff 設定）
4. `assets/engine.js`（主引擎讀取註冊表，自動為有註冊小遊戲的單元卡片及秘笈彈窗渲染「🎮 數學遊樂場」入口）

> **RPG 副任公會與主線應援 Buff 連動：** `window.P5MiniGames.getAllGames()` 與 `getRegisteredTopicIds()` 會將所有已註冊的小遊戲自動上架至大廳「📜 副任公會」。任何新註冊的小遊戲只要探索模式通關，便會自動為對應 `topicId` 的主線副本解鎖或升級戰前應援 Buff（護盾、透視鏡、金幣與 EXP 加成）。

---

## 2. 小遊戲卡帶註冊格式 (`gameDescriptor`)

每張課題小遊戲卡帶可註冊 1 至多款小遊戲，每個物件必須包含以下欄位：

```js
window.P5MiniGames.registerTopicGames("p5_fraction_mul", [
  {
    gameId: "fm_ant_pantry",         // 全站唯一 ID（不可隨意更改，用於保存通關與最高分）
    topicId: "p5_fraction_mul",      // 對應 CURRICULUM_ROADMAP 的 topicId
    title: "螞蟻糧倉大分配",          // 卡片顯示名稱（香港繁體中文）
    badge: "部分的部分",              // 短標籤
    icon: "🐜",                      // Emoji 圖示
    themeColor: "emerald",           // 建議色系："emerald" | "amber" | "indigo"
    shortDesc: "親手點按螞蟻分粟米與莓果，體會分數乘分數的真正意義！",
    conceptTag: "分數乘法概念",
    mount(container, ctx) { /* 掛載與啟動遊戲 */ },
    unmount() { /* 必須清理計時器與監聽器 */ }
  }
]);
```

---

## 3. 宿主引擎提供之 `ctx` 安全橋接 API

小遊戲**不得直接讀寫 `localStorage`**，必須透過 `engine.js` 傳入的 `ctx` 物件與主系統溝通：

| API | 型別 / 參數 | 用途說明 |
|---|---|---|
| `ctx.mode` | `"explore"` \| `"arcade"` | 當前遊玩模式（探索闖關 5 關 vs 60 秒限時挑戰） |
| `ctx.formatMathHTML(text)` | `(string) => string` | 將 `"2/3"`、`"1 1/4"` 轉為標準上下直式分數 HTML（已含 XSS 轉義） |
| `ctx.escapeHtml(text)` | `(string) => string` | 純文字安全 HTML 轉義 |
| `ctx.playTone(type)` | `(string) => void` | 播放共用音效（`"pop"`、`"slash"`、`"laser"`、`"crit"`、`"wrong"`、`"magic"`、`"win"`） |
| `ctx.showToast(msg)` | `(string) => void` | 顯示底部提示氣泡 |
| `ctx.awardCoins(amount)` | `(number) => number` | 安全發放金幣並即時更新主畫面右上角金幣數與 `localStorage` |
| `ctx.setHud(hud)` | `({ stageText?, scoreText?, comboText?, timeLeft? })` | 更新 `#miniGamePlayView` 頂部 HUD 狀態列（限時模式需定時傳入 `timeLeft` 秒數） |
| `ctx.recordResult(gameId, mode, score, cleared)` | `(string, string, number, boolean) => void` | 紀錄通關徽章與 60 秒最高分至 `userSave.minigames` |
| `ctx.getRecord(gameId)` | `(string) => { exploreCleared, bestArcadeScore, plays }` | 讀取該款小遊戲歷史紀錄 |
| `ctx.vfx` | `{ burst, floatText, shakeStage, confetti }` | 觸發粒子火花、浮動加分字條、舞台震動與結算彩紙 |
| `ctx.finishRun(summary)` | `({ title, subtitle, score, coinsEarned, cleared, detailText })` | 顯示統一的小遊戲結算面板（含彩紙慶祝與分數滾動） |

---

## 4. 強制教學與品質規範
1. **嚴禁裸斜線分數：** 所有題目、提示與選項中的分數或帶分數必須經 `ctx.formatMathHTML(...)` 渲染為直式分數，不可直接在畫面上出現 `3/4` 或 `1/2`。
2. **iPad 觸控友善：** 所有可點擊格、卡片與控制按鈕至少維持 `44×44px` 觸控熱區，優先採用點按交互，避免依賴困難拖曳。
3. **資源清理（`unmount()`）：** 若遊戲使用 `setInterval` 或 `setTimeout`，必須於 `unmount()` 中全數清除，確保學生中途按「返回遊樂場」或「返回大廳」時不會出現殘留計時器或誤觸結算畫面。
