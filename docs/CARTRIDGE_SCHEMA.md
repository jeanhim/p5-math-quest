# P5-Math-Quest 課題卡帶 JSON 介面合約（CARTRIDGE SCHEMA）

本文件為「數學內容設計師」與「遊戲介面設計師」之間的共用介面合約，確保 `data/topic_*.json` 與 `assets/engine.js` 完全對齊。

---

## 1. 課題卡帶頂層結構

```json
{
  "topicId": "p5_circle",
  "topicTitle": "圓形魔法圓規陣",
  "unitName": "下學期 A 冊 · 單元一（5S1）",
  "icon": "⭕",
  "themeColor": "sky",
  "description": "課題簡介（顯示於主選單或教師檢視）",
  "cheatSheetImage": "images/cheat_sheet_07_circle.png",
  "cheatSheetTitle": "圓的認識與畫圓 · 小五速成秘笈",
  "cheatSheetCards": [
    {
      "badge": "口訣 1",
      "color": "sky | amber | pink",
      "title": "標題（支援分數直式排版）",
      "body": "說明文字",
      "example": "例子文字"
    }
  ],
  "locked": false,
  "questions": []
}
```

### 數學與字串格式規範
- **分數與帶分數：** 在 JSON 字串中請寫成 `"3/4"`、`"1 1/2"`、`"(m - 20)/5"`、`"(x/4)"`；引擎 `formatMathHTML()` 會自動轉為標準上下直式分數 HTML。
- **答案一致性：** 每題必須包含 `level`（`1`｜`2`｜`3`）、`levelLabel`、`options`（4 個選項）、`answer`（必為 `options` 其中一項）、`commonMistake`（必為 `options` 其中一項）、`mistakeFeedback` 及至少 2 項 `hintSteps`。

---

## 2. 互動機制（`mechanic`）規格

### 2.1 通用與既有模式
- `"cannon_choice"`：純能量炮四選一（可搭配 `visual` 圖表／幾何圖形／`radarConfig`／`fractionHelper`）。
- `"grid_paint"`（`paintConfig`）：分數乘法方格塗色魔法陣。
- `"slash_cancel"`（`slashConfig`）：分子分母交叉約簡斬擊。
- `"common_den"`（`commonDenConfig`）：異分母通分母配對鍋。
- `"algebra_build"`（`algebraConfig`）：代數符號卡牌組裝。
- `"bar_builder"`（`barBuilderConfig`）：加減 0.5 格棒形圖建造師。
- `"polygon_slicer"`（配合 `visual.shape = "l_shape"`）：L 形分割／填補視圖切換。

### 2.2 `circle_parts`（🎯 圓形部件識別器）
用於圓心、半徑、直徑與非直徑弦的點擊辨識；選中正確 `targetId` 後解鎖下方能量炮。

```json
"mechanic": "circle_parts",
"circlePartsConfig": {
  "instruction": "點擊圖中代表「半徑」的線段（由圓心 O 連至圓周）！",
  "targetId": "r1",
  "showCenter": true,
  "segments": [
    {
      "id": "r1",
      "label": "OA",
      "x1": 150,
      "y1": 100,
      "x2": 225,
      "y2": 100,
      "role": "radius",
      "wrongHint": ""
    },
    {
      "id": "c1",
      "label": "BC",
      "x1": 90,
      "y1": 55,
      "x2": 210,
      "y2": 55,
      "role": "chord",
      "wrongHint": "BC 兩端在圓周上，但沒有經過圓心 O，它只是弦，不是半徑也不是直徑！"
    }
  ]
}
```
- 圓心預設座標 `(150, 100)`，圓半徑 `75`（對應 `viewBox="0 0 300 200"`）。

### 2.3 `compass_draw`（🧭 互動圓規畫圓台）
讓學生調整圓規兩腳張開距離（半徑 $r$）並點擊「🧭 旋轉畫圓」，畫出正確半徑的圓後解鎖下方能量炮。

```json
"mechanic": "compass_draw",
"compassConfig": {
  "instruction": "把圓規兩腳張開至正確半徑，再點擊「🧭 旋轉畫圓」畫出題目要求的圓！",
  "targetRadius": 5,
  "minRadius": 1,
  "maxRadius": 8,
  "initialRadius": 3,
  "promptSpec": "目標：畫出一個「直徑 10 cm」的圓",
  "wrongRadiusHint": "題目要求直徑 10 cm，圓規兩腳張開的距離是「半徑」（10 ÷ 2 = 5 cm）呀！"
}
```

---

## 3. 視覺圖形渲染器（`visual.type = "geometry_svg"`）新增形狀

1. **`circles_row`**：多圓並列排成一列
   ```json
   { "type": "geometry_svg", "shape": "circles_row", "count": 3, "totalText": "總長 24 cm" }
   ```
2. **`circle_in_rect`**：長方形內最大圓
   ```json
   { "type": "geometry_svg", "shape": "circle_in_rect", "rectWText": "長 14 cm", "rectHText": "闊 10 cm" }
   ```
3. **`two_circles_tangent`**：大小兩圓外切並排
   ```json
   { "type": "geometry_svg", "shape": "two_circles_tangent", "leftText": "大圓半徑 7 cm", "rightText": "小圓直徑 6 cm" }
   ```
4. **`circle_radii`**：同圓多條半徑示範
   ```json
   { "type": "geometry_svg", "shape": "circle_radii", "radiusA": "OA = 5 cm", "radiusB": "OB = ? cm" }
   ```
5. **`roman_clock`**：古董羅馬數字鐘面（支援 12 個羅馬數字刻度、`hour` 時針與 `minute` 分針）
   ```json
   { "type": "geometry_svg", "shape": "roman_clock", "hour": 9, "minute": 0, "caption": "時針指著 IX、分針指著 XII" }
   ```

### 2.4 `numeral_decode`（🏛️ 古今石板解碼台）
將羅馬數字拆解為可點擊翻面的古石板；學生翻開全部石板並檢視各板數值加總後，自動解鎖下方能量炮台。

```json
"mechanic": "numeral_decode",
"decodeConfig": {
  "instruction": "點擊翻開全部羅馬數字石板，觀察左減右加數值並解鎖炮台！",
  "blocks": [
    { "symbol": "M", "value": 1000, "hint": "M = 1000" },
    { "symbol": "CM", "value": 900, "hint": "C 在 M 左邊：1000 - 100 = 900" },
    { "symbol": "XC", "value": 90, "hint": "X 在 C 左邊：100 - 10 = 90" },
    { "symbol": "VII", "value": 7, "hint": "5 + 1 + 1 = 7" }
  ]
}
```
