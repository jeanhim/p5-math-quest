// Auto-generated offline file:// fallback bundle from data/topic_*.json
window.P5_TOPICS_FALLBACK = [
{
  "topicId": "p5_fraction_mul",
  "topicTitle": "分數乘法怪獸討伐戰",
  "unitName": "五年級下學期 · 單元二",
  "icon": "🍕",
  "themeColor": "indigo",
  "description": "掌握方格圖意、交叉約簡及帶分數乘法，擊敗分數怪獸！",
  "cheatSheetImage": "images/cheat_sheet_01.png",
  "cheatSheetTitle": "分數乘法 · 可愛手繪筆記卡",
  "cheatSheetCards": [
    {
      "badge": "絕招 1",
      "color": "sky",
      "title": "斜線交叉約簡法（先約後乘！）",
      "body": "見到分子同分母有公因數，先用斜線劃走約簡，數字變細就唔會計錯，亦唔怕忘記約至最簡！",
      "example": "2/3 × 3/4 = 1/2"
    },
    {
      "badge": "絕招 2",
      "color": "amber",
      "title": "帶分數必須先變身「假分數」！",
      "body": "千祈唔可以「整數乘整數、分數乘分數」！記住口訣：分母 × 整數 + 分子，化為假分數先好乘！",
      "example": "2 1/4 × 1 1/3 = 9/4 × 4/3 = 3"
    },
    {
      "badge": "絕招 3",
      "color": "pink",
      "title": "應用題看清「用去」定「餘下」！",
      "body": "題目問「還餘下」幾多時，記得先用 1 - 3/8 = 5/8 再乘，或者計完用去幾多再用原本減返！",
      "example": "1 3/5 × (1 - 3/8) = 8/5 × 5/8 = 1"
    }
  ],
  "locked": false,
  "questions": [
    {
      "id": "fm_01",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "grid_paint",
      "monster": {
        "type": "slime",
        "name": "方格塗色史萊姆",
        "taunt": "「先幫我塗出 2/3 同 3/4 嘅重疊區先啦！」"
      },
      "paintConfig": {
        "rows": 3,
        "cols": 4,
        "targetRows": 2,
        "targetCols": 3,
        "labelA": "2/3",
        "labelB": "3/4"
      },
      "question": "先點擊下方按鈕塗色，觀察重疊綠色部分，再發射 2/3 × 3/4 嘅最簡答案！",
      "options": ["1/2", "6/12", "5/7", "2/4"],
      "answer": "1/2",
      "commonMistake": "6/12",
      "mistakeFeedback": "你數到 6 格重疊（6/12）好準確！不過史萊姆怕「最簡分數」，將分子分母同時除以 6 再約至最簡！",
      "hintSteps": [
        "步驟 1：3 × 4 總共有 12 格，雙重塗色重疊咗 6 格，即係 6/12。",
        "步驟 2：將 6/12 嘅分子分母同時除以 6，約至最簡得出 1/2。"
      ]
    },
    {
      "id": "fm_02",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "slash_cancel",
      "monster": {
        "type": "golem",
        "name": "交叉約簡石巨人",
        "taunt": "「唔先用劍斬開公因數，你嘅炮彈係打唔穿我嘅！」"
      },
      "slashConfig": {
        "fractions": [
          { "num": 4, "den": 9 },
          { "num": 3, "den": 10 }
        ],
        "pairs": [
          { "pairId": "p1", "newNum": 2, "newDen": 5 },
          { "pairId": "p2", "newNum": 1, "newDen": 3 }
        ],
        "bubbleMap": {
          "f0_num": { "pairId": "p1", "reduced": 2 },
          "f1_den": { "pairId": "p1", "reduced": 5 },
          "f1_num": { "pairId": "p2", "reduced": 1 },
          "f0_den": { "pairId": "p2", "reduced": 3 }
        }
      },
      "question": "計算 4/9 × 3/10 ：先點擊可約簡嘅分子分母氣泡揮劍斬擊，再發射答案！",
      "options": ["2/15", "12/90", "7/19", "4/15"],
      "answer": "2/15",
      "commonMistake": "12/90",
      "mistakeFeedback": "12/90 未約至最簡呀！睇下剛才斬擊後剩低嘅數字：分子 2 × 1，分母 3 × 5！",
      "hintSteps": [
        "步驟 1：分子 4 同分母 10 同時除以 2，變成 2 同 5。",
        "步驟 2：分子 3 同分母 9 同時除以 3，變成 1 同 3。",
        "步驟 3：分子 2 × 1 = 2，分母 3 × 5 = 15，答案係 2/15。"
      ]
    },
    {
      "id": "fm_03",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "slash_cancel",
      "monster": {
        "type": "slime",
        "name": "整數乘分數幽靈",
        "taunt": "「把 12 睇成 12/1，搵出佢同分母 8 嘅公因數！」"
      },
      "slashConfig": {
        "fractions": [
          { "num": 12, "den": 1 },
          { "num": 3, "den": 8 }
        ],
        "pairs": [
          { "pairId": "p1", "newNum": 3, "newDen": 2 }
        ],
        "bubbleMap": {
          "f0_num": { "pairId": "p1", "reduced": 3 },
          "f1_den": { "pairId": "p1", "reduced": 2 }
        }
      },
      "question": "計算 12 × 3/8 ：先將 12 同 8 進行約簡斬擊，再選出最簡帶分數！",
      "options": ["4 1/2", "36/8", "9/2", "3 3/8"],
      "answer": "4 1/2",
      "commonMistake": "36/8",
      "mistakeFeedback": "36/8 未約簡亦未化帶分數呀！斬擊後變成 3 × 3/2 = 9/2，再化為帶分數就係 4 1/2！",
      "hintSteps": [
        "步驟 1：12 同分母 8 同時除以 4，變成 3 同 2。",
        "步驟 2：計算 3 × 3/2 = 9/2。",
        "步驟 3：將假分數 9/2 化為帶分數，得出 4 1/2。"
      ]
    },
    {
      "id": "fm_04",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "golem",
        "name": "帶分數雙頭魔像",
        "taunt": "「哈哈！好多人會直接 2 × 1 加 1/4 × 1/3，一定中我陷阱！」"
      },
      "question": "速攻挑戰！計算 2 1/4 × 1 1/3 嘅結果：",
      "options": ["3", "2 1/12", "2 3/4", "9/4"],
      "answer": "3",
      "commonMistake": "2 1/12",
      "mistakeFeedback": "中咗魔像陷阱啦！帶分數乘法唔可以分開乘，第一步一定要先化為「假分數」（ 9/4 × 4/3 ）！",
      "hintSteps": [
        "步驟 1：將帶分數化為假分數：2 1/4 = 9/4 ， 1 1/3 = 4/3 。",
        "步驟 2：9/4 × 4/3 中，4 同 4 約簡為 1，9 同 3 約簡為 3 同 1。",
        "步驟 3：最後得出 3/1 = 3。"
      ]
    },
    {
      "id": "fm_05",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "dragon",
        "name": "應用題噴火龍",
        "taunt": "「吼！題目問嘅係『還餘下』幾多升，睇漏眼就會被我燒焦！」"
      },
      "question": "一瓶果汁有 1 3/5 升，小明飲了這瓶果汁的 3/8，還餘下果汁多少升？",
      "options": ["1 升", "3/5 升", "1 9/40 升", "2/5 升"],
      "answer": "1 升",
      "commonMistake": "3/5 升",
      "mistakeFeedback": "小心噴火龍！3/5 升係小明「飲咗」嘅份量，題目問「還餘下」幾多升，記得要用 1 3/5 減去 3/5 ！",
      "hintSteps": [
        "步驟 1：先計飲咗幾多：1 3/5 × 3/8 = 8/5 × 3/8 = 3/5（升）。",
        "步驟 2：用原本嘅果汁減去飲咗嘅份量：1 3/5 - 3/5 = 1（升）。"
      ]
    },
    {
      "id": "fm_06",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "dragon",
        "name": "幾何魔王龍王",
        "taunt": "「終極考驗！先搵出闊度，再計長方形面積，唔好計少一步！」"
      },
      "question": "一張長方形畫紙長 2 2/5 米，闊是長的 5/6，這張畫紙的面積是多少平方米？",
      "options": ["4 4/5 平方米", "2 平方米", "4 2/5 平方米", "12/5 平方米"],
      "answer": "4 4/5 平方米",
      "commonMistake": "2 平方米",
      "mistakeFeedback": "2 米只係畫紙嘅「闊度」呀！魔王要求計「面積」，記得再用「長 × 闊」（ 2 2/5 × 2 ）！",
      "hintSteps": [
        "步驟 1：先計闊度：2 2/5 × 5/6 = 12/5 × 5/6 = 2（米）。",
        "步驟 2：再計面積（長 × 闊）：2 2/5 × 2 = 12/5 × 2 = 24/5 = 4 4/5（平方米）。"
      ]
    }
  ]
}
,
{
  "topicId": "p5_algebra_intro",
  "topicTitle": "代數初步魔法陣",
  "unitName": "上學期 B 冊 · 單元五（5A1）",
  "icon": "🔤",
  "themeColor": "purple",
  "description": "掌握乘除簡寫、文字轉代數式同代入求值，收服括號史萊姆與代數雙頭龍！",
  "cheatSheetImage": "images/cheat_sheet_02_algebra.png",
  "cheatSheetTitle": "代數初步 · 小五速成秘笈",
  "cheatSheetCards": [
    {
      "badge": "口訣 1",
      "color": "sky",
      "title": "乘除變身大法（數字行先、除號變分數）",
      "body": "字母同數字相乘時省略乘號，數字一定要寫在英文字母前面；1 乘任何字母時，1 同乘號一齊省略！除法就變成上下直式分數，被除數放上面、除數放下面！",
      "example": "a × 3 = 3a ｜ 1 × m = m ｜ x ÷ 4 = x/4"
    },
    {
      "badge": "口訣 2",
      "color": "amber",
      "title": "加減文字題，順序千祈咪掉轉！",
      "body": "見到「比 y 少 5」係用 y - 5；「付 100 元買去 4n 元找回幾多」係 100 - 4n！唔好將減數同被減數調轉！",
      "example": "弟弟比 y 歲小 5 歲 → y - 5 ｜ 餘下 = 原有 - 用去"
    },
    {
      "badge": "口訣 3",
      "color": "pink",
      "title": "代入求值要「還原乘號」！",
      "body": "見到 3x 唔係將 3 同 x 拼成兩位數，佢代表 3 × x！見到 w/3 代表 w ÷ 3，先還原運算符號再計數！",
      "example": "當 x = 4，3x + 2 = 3 × 4 + 2 = 14"
    }
  ],
  "locked": false,
  "questions": [
    {
      "id": "alg_01",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "algebra_build",
      "monster": {
        "type": "bracket_slime",
        "name": "簡寫括號史萊姆",
        "taunt": "「乘號可以隱形，但數字同英文字母邊個排先呢？」"
      },
      "algebraConfig": {
        "instruction": "點擊下方卡牌，按正確簡寫順序組裝 a × 3 嘅代數式：",
        "tokens": ["3", "a", "×", "1"],
        "targetTokens": ["3", "a"],
        "joinWith": ""
      },
      "question": "化簡代數式 a × 3 ：先用下方卡牌組裝正確簡寫，再發射答案！",
      "options": ["3a", "a3", "3 + a", "a/3"],
      "answer": "3a",
      "commonMistake": "a3",
      "mistakeFeedback": "數字必須寫在英文字母前面，並省略乘號，所以要寫成 3a（唔係 a3 呀）！",
      "hintSteps": [
        "步驟 1：代數乘法中，乘號「×」可以省略。",
        "步驟 2：數字必須排在英文字母前面，所以 a × 3 = 3a。"
      ]
    },
    {
      "id": "alg_02",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "bracket_slime",
        "name": "隱形數字 1 史萊姆",
        "taunt": "「1 × m 嘅時候，個 1 字仲需唔需要寫出嚟㗎？」"
      },
      "question": "化簡代數式 1 × m 的結果是：",
      "options": ["m", "1m", "m + 1", "1/m"],
      "answer": "m",
      "commonMistake": "1m",
      "mistakeFeedback": "記住「1 嘅省略法則」！1 乘以任何字母時，1 和乘號都要省略，直接寫 m 就得啦！",
      "hintSteps": [
        "步驟 1：任何數乘以 1 都等於原本嗰個數。",
        "步驟 2：在代數式中，1 × m 需省略 1 與乘號，直接寫成 m。"
      ]
    },
    {
      "id": "alg_03",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "algebra_build",
      "monster": {
        "type": "bracket_slime",
        "name": "分數變身史萊姆",
        "taunt": "「除號要變身成上下直式分數！邊個喺分子上面？」"
      },
      "algebraConfig": {
        "instruction": "點擊卡牌拼出「被除數 x 在分子、除數 4 在分母」嘅直式分數組合：",
        "tokens": ["x", "÷", "4", "×"],
        "targetTokens": ["x", "÷", "4"],
        "joinWith": " ",
        "previewFraction": { "num": "x", "den": "4" }
      },
      "question": "化簡代數式 x ÷ 4 ：先組合運算順序，再選出正確直式分數！",
      "options": ["x/4", "4/x", "4x", "x - 4"],
      "answer": "x/4",
      "commonMistake": "4/x",
      "mistakeFeedback": "上下倒轉啦！被除數 x 在分子上面，除數 4 在分母下面，所以係 x/4 ！",
      "hintSteps": [
        "步驟 1：代數除法唔用「÷」，改寫成直式分數線。",
        "步驟 2：被除數 x 放分子（上面），除數 4 放分母（下面），得出 x/4 。"
      ]
    },
    {
      "id": "alg_04",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "algebra_build",
      "monster": {
        "type": "golem",
        "name": "郵票守護石像",
        "taunt": "「睇清楚『再送給他』係用加法定乘法！」"
      },
      "algebraConfig": {
        "instruction": "點擊卡牌，將題目關鍵詞組裝成小明現有郵票嘅代數式：",
        "tokens": ["k", "+", "8", "×", "-"],
        "targetTokens": ["k", "+", "8"],
        "joinWith": " "
      },
      "question": "小明原有 k 枚郵票，爸爸再送給他 8 枚，小明現有郵票多少枚？",
      "options": ["k + 8", "8k", "k - 8", "k/8"],
      "answer": "k + 8",
      "commonMistake": "8k",
      "mistakeFeedback": "「再送給他」代表數量增加，要用加法（k + 8），唔係乘法 8k 呀！",
      "hintSteps": [
        "步驟 1：原有 k 枚，爸爸再送 8 枚即係「多咗 8 枚」。",
        "步驟 2：用加法表示，答案係 k + 8。"
      ]
    },
    {
      "id": "alg_05",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "algebra_build",
      "monster": {
        "type": "golem",
        "name": "減法順序魔像",
        "taunt": "「弟弟比妹妹小 5 歲！小心唔好將減數同被減數調轉！」"
      },
      "algebraConfig": {
        "instruction": "點擊卡牌組裝弟弟今年歲數嘅正確順序：",
        "tokens": ["y", "-", "5", "+"],
        "targetTokens": ["y", "-", "5"],
        "joinWith": " "
      },
      "question": "妹妹今年 y 歲，弟弟比妹妹小 5 歲，弟弟今年多少歲？",
      "options": ["y - 5", "5 - y", "y + 5", "5y"],
      "answer": "y - 5",
      "commonMistake": "5 - y",
      "mistakeFeedback": "弟弟比妹妹小，即係用妹妹年齡減 5，千祈唔好掉轉寫成 5 - y ！",
      "hintSteps": [
        "步驟 1：妹妹年紀較大（y 歲），弟弟細 5 歲。",
        "步驟 2：由妹妹歲數減去 5，得出 y - 5。"
      ]
    },
    {
      "id": "alg_06",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "golem",
        "name": "找續迷宮石巨人",
        "taunt": "「帶咗 50 元用去 p 元，邊個數要排喺減號前面？」"
      },
      "question": "媽媽帶了 50 元到超級市場，買水果用去 p 元，還餘下多少元？",
      "options": ["50 - p", "p - 50", "50 + p", "50/p"],
      "answer": "50 - p",
      "commonMistake": "p - 50",
      "mistakeFeedback": "用原有嘅 50 元減去用咗嘅 p 元，所以 50 排前面，正確係 50 - p ！",
      "hintSteps": [
        "步驟 1：餘下金額 ＝ 原有金額 － 用去金額。",
        "步驟 2：原有 50 元減去用去 p 元，得出 50 - p。"
      ]
    },
    {
      "id": "alg_07",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "algebra_dragon",
        "name": "代入陷阱火龍",
        "taunt": "「當 x = 4 時，3x 會唔會變成 34 呢？哈哈！」"
      },
      "question": "當 x = 4 時，代數式 3x + 2 的值是多少？",
      "options": ["14", "36", "9", "12"],
      "answer": "14",
      "commonMistake": "36",
      "mistakeFeedback": "3x 代表 3 × x，唔係把數字拼埋變成 34！先計 3 × 4 = 12，再加 2 等於 14！",
      "hintSteps": [
        "步驟 1：還原隱藏嘅乘號：3x + 2 ＝ 3 × x + 2。",
        "步驟 2：代入 x = 4：3 × 4 + 2 = 12 + 2 = 14。"
      ]
    },
    {
      "id": "alg_08",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "algebra_dragon",
        "name": "分數代數飛龍",
        "taunt": "「分數線其實就係除號！記得計完除法先好減 2！」"
      },
      "question": "當 w = 18 時，代數式 w/3 - 2 的值是多少？",
      "options": ["4", "13", "6", "16"],
      "answer": "4",
      "commonMistake": "13",
      "mistakeFeedback": "w/3 即係 w ÷ 3，先計 18 ÷ 3 = 6，再減 2，答案係 4 呀！",
      "hintSteps": [
        "步驟 1：w/3 代表 w ÷ 3。",
        "步驟 2：代入 w = 18：18 ÷ 3 - 2 = 6 - 2 = 4。"
      ]
    },
    {
      "id": "alg_09",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "algebra_build",
      "monster": {
        "type": "algebra_dragon",
        "name": "原子筆找續雙頭龍",
        "taunt": "「兩步文字題！先計 4 枝筆幾錢，再用 100 元減返！」"
      },
      "algebraConfig": {
        "instruction": "點擊卡牌，先拼出付 100 元買 4 枝筆後「應找回」嘅兩步代數式：",
        "tokens": ["100", "-", "4n", "+", "n"],
        "targetTokens": ["100", "-", "4n"],
        "joinWith": " "
      },
      "question": "每枝原子筆售 n 元，買 4 枝原子筆並付出一張 100 元紙幣，應找回多少元？",
      "options": ["100 - 4n", "4n - 100", "100 - n", "100 + 4n"],
      "answer": "100 - 4n",
      "commonMistake": "4n - 100",
      "mistakeFeedback": "先計 4 枝筆共需 4n 元，再用 100 元減去總數，所以係 100 - 4n ！",
      "hintSteps": [
        "步驟 1：每枝 n 元，4 枝原子筆共需 4 × n = 4n（元）。",
        "步驟 2：付出 100 元，應找回 100 - 4n（元）。"
      ]
    },
    {
      "id": "alg_10",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "algebra_build",
      "monster": {
        "type": "algebra_dragon",
        "name": "代數雙頭龍王",
        "taunt": "「終極魔王題！整個餘數一齊除以 5，分子要包晒邊兩個部分？」"
      },
      "algebraConfig": {
        "instruction": "點擊卡牌，組裝「先減 20 克，再整個餘數除以 5」嘅算式：",
        "tokens": ["(m - 20)", "÷", "5", "m", "-"],
        "targetTokens": ["(m - 20)", "÷", "5"],
        "joinWith": " ",
        "previewFraction": { "num": "m - 20", "den": "5" }
      },
      "question": "把一包重 m 克的糖果吃去 20 克後，餘下的平均分給 5 位小朋友，每位分得糖果多少克？",
      "options": ["(m - 20)/5", "m - 20/5", "(m + 20)/5", "5/(m - 20)"],
      "answer": "(m - 20)/5",
      "commonMistake": "m - 20/5",
      "mistakeFeedback": "要先減去吃掉的 20 克，整個餘數一齊除以 5，所以 m - 20 要一齊放喺分子上面，得出 (m - 20)/5 ！",
      "hintSteps": [
        "步驟 1：吃去 20 克後，餘下糖果重 (m - 20) 克。",
        "步驟 2：將整個餘數平分給 5 位小朋友，所以 m - 20 全部寫在分子上面，分母為 5，得出 (m - 20)/5 。"
      ]
    }
  ]
}
,
{
  "topicId": "p5_fraction_add_sub",
  "topicTitle": "異分母分數加減迷宮",
  "unitName": "五年級上學期 · 單元三",
  "icon": "🧪",
  "themeColor": "emerald",
  "description": "運用通分母魔法陣同帶分數借位術，收服異分母怪獸！",
  "cheatSheetImage": "images/cheat_sheet_02.png",
  "cheatSheetTitle": "異分母分數加減 · 可愛秘笈卡",
  "cheatSheetCards": [
    {
      "badge": "絕招 1",
      "color": "sky",
      "title": "異分母要先「通分母」（找最小公倍數）！",
      "body": "分母唔同唔可以直接加減！先搵兩個分母嘅最小公倍數，分子同分母記得要「一齊乘大相同倍數」先會相等！",
      "example": "1/3 + 1/4 = 4/12 + 3/12 = 7/12"
    },
    {
      "badge": "絕招 2",
      "color": "amber",
      "title": "帶分數減法唔夠減，向整數「借 1」變假分數！",
      "body": "見到分數部分唔夠減，千祈唔好掉轉減！從整數借 1 化成分母份數（例如 1 = 6/6）加落去再減！",
      "example": "4 2/6 - 1 5/6 = 3 8/6 - 1 5/6 = 2 1/2"
    },
    {
      "badge": "絕招 3",
      "color": "pink",
      "title": "答案最後一定要「約至最簡」同化帶分數！",
      "body": "計完分子加減後，記得檢查係咪假分數，同埋分子分母仲有無公因數可以約簡！",
      "example": "13/12 = 1 1/12"
    }
  ],
  "locked": false,
  "questions": [
    {
      "id": "fas_01",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "common_den",
      "monster": {
        "type": "slime",
        "name": "唔同分母史萊姆",
        "taunt": "「分母一個 3 一個 4，直接加埋係大錯特錯㗎！」"
      },
      "commonDenConfig": {
        "fractions": [
          { "whole": 0, "num": 1, "den": 3 },
          { "whole": 0, "num": 1, "den": 4 }
        ],
        "operator": "+",
        "lcmChoices": [7, 12, 24],
        "correctLcm": 12,
        "converted": [
          { "whole": 0, "num": 4, "den": 12, "factor": 4 },
          { "whole": 0, "num": 3, "den": 12, "factor": 3 }
        ]
      },
      "question": "計算 1/3 + 1/4 ：先在下方選出最小公倍數作為「通分母」，再發射答案！",
      "options": ["7/12", "2/7", "1/12", "5/12"],
      "answer": "7/12",
      "commonMistake": "2/7",
      "mistakeFeedback": "哎呀！千祈唔好分子加分子（1+1=2）、分母加分母（3+4=7）呀！要先通分母做 12： 4/12 + 3/12 ！",
      "hintSteps": [
        "步驟 1：3 同 4 嘅最小公倍數係 12，所以通分母做 12。",
        "步驟 2：1/3 = 4/12 ， 1/4 = 3/12 。",
        "步驟 3：4/12 + 3/12 = 7/12 。"
      ]
    },
    {
      "id": "fas_02",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "common_den",
      "monster": {
        "type": "golem",
        "name": "漏乘分子石巨人",
        "taunt": "「改咗分母做 12，你記得要幫分子一齊乘大嗎？」"
      },
      "commonDenConfig": {
        "fractions": [
          { "whole": 0, "num": 5, "den": 6 },
          { "whole": 0, "num": 1, "den": 4 }
        ],
        "operator": "-",
        "lcmChoices": [10, 12, 24],
        "correctLcm": 12,
        "converted": [
          { "whole": 0, "num": 10, "den": 12, "factor": 2 },
          { "whole": 0, "num": 3, "den": 12, "factor": 3 }
        ]
      },
      "question": "計算 5/6 - 1/4 ：先選出最小公倍數「通分母」，再發射最簡答案！",
      "options": ["7/12", "3/4", "13/12", "1/2"],
      "answer": "7/12",
      "commonMistake": "3/4",
      "mistakeFeedback": "小心中石巨人陷阱！1/4 變分母 12 時，分子 1 都要乘 3 變成 3/12 （唔係 1/12 呀），所以係 10/12 - 3/12 = 7/12 ！",
      "hintSteps": [
        "步驟 1：6 同 4 嘅最小公倍數係 12。",
        "步驟 2：5/6 = 10/12 ， 1/4 = 3/12 。",
        "步驟 3：10/12 - 3/12 = 7/12 。"
      ]
    },
    {
      "id": "fas_03",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "common_den",
      "monster": {
        "type": "slime",
        "name": "帶分數雙胞史萊姆",
        "taunt": "「整數還整數，分數部分記得先通分母呀！」"
      },
      "commonDenConfig": {
        "fractions": [
          { "whole": 2, "num": 1, "den": 2 },
          { "whole": 1, "num": 2, "den": 5 }
        ],
        "operator": "+",
        "lcmChoices": [7, 10, 20],
        "correctLcm": 10,
        "converted": [
          { "whole": 2, "num": 5, "den": 10, "factor": 5 },
          { "whole": 1, "num": 4, "den": 10, "factor": 2 }
        ]
      },
      "question": "計算 2 1/2 + 1 2/5 ：先為分數部分選出最小公倍數通分母，再選出答案！",
      "options": ["3 9/10", "3 3/7", "3 3/10", "4 1/10"],
      "answer": "3 9/10",
      "commonMistake": "3 3/7",
      "mistakeFeedback": "唔可以直接將 1/2 同 2/5 分子分母各自相加變 3/7！2 同 5 通分母做 10，變成 2 5/10 + 1 4/10 = 3 9/10 ！",
      "hintSteps": [
        "步驟 1：2 同 5 嘅最小公倍數係 10。",
        "步驟 2：2 1/2 = 2 5/10 ， 1 2/5 = 1 4/10 。",
        "步驟 3：整數 2 + 1 = 3，分數 5/10 + 4/10 = 9/10，合埋係 3 9/10 。"
      ]
    },
    {
      "id": "fas_04",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "golem",
        "name": "借位魔王石像",
        "taunt": "「2/6 唔夠減 5/6 ！睇下你會唔會唔記得向整數借 1！」"
      },
      "question": "計算 4 1/3 - 1 5/6 嘅最簡結果：",
      "options": ["2 1/2", "3 1/2", "2 5/6", "3 2/3"],
      "answer": "2 1/2",
      "commonMistake": "3 1/2",
      "mistakeFeedback": "中咗借位陷阱！通分母後係 4 2/6 - 1 5/6 ，唔夠減唔可以掉轉用 5/6 - 2/6 ！要向 4 借 1 變成 3 8/6 ，再減 1 5/6 = 2 3/6 = 2 1/2 ！",
      "hintSteps": [
        "步驟 1：先通分母做 6： 4 1/3 = 4 2/6 。",
        "步驟 2：2/6 唔夠減 5/6 ，向 4 借 1（即 6/6 ）變成 3 8/6 。",
        "步驟 3：3 8/6 - 1 5/6 = 2 3/6 ，約至最簡得出 2 1/2 。"
      ]
    },
    {
      "id": "fas_05",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "dragon",
        "name": "三連通分赤龍",
        "taunt": "「三個唔同分母一齊出現！最後仲要記得化做最簡帶分數呀！」"
      },
      "question": "計算 5/6 + 3/4 - 1/2 嘅最簡結果：",
      "options": ["1 1/12", "13/12", "7/8", "11/12"],
      "answer": "1 1/12",
      "commonMistake": "13/12",
      "mistakeFeedback": "你計到 13/12 已經啱咗九成！不過考試要求用「帶分數」作答，記得將假分數 13/12 化做 1 1/12 ！",
      "hintSteps": [
        "步驟 1：6、4、2 嘅最小公倍數係 12。",
        "步驟 2：化為同分母：10/12 + 9/12 - 6/12 = 13/12 。",
        "步驟 3：將假分數 13/12 化為帶分數，得出 1 1/12 。"
      ]
    },
    {
      "id": "fas_06",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "dragon",
        "name": "絲帶迷宮龍王",
        "taunt": "「帶分數應用題兼要借位，唔小心就會計錯分數部分！」"
      },
      "question": "媽媽買了一條長 3 1/4 米的絲帶，包禮物用去 1 3/5 米，還餘下絲帶多少米？",
      "options": ["1 13/20 米", "2 7/20 米", "1 7/20 米", "2 13/20 米"],
      "answer": "1 13/20 米",
      "commonMistake": "2 7/20 米",
      "mistakeFeedback": "小心！3 5/20 - 1 12/20 唔夠減時，唔可以用 12/20 - 5/20 ！記住向整數 3 借 1（變成 2 25/20 ）再減 1 12/20 ！",
      "hintSteps": [
        "步驟 1：先通分母做 20： 3 1/4 = 3 5/20 ， 1 3/5 = 1 12/20 。",
        "步驟 2：5/20 唔夠減 12/20 ，向 3 借 1 變成 2 25/20 。",
        "步驟 3：2 25/20 - 1 12/20 = 1 13/20（米）。"
      ]
    }
  ]
}
,
{
  "topicId": "p5_polygon_area",
  "topicTitle": "多邊形面積神殿",
  "unitName": "五年級上學期 · 單元四",
  "icon": "📐",
  "themeColor": "amber",
  "description": "親手割補平行四邊形、拼接三角形同分割組合圖形，破解面積機關！",
  "cheatSheetImage": "images/cheat_sheet_03.png",
  "cheatSheetTitle": "多邊形面積 · 可愛秘笈卡",
  "cheatSheetCards": [
    {
      "badge": "絕招 1",
      "color": "sky",
      "title": "平行四邊形面積 ＝ 底 × 高（唔係斜邊！）",
      "body": "高一定要同底「互相垂直（90°）」！將左邊三角形割補去右邊，就睇到佢其實等於一個長方形！",
      "example": "面積 ＝ 底 × 垂直高"
    },
    {
      "badge": "絕招 2",
      "color": "amber",
      "title": "三角形同梯形，記住最後要「÷ 2」！",
      "body": "兩個完全一樣嘅三角形可以拼成一個平行四邊形，兩個一樣嘅梯形都可以！所以計完面積千祈唔好漏咗「÷ 2」！",
      "example": "三角形：底 × 高 ÷ 2 ｜ 梯形：(上底 + 下底) × 高 ÷ 2"
    },
    {
      "badge": "絕招 3",
      "color": "pink",
      "title": "組合多邊形兩大心法：「分割法」同「填補法」",
      "body": "見到 L 形或凹入去嘅圖形，可以用虛線「分割」成兩個簡單圖形相加，或者用「大圖形減細洞」！",
      "example": "總面積 ＝ 圖形 A + 圖形 B （或 大長方形 - 剪去部分）"
    }
  ],
  "locked": false,
  "questions": [
    {
      "id": "pa_01",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "shape_split",
      "monster": {
        "type": "slime",
        "name": "斜邊迷惑史萊姆",
        "taunt": "「呢個平行四邊形有底 12 cm、斜邊 9 cm、高 7 cm，唔好乘錯邊呀！」"
      },
      "shapeConfig": {
        "mode": "cut_move",
        "instruction": "把左邊橙色三角形「拖拉」或「點擊」移到右邊虛線框，睇下點樣變成長方形！",
        "base": 12,
        "height": 7,
        "slant": 9
      },
      "question": "右圖平行四邊形的底是 12 cm，高是 7 cm，斜邊是 9 cm。先做「割補變身」，再選出面積！",
      "options": ["84 cm²", "108 cm²", "63 cm²", "42 cm²"],
      "answer": "84 cm²",
      "commonMistake": "108 cm²",
      "mistakeFeedback": "中咗斜邊陷阱！108 係用咗底 × 斜邊（12 × 9）。割補變成長方形後，闊度只係垂直嘅「高 7 cm」，所以係 12 × 7 = 84 cm²！",
      "hintSteps": [
        "步驟 1：平行四邊形割補後變成一個長 12 cm、闊 7 cm 嘅長方形。",
        "步驟 2：面積 ＝ 底 × 高 ＝ 12 × 7 ＝ 84（cm²）。"
      ]
    },
    {
      "id": "pa_02",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "shape_split",
      "monster": {
        "type": "golem",
        "name": "忘記除二石巨人",
        "taunt": "「底 10 cm、高 6 cm，試下拼多個三角形出嚟睇下！」"
      },
      "shapeConfig": {
        "mode": "double_tri",
        "instruction": "拖拉或點擊「複製旋轉三角形」放入虛線框，觀察兩個三角形點樣拼成平行四邊形！",
        "base": 10,
        "height": 6
      },
      "question": "一個三角形的底是 10 cm，高是 6 cm。先完成「雙三角拼合」，再發射原本一個三角形的面積！",
      "options": ["30 cm²", "60 cm²", "16 cm²", "15 cm²"],
      "answer": "30 cm²",
      "commonMistake": "60 cm²",
      "mistakeFeedback": "60 cm² 係「兩個」三角形拼成平行四邊形嘅面積呀！題目只問「一個」三角形，記得最後要「÷ 2」等於 30 cm²！",
      "hintSteps": [
        "步驟 1：兩個相同三角形拼成平行四邊形，面積係 10 × 6 = 60（cm²）。",
        "步驟 2：原本一個三角形佔一半，所以 60 ÷ 2 = 30（cm²）。"
      ]
    },
    {
      "id": "pa_03",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "golem",
        "name": "梯形守護石像",
        "taunt": "「上底 5 cm、下底 9 cm、高 6 cm，考你記唔記得梯形公式！」"
      },
      "question": "一個梯形的上底是 5 cm，下底是 9 cm，高是 6 cm，它的面積是多少？",
      "options": ["42 cm²", "84 cm²", "27 cm²", "70 cm²"],
      "answer": "42 cm²",
      "commonMistake": "84 cm²",
      "mistakeFeedback": "你計到 (5 + 9) × 6 = 84 好準，不過梯形公式最後同三角形一樣都要「÷ 2」，記得除以 2 得出 42 cm²！",
      "hintSteps": [
        "步驟 1：先計上底加下底：5 + 9 = 14（cm）。",
        "步驟 2：再乘高除以 2：14 × 6 ÷ 2 = 84 ÷ 2 = 42（cm²）。"
      ]
    },
    {
      "id": "pa_04",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "shape_split",
      "monster": {
        "type": "slime",
        "name": "L形迷宮史萊姆",
        "taunt": "「右邊個長方形嘅底唔係 11 cm 咁長㗎，自己用剪刀剪開計啦！」"
      },
      "shapeConfig": {
        "mode": "split_compound",
        "instruction": "點擊或拖動虛線「魔法剪刀」，將 L 形分割成兩個長方形睇清各自尺寸！"
      },
      "question": "下圖 L 形多邊形總底長 11 cm、左高 10 cm、左寬 4 cm、右高 5 cm。先分割圖形，再計總面積！",
      "options": ["75 cm²", "95 cm²", "110 cm²", "55 cm²"],
      "answer": "75 cm²",
      "commonMistake": "95 cm²",
      "mistakeFeedback": "小心重疊邊長！左邊長方形闊 4 cm，所以右邊長方形嘅底係 11 - 4 = 7 cm（唔係 11 cm），即 4 × 10 + 7 × 5 = 75 cm²！",
      "hintSteps": [
        "步驟 1：直向分割後，左邊長方形面積 ＝ 4 × 10 ＝ 40（cm²）。",
        "步驟 2：右邊長方形嘅底 ＝ 11 - 4 ＝ 7（cm），面積 ＝ 7 × 5 ＝ 35（cm²）。",
        "步驟 3：總面積 ＝ 40 + 35 ＝ 75（cm²）。"
      ]
    },
    {
      "id": "pa_05",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "dragon",
        "name": "逆向求高飛龍",
        "taunt": "「已知面積反求高度！直接除底就會中我圈套！」"
      },
      "question": "一個三角形的面積是 36 cm²，它的底是 9 cm，這個三角形的高是多少 cm？",
      "options": ["8 cm", "4 cm", "18 cm", "9 cm"],
      "answer": "8 cm",
      "commonMistake": "4 cm",
      "mistakeFeedback": "中圈套啦！因為三角形面積係「底 × 高 ÷ 2」，逆向搵高時要將面積「先乘返 2」（36 × 2 = 72），再除以底 9 = 8 cm！",
      "hintSteps": [
        "步驟 1：先將三角形面積乘以 2，還原成平行四邊形面積：36 × 2 = 72（cm²）。",
        "步驟 2：用 72 ÷ 底 9 = 8（cm），所以高係 8 cm。"
      ]
    },
    {
      "id": "pa_06",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "monster": {
        "type": "dragon",
        "name": "神殿面積龍王",
        "taunt": "「大長方形入面挖咗個三角形洞！計清楚扣幾多先好發射！」"
      },
      "question": "一張長 14 cm、闊 10 cm 的長方形卡紙，從正中央剪去一個底 6 cm、高 5 cm 的三角形洞，餘下卡紙面積是多少？",
      "options": ["125 cm²", "110 cm²", "155 cm²", "130 cm²"],
      "answer": "125 cm²",
      "commonMistake": "110 cm²",
      "mistakeFeedback": "110 cm² 係減錯咗 30 cm²！剪去嘅係「三角形」，面積要「6 × 5 ÷ 2 = 15 cm²」，所以係 140 - 15 = 125 cm²！",
      "hintSteps": [
        "步驟 1：大長方形面積 ＝ 14 × 10 ＝ 140（cm²）。",
        "步驟 2：剪去三角形面積 ＝ 6 × 5 ÷ 2 ＝ 15（cm²）。",
        "步驟 3：餘下面積 ＝ 140 - 15 ＝ 125（cm²）。"
      ]
    }
  ]
}

];
