// Auto-generated offline file:// fallback bundle from data/exam_*.json
window.P5_EXAMS_FALLBACK = [
{
  "examId": "exam_sem1_a",
  "semester": "sem1_a",
  "semesterLabel": "上學期 A 冊",
  "title": "上學期 A 冊 · 混合單元小 BOSS 總評估",
  "subtitle": "涵蓋多位數、分數加減及面積（共 15 題全新綜合挑戰）",
  "boss": {
    "type": "golem",
    "name": "上 A 冊知識巨像王",
    "maxHp": 1500,
    "taunt": "「我要一次過考驗你多位數、分數加減同面積嘅實力！」",
    "enragedTaunt": "「唔錯喎！進入狂暴形態，睇你頂唔頂得住最後幾關！」"
  },
  "units": [
    {
      "code": "5N1",
      "name": "多位數",
      "topicId": "p5_multi_digit",
      "advice": "建議重溫《多位數》秘笈：用「億｜萬｜個」每 4 位畫分級線，四捨五入只睇右邊第一位！"
    },
    {
      "code": "5N2",
      "name": "分數加減",
      "topicId": "p5_fraction_add_sub",
      "advice": "建議重溫《分數加減》秘笈：先找最小公倍數通分母，唔夠減記得向整數借 1，混合題由左至右計！"
    },
    {
      "code": "5M1",
      "name": "面積",
      "topicId": "p5_polygon_area",
      "advice": "建議重溫《面積》秘笈：認清垂直高（90°），三角形與梯形記得「÷ 2」，逆向求底高記得先「× 2」！"
    }
  ],
  "questions": [
    {
      "id": "ea_01",
      "unitCode": "5N1",
      "unitLabel": "🔢 多位數 (5N1)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "radarConfig": {
        "items": [{ "label": "評估大數", "digits": "73418509" }],
        "focusPos": 5,
        "focusNote": "由右邊個位數起第 6 位是「十萬位」（數字 4）"
      },
      "question": "在多位數 73 418 509 中，數字「4」在什麼位？它表示的數值是多少？",
      "options": ["十萬位，400000", "百萬位，4000000", "萬位，40000", "千萬位，40000000"],
      "answer": "十萬位，400000",
      "commonMistake": "百萬位，4000000",
      "mistakeFeedback": "從右邊個位數起：個、十、百、千、萬、十萬，所以 4 在十萬位，表示 400000！",
      "hintSteps": [
        "步驟 1：先分級：7341｜8509，萬級由右至左為萬、十萬、百萬、千萬。",
        "步驟 2：4 位於十萬位，數值是 400000。"
      ]
    },
    {
      "id": "ea_02",
      "unitCode": "5N1",
      "unitLabel": "🔢 多位數 (5N1)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "radarConfig": {
        "items": [{ "label": "億級寫數", "digits": "?????????" }]
      },
      "question": "寫出「五億零六十萬零八百」的阿拉伯數字寫法：",
      "options": ["500600800", "50600800", "500060800", "506000800"],
      "answer": "500600800",
      "commonMistake": "50600800",
      "mistakeFeedback": "分三級寫數：億級係「5」、萬級係「0060」（四位補齊零）、個級係「0800」，合埋是 500600800（九位數）！",
      "hintSteps": [
        "步驟 1：億級寫 5，萬級「六十萬」寫 0060，個級「八百」寫 0800。",
        "步驟 2：三級連寫得出 500600800。"
      ]
    },
    {
      "id": "ea_03",
      "unitCode": "5N1",
      "unitLabel": "🔢 多位數 (5N1)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "radarConfig": {
        "items": [
          { "label": "P", "digits": "42090000" },
          { "label": "Q", "digits": "42900000" },
          { "label": "R", "digits": "9990000" }
        ]
      },
      "question": "把以下三個數由大至小排列：P = 42 090 000、Q = 42 900 000、R = 9 990 000。",
      "options": ["Q > P > R", "R > Q > P", "P > Q > R", "Q > R > P"],
      "answer": "Q > P > R",
      "commonMistake": "R > Q > P",
      "mistakeFeedback": "比較大數先數「位數」：R 只有 7 位數，P 同 Q 都有 8 位數，所以 R 最小！再比十萬位：Q 的 9 > P 的 0。",
      "hintSteps": [
        "步驟 1：R 是 7 位數，P 與 Q 是 8 位數，故 R 最小。",
        "步驟 2：P 與 Q 的千萬及百萬位同為 42，十萬位 Q 是 9 > P 的 0，因此 Q > P > R。"
      ]
    },
    {
      "id": "ea_04",
      "unitCode": "5N1",
      "unitLabel": "🔢 多位數 (5N1)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "radarConfig": {
        "items": [{ "label": "取近似值", "digits": "58972400" }],
        "roundTargetPos": 6,
        "observePos": 5,
        "roundNote": "目標：百萬位（8）｜ 觀察右邊十萬位（9）→ 進 1 變 59 000 000！"
      },
      "question": "把 58 972 400 用四捨五入法取近似值至最接近的「百萬位」：",
      "options": ["59 000 000", "58 000 000", "58 900 000", "60 000 000"],
      "answer": "59 000 000",
      "commonMistake": "58 000 000",
      "mistakeFeedback": "湊整至百萬位要看右邊「十萬位」（9），9 要進 1，百萬位由 8 變成 9，得出 59 000 000！",
      "hintSteps": [
        "步驟 1：百萬位是 8，右邊相鄰的十萬位是 9（五入）。",
        "步驟 2：百萬位 8 + 1 = 9，後面各數位改為 0，得出 59 000 000。"
      ]
    },
    {
      "id": "ea_05",
      "unitCode": "5N1",
      "unitLabel": "🔢 多位數 (5N1)",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "question": "小息時把一盒紅豆平均鋪在分成 15 個相等方格的托盤上，點算其中一格有 64 粒紅豆，估計整盒紅豆大約有多少粒？",
      "options": ["960 粒", "79 粒", "640 粒", "320 粒"],
      "answer": "960 粒",
      "commonMistake": "79 粒",
      "mistakeFeedback": "估計大數量要用「每格數量 × 總格數」：64 × 15 = 960 粒，唔係加法（64 + 15）呀！",
      "hintSteps": [
        "步驟 1：每格約 64 粒，共有 15 個相等方格。",
        "步驟 2：64 × 15 = 960（粒）。"
      ]
    },
    {
      "id": "ea_06",
      "unitCode": "5N2",
      "unitLabel": "🍕 分數加減 (5N2)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "question": "不用通分，快速判斷以下哪個分數比 1/2 小？",
      "options": ["5/11", "4/7", "7/12", "5/8"],
      "answer": "5/11",
      "commonMistake": "4/7",
      "mistakeFeedback": "睇分母嘅一半：11 的一半是 5.5，5/11 分子 5 < 5.5，所以比 1/2 小；而 4/7（7 的一半 3.5）比 1/2 大！",
      "hintSteps": [
        "步驟 1：比較分子與「分母 ÷ 2」：11 的一半是 5.5，5 < 5.5。",
        "步驟 2：其餘 4/7、7/12、5/8 的分子均大於分母一半，只有 5/11 < 1/2 。"
      ]
    },
    {
      "id": "ea_07",
      "unitCode": "5N2",
      "unitLabel": "🍕 分數加減 (5N2)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "question": "計算 2/5 + 3/10 + 1/2 （答案以最簡帶分數表示）：",
      "options": ["1 1/5", "6/17", "12/10", "1 2/10"],
      "answer": "1 1/5",
      "commonMistake": "6/17",
      "mistakeFeedback": "唔可以分子分母各自相加！5、10、2 嘅最小公倍數係 10： 4/10 + 3/10 + 5/10 = 12/10 = 1 1/5 ！",
      "hintSteps": [
        "步驟 1：通分母為 10： 4/10 + 3/10 + 5/10 = 12/10 。",
        "步驟 2：化為帶分數並約至最簡： 12/10 = 1 2/10 = 1 1/5 。"
      ]
    },
    {
      "id": "ea_08",
      "unitCode": "5N2",
      "unitLabel": "🍕 分數加減 (5N2)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "question": "水桶原有 6 升水，淋花用去 2 5/9 升，還餘下水多少升？",
      "options": ["3 4/9 升", "4 5/9 升", "4 4/9 升", "3 5/9 升"],
      "answer": "3 4/9 升",
      "commonMistake": "4 5/9 升",
      "mistakeFeedback": "整數 6 減帶分數要借 1 切餅！把 6 寫成 5 9/9 ，再減 2 5/9 = 3 4/9 升！",
      "hintSteps": [
        "步驟 1：從 6 借 1 化為 5 9/9 。",
        "步驟 2：5 9/9 - 2 5/9 = 3 4/9（升）。"
      ]
    },
    {
      "id": "ea_09",
      "unitCode": "5N2",
      "unitLabel": "🍕 分數加減 (5N2)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "question": "計算 4 1/6 - 1 3/4 （答案約至最簡）：",
      "options": ["2 5/12", "3 7/12", "3 5/12", "2 7/12"],
      "answer": "2 5/12",
      "commonMistake": "3 7/12",
      "mistakeFeedback": "通分後係 4 2/12 - 1 9/12 ，分子 2 唔夠減 9 唔可以掉轉減！向 4 借 1 變 3 14/12 ，再減 1 9/12 = 2 5/12 ！",
      "hintSteps": [
        "步驟 1：6 同 4 最小公倍數是 12： 4 2/12 - 1 9/12 。",
        "步驟 2：向整數借 1 得 3 14/12 - 1 9/12 = 2 5/12 。"
      ]
    },
    {
      "id": "ea_10",
      "unitCode": "5N2",
      "unitLabel": "🍕 分數加減 (5N2)",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "question": "計算 3 3/8 - 1 1/2 + 2 1/4 ：",
      "options": ["4 1/8", "1 1/8", "3 7/8", "4 3/8"],
      "answer": "4 1/8",
      "commonMistake": "1 1/8",
      "mistakeFeedback": "加減混合要「由左至右」順序計！唔好先加後面！先計 3 3/8 - 1 4/8 = 1 7/8 ，再加 2 2/8 = 3 9/8 = 4 1/8 ！",
      "hintSteps": [
        "步驟 1：通分母為 8： 3 3/8 - 1 4/8 + 2 2/8 。",
        "步驟 2：由左至右先減： 2 11/8 - 1 4/8 = 1 7/8 。",
        "步驟 3：再加 2 2/8 = 3 9/8 = 4 1/8 。"
      ]
    },
    {
      "id": "ea_11",
      "unitCode": "5M1",
      "unitLabel": "📐 面積 (5M1)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "visual": {
        "type": "geometry_svg",
        "shape": "parallelogram",
        "baseText": "底 15 cm",
        "heightText": "高 6 cm",
        "slantText": "斜邊 11 cm"
      },
      "question": "一個平行四邊形的底是 15 cm，斜邊長 11 cm，對應的垂直高是 6 cm，它的面積是多少？",
      "options": ["90 cm²", "165 cm²", "66 cm²", "45 cm²"],
      "answer": "90 cm²",
      "commonMistake": "165 cm²",
      "mistakeFeedback": "平行四邊形面積係「底 × 垂直高」，唔好乘斜邊 11 cm！15 × 6 = 90 cm²！",
      "hintSteps": [
        "步驟 1：搵準互相垂直的底（15 cm）和高（6 cm）。",
        "步驟 2：面積 ＝ 15 × 6 ＝ 90（cm²）。"
      ]
    },
    {
      "id": "ea_12",
      "unitCode": "5M1",
      "unitLabel": "📐 面積 (5M1)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "visual": {
        "type": "geometry_svg",
        "shape": "obtuse_triangle",
        "baseText": "底 12 m",
        "heightText": "高 5 m",
        "slantText": "斜邊 14 m"
      },
      "question": "觀察右圖鈍角三角形，底邊長 12 m，向底邊延長線所作的垂直高是 5 m，斜邊長 14 m，求三角形面積。",
      "options": ["30 m²", "60 m²", "84 m²", "35 m²"],
      "answer": "30 m²",
      "commonMistake": "60 m²",
      "mistakeFeedback": "鈍角三角形外高係 5 m，套用公式「底 × 高 ÷ 2」：12 × 5 = 60 之後一定要除以 2，得出 30 m²！",
      "hintSteps": [
        "步驟 1：取垂直高 5 m 與底 12 m。",
        "步驟 2：面積 ＝ 12 × 5 ÷ 2 ＝ 30（m²）。"
      ]
    },
    {
      "id": "ea_13",
      "unitCode": "5M1",
      "unitLabel": "📐 面積 (5M1)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "visual": {
        "type": "geometry_svg",
        "shape": "trapezoid",
        "topText": "上底 6 cm",
        "bottomText": "下底 14 cm",
        "heightText": "高 8 cm"
      },
      "question": "一個梯形的上底是 6 cm，下底是 14 cm，高是 8 cm，它的面積是多少？",
      "options": ["80 cm²", "160 cm²", "48 cm²", "112 cm²"],
      "answer": "80 cm²",
      "commonMistake": "160 cm²",
      "mistakeFeedback": "梯形公式最後要記得「÷ 2」！(6 + 14) × 8 ÷ 2 = 20 × 8 ÷ 2 = 80 cm²！",
      "hintSteps": [
        "步驟 1：上底加下底 ＝ 6 + 14 ＝ 20（cm）。",
        "步驟 2：20 × 8 ÷ 2 = 80（cm²）。"
      ]
    },
    {
      "id": "ea_14",
      "unitCode": "5M1",
      "unitLabel": "📐 面積 (5M1)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "visual": {
        "type": "geometry_svg",
        "shape": "triangle",
        "baseText": "底 ? cm",
        "heightText": "高 9 cm",
        "areaText": "面積 72 cm²"
      },
      "question": "一個三角形的面積是 72 cm²，它的高是 9 cm，底邊長多少 cm？",
      "options": ["16 cm", "8 cm", "32 cm", "63 cm"],
      "answer": "16 cm",
      "commonMistake": "8 cm",
      "mistakeFeedback": "三角形逆向求底要先把面積「× 2」還原！72 × 2 ÷ 9 = 144 ÷ 9 = 16 cm！",
      "hintSteps": [
        "步驟 1：面積先乘 2：72 × 2 = 144（cm²）。",
        "步驟 2：再除以高：144 ÷ 9 = 16（cm）。"
      ]
    },
    {
      "id": "ea_15",
      "unitCode": "5M1",
      "unitLabel": "📐 面積 (5M1)",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "visual": {
        "type": "geometry_svg",
        "shape": "rect_minus_tri",
        "rectW": 15,
        "rectH": 8,
        "triBase": 8,
        "triHeight": 5
      },
      "question": "在一個長 15 m、闊 8 m 的長方形公園中央建造一個底 8 m、高 5 m 的三角形花圃，餘下公園地面面積是多少 m²？",
      "options": ["100 m²", "80 m²", "120 m²", "140 m²"],
      "answer": "100 m²",
      "commonMistake": "80 m²",
      "mistakeFeedback": "三角形花圃面積要「÷ 2」：8 × 5 ÷ 2 = 20 m²！所以 15 × 8 - 20 = 120 - 20 = 100 m²！",
      "hintSteps": [
        "步驟 1：長方形面積 ＝ 15 × 8 ＝ 120（m²）。",
        "步驟 2：三角形花圃面積 ＝ 8 × 5 ÷ 2 ＝ 20（m²）。",
        "步驟 3：餘下面積 ＝ 120 - 20 ＝ 100（m²）。"
      ]
    }
  ]
}
,
{
  "examId": "exam_sem1_b",
  "semester": "sem1_b",
  "semesterLabel": "上學期 B 冊",
  "title": "上學期 B 冊 · 混合單元小 BOSS 總評估",
  "subtitle": "涵蓋分數乘法、代數初步及複合棒形圖（共 15 題全新綜合挑戰）",
  "boss": {
    "type": "algebra_dragon",
    "name": "上 B 冊魔法雙頭龍王",
    "maxHp": 1500,
    "taunt": "「分數乘法、代數初步同複合棒形圖三合一考驗，敢唔敢挑戰我？」",
    "enragedTaunt": "「吼！血量唔夠一半啦，睇下你最後幾題會唔會中我陷阱！」"
  },
  "units": [
    {
      "code": "5N3",
      "name": "分數乘法",
      "topicId": "p5_fraction_mul",
      "advice": "建議重溫《分數乘法》秘笈：帶分數先化假分數、先交叉約簡後相乘，應用題睇清「用去」定「餘下」！"
    },
    {
      "code": "5A1",
      "name": "代數初步",
      "topicId": "p5_algebra_intro",
      "advice": "建議重溫《代數初步》秘笈：數字放字母前面、除法寫直式分數、減法順序咪掉轉、代入求值還原乘號！"
    },
    {
      "code": "5D1",
      "name": "複合棒形圖",
      "topicId": "p5_compound_barchart",
      "advice": "建議重溫《複合棒形圖》秘笈：先睇 1 格代表幾多、半格除以 2，製圖前湊整至「少一位」！"
    }
  ],
  "questions": [
    {
      "id": "eb_01",
      "unitCode": "5N3",
      "unitLabel": "🍕 分數乘法 (5N3)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "question": "計算 5/8 × 4/15 （答案約至最簡）：",
      "options": ["1/6", "20/120", "9/23", "1/3"],
      "answer": "1/6",
      "commonMistake": "20/120",
      "mistakeFeedback": "20/120 未約至最簡！先交叉約簡：5 同 15 約成 1 同 3，4 同 8 約成 1 同 2，得出 1/6 ！",
      "hintSteps": [
        "步驟 1：分子 5 與分母 15 同除 5，變成 1 與 3；分子 4 與分母 8 同除 4，變成 1 與 2。",
        "步驟 2：相乘得出 (1 × 1)/(2 × 3) = 1/6 。"
      ]
    },
    {
      "id": "eb_02",
      "unitCode": "5N3",
      "unitLabel": "🍕 分數乘法 (5N3)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "question": "計算 15 × 2/9 （答案以最簡帶分數表示）：",
      "options": ["3 1/3", "30/9", "10/3", "2 2/3"],
      "answer": "3 1/3",
      "commonMistake": "30/9",
      "mistakeFeedback": "30/9 未約簡亦未化帶分數！15 同 9 約成 5 同 3，得出 10/3 = 3 1/3 ！",
      "hintSteps": [
        "步驟 1：15 與分母 9 同除 3，得 5 × 2/3 = 10/3 。",
        "步驟 2：將假分數 10/3 化為帶分數，得出 3 1/3 。"
      ]
    },
    {
      "id": "eb_03",
      "unitCode": "5N3",
      "unitLabel": "🍕 分數乘法 (5N3)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "question": "計算 1 2/3 × 2 1/10 ：",
      "options": ["3 1/2", "2 2/30", "7/2", "3 1/5"],
      "answer": "3 1/2",
      "commonMistake": "2 2/30",
      "mistakeFeedback": "帶分數乘法千祈唔可以整數乘整數、分數乘分數！一定要先化假分數： 5/3 × 21/10 = 7/2 = 3 1/2 ！",
      "hintSteps": [
        "步驟 1：化為假分數： 1 2/3 = 5/3 ， 2 1/10 = 21/10 。",
        "步驟 2：交叉約簡：5 同 10 約成 1 同 2，21 同 3 約成 7 同 1，得 7/2 = 3 1/2 。"
      ]
    },
    {
      "id": "eb_04",
      "unitCode": "5N3",
      "unitLabel": "🍕 分數乘法 (5N3)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "question": "一條絲帶長 2 2/5 米，包裝禮物用去了這條絲帶的 3/4，還餘下絲帶多少米？",
      "options": ["3/5 米", "1 4/5 米", "1 13/20 米", "2/5 米"],
      "answer": "3/5 米",
      "commonMistake": "1 4/5 米",
      "mistakeFeedback": "1 4/5 米係「用咗」嘅長度！題目問「還餘下」，餘下佔 1 - 3/4 = 1/4 ，所以 12/5 × 1/4 = 3/5 米！",
      "hintSteps": [
        "步驟 1：先搵餘下佔幾分之幾：1 - 3/4 = 1/4 。",
        "步驟 2：餘下長度 ＝ 2 2/5 × 1/4 = 12/5 × 1/4 = 3/5（米）。"
      ]
    },
    {
      "id": "eb_05",
      "unitCode": "5N3",
      "unitLabel": "🍕 分數乘法 (5N3)",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "question": "一塊長方形木板長 3 1/2 米，闊是長的 4/7，這塊木板的面積是多少平方米？",
      "options": ["7 平方米", "2 平方米", "5 1/2 平方米", "14 平方米"],
      "answer": "7 平方米",
      "commonMistake": "2 平方米",
      "mistakeFeedback": "2 米只係木板嘅「闊度」呀！面積係「長 × 闊」： 3 1/2 × 2 = 7/2 × 2 = 7 平方米！",
      "hintSteps": [
        "步驟 1：先計闊度 ＝ 3 1/2 × 4/7 = 7/2 × 4/7 = 2（米）。",
        "步驟 2：再計面積 ＝ 3 1/2 × 2 = 7/2 × 2 = 7（平方米）。"
      ]
    },
    {
      "id": "eb_06",
      "unitCode": "5A1",
      "unitLabel": "🔤 代數初步 (5A1)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "question": "化簡代數式 y ÷ 6 ：",
      "options": ["y/6", "6/y", "6y", "y - 6"],
      "answer": "y/6",
      "commonMistake": "6/y",
      "mistakeFeedback": "被除數 y 要放在分子上面，除數 6 放在分母下面，所以係 y/6 ！",
      "hintSteps": [
        "步驟 1：除法轉為直式分數線。",
        "步驟 2：y 在分子、6 在分母，寫成 y/6 。"
      ]
    },
    {
      "id": "eb_07",
      "unitCode": "5A1",
      "unitLabel": "🔤 代數初步 (5A1)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "question": "哥哥有貼紙 h 張，妹妹比哥哥少 9 張，妹妹有貼紙多少張？",
      "options": ["h - 9", "9 - h", "h + 9", "9h"],
      "answer": "h - 9",
      "commonMistake": "9 - h",
      "mistakeFeedback": "妹妹比哥哥少，即係用哥哥數量減 9，順序千祈唔好掉轉成 9 - h ！",
      "hintSteps": [
        "步驟 1：哥哥有 h 張，妹妹少 9 張。",
        "步驟 2：用哥哥的 h 減去 9，得出 h - 9。"
      ]
    },
    {
      "id": "eb_08",
      "unitCode": "5A1",
      "unitLabel": "🔤 代數初步 (5A1)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "question": "當 c = 5 時，代數式 4c - 7 的值是多少？",
      "options": ["13", "38", "2", "27"],
      "answer": "13",
      "commonMistake": "38",
      "mistakeFeedback": "4c 代表 4 × c，唔係把 4 同 5 拼成 45！先計 4 × 5 = 20，再減 7 等於 13！",
      "hintSteps": [
        "步驟 1：還原乘號：4c - 7 = 4 × c - 7。",
        "步驟 2：代入 c = 5：4 × 5 - 7 = 20 - 7 = 13。"
      ]
    },
    {
      "id": "eb_09",
      "unitCode": "5A1",
      "unitLabel": "🔤 代數初步 (5A1)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "question": "每枝鉛筆售 d 元，小華買 6 枝鉛筆並付出一張 50 元紙幣，應找回多少元？",
      "options": ["50 - 6d", "6d - 50", "50 - d", "50 + 6d"],
      "answer": "50 - 6d",
      "commonMistake": "6d - 50",
      "mistakeFeedback": "先計 6 枝筆共需 6d 元，再用付出嘅 50 元減去總價，所以係 50 - 6d ！",
      "hintSteps": [
        "步驟 1：6 枝鉛筆共需 6 × d = 6d（元）。",
        "步驟 2：用 50 元減去應付金額，找回 50 - 6d 元。"
      ]
    },
    {
      "id": "eb_10",
      "unitCode": "5A1",
      "unitLabel": "🔤 代數初步 (5A1)",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "question": "一盒彈珠原有 a 粒，爸爸再放進 15 粒後，把全部彈珠平均分給 4 位小朋友，每位分得多少粒？",
      "options": ["(a + 15)/4", "a + 15/4", "4/(a + 15)", "a/4 + 15"],
      "answer": "(a + 15)/4",
      "commonMistake": "a + 15/4",
      "mistakeFeedback": "要先將原本 a 粒加上放進的 15 粒，成個總數一齊除以 4，所以 a + 15 要一齊寫喺分子上面，即 (a + 15)/4 ！",
      "hintSteps": [
        "步驟 1：放進 15 粒後總共有 (a + 15) 粒。",
        "步驟 2：平均分給 4 位小朋友，把 a + 15 放分子、4 放分母，得 (a + 15)/4 。"
      ]
    },
    {
      "id": "eb_11",
      "unitCode": "5D1",
      "unitLabel": "📊 複合棒形圖 (5D1)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "visual": {
        "type": "compound_bar_chart",
        "title": "書展兩日入場人數（1 格代表 1000 人）",
        "orientation": "vertical",
        "scalePerGrid": 1000,
        "unit": "人",
        "maxGrids": 7,
        "series": [
          { "label": "星期六", "color": "#3B82F6" },
          { "label": "星期日", "color": "#F97316" }
        ],
        "categories": [
          { "name": "上午場", "values": [3.5, 5.5] }
        ]
      },
      "question": "根據「書展兩日入場人數」棒形圖（1 格代表 1000 人），星期日（橙色）佔 5.5 格，即有多少人入場？",
      "options": ["5500 人", "5050 人", "550 人", "6000 人"],
      "answer": "5500 人",
      "commonMistake": "5050 人",
      "mistakeFeedback": "1 格代表 1000 人，半格等於 1000 ÷ 2 = 500 人，所以 5.5 格係 5500 人（唔係 5050 人）！",
      "hintSteps": [
        "步驟 1：5 整格 ＝ 5000 人，半格 ＝ 500 人。",
        "步驟 2：合共 5000 + 500 = 5500（人）。"
      ]
    },
    {
      "id": "eb_12",
      "unitCode": "5D1",
      "unitLabel": "📊 複合棒形圖 (5D1)",
      "level": 1,
      "levelLabel": "Level 1（熱身）",
      "mechanic": "cannon_choice",
      "visual": {
        "type": "compound_bar_chart",
        "title": "兩份報章每日銷量（1 格代表 10000 份）",
        "orientation": "horizontal",
        "scalePerGrid": 10000,
        "unit": "份",
        "maxGrids": 6,
        "series": [
          { "label": "甲報", "color": "#10B981" },
          { "label": "乙報", "color": "#F59E0B" }
        ],
        "categories": [
          { "name": "每日銷量", "values": [4.5, 2.5] }
        ]
      },
      "question": "根據橫向複合棒形圖（1 格代表 10000 份），甲報長 4.5 格，乙報長 2.5 格，兩份報章每日銷量相差多少份？",
      "options": ["20000 份", "2000 份", "70000 份", "2 份"],
      "answer": "20000 份",
      "commonMistake": "2000 份",
      "mistakeFeedback": "兩者相差 4.5 - 2.5 = 2 格，每格代表 10000 份（睇清有 4 個零！），所以相差 20000 份！",
      "hintSteps": [
        "步驟 1：先算相差格數：4.5 - 2.5 = 2（格）。",
        "步驟 2：2 × 10000 = 20000（份）。"
      ]
    },
    {
      "id": "eb_13",
      "unitCode": "5D1",
      "unitLabel": "📊 複合棒形圖 (5D1)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "visual": {
        "type": "compound_bar_chart",
        "title": "X 店與 Y 店上月收支（1 格代表 100000 元）",
        "orientation": "vertical",
        "scalePerGrid": 100000,
        "unit": "元",
        "maxGrids": 7,
        "series": [
          { "label": "收入", "color": "#3B82F6" },
          { "label": "支出", "color": "#EF4444" }
        ],
        "categories": [
          { "name": "X 店", "values": [6, 3.5] },
          { "name": "Y 店", "values": [5, 2] }
        ]
      },
      "question": "根據複合棒形圖（1 格代表 100000 元），X 店收入 6 格、支出 3.5 格；Y 店收入 5 格、支出 2 格。哪間店賺得較多？多多少元？",
      "options": ["Y 店，多 50000 元", "X 店，多 100000 元", "Y 店，多 500000 元", "兩間一樣多"],
      "answer": "Y 店，多 50000 元",
      "commonMistake": "X 店，多 100000 元",
      "mistakeFeedback": "賺到嘅錢＝收入減支出：X 店賺 6 - 3.5 = 2.5 格（250000 元）；Y 店賺 5 - 2 = 3 格（300000 元），Y 店多 0.5 格即 50000 元！",
      "hintSteps": [
        "步驟 1：X 店利潤 ＝ 6 - 3.5 = 2.5 格（250000 元）。",
        "步驟 2：Y 店利潤 ＝ 5 - 2 = 3 格（300000 元），Y 店多出 0.5 格 ＝ 50000 元。"
      ]
    },
    {
      "id": "eb_14",
      "unitCode": "5D1",
      "unitLabel": "📊 複合棒形圖 (5D1)",
      "level": 2,
      "levelLabel": "Level 2（核心）",
      "mechanic": "cannon_choice",
      "question": "製作「1 格代表 1000 個單位」的棒形圖時，若實際數據為 5670，製圖前應先湊整至哪一個數位？湊整後是多少？",
      "options": ["百位，5700", "千位，6000", "十位，5670", "百位，5600"],
      "answer": "百位，5700",
      "commonMistake": "千位，6000",
      "mistakeFeedback": "1 格代表 1000 時，要湊整至「少一位」即百位（睇十位 7 進 1），所以 5670 → 5700！",
      "hintSteps": [
        "步驟 1：1 格代表 1000，湊整至「少一位」即百位。",
        "步驟 2：5670 十位是 7（五入），湊整至百位為 5700。"
      ]
    },
    {
      "id": "eb_15",
      "unitCode": "5D1",
      "unitLabel": "📊 複合棒形圖 (5D1)",
      "level": 3,
      "levelLabel": "Level 3（挑戰）",
      "mechanic": "cannon_choice",
      "visual": {
        "type": "compound_bar_chart",
        "title": "三間分店本月營業額（1 格代表 10000 元）",
        "orientation": "vertical",
        "scalePerGrid": 10000,
        "unit": "元",
        "maxGrids": 7,
        "series": [
          { "label": "營業額", "color": "#14B8A6" }
        ],
        "categories": [
          { "name": "東店", "values": [2.5] },
          { "name": "南店", "values": [3.5] },
          { "name": "西店", "values": [6] }
        ]
      },
      "question": "在「1 格代表 10000 元」的棒形圖中，東、南、西三店分別佔 2.5 格、3.5 格和 6 格，平均每間分店營業額是多少元？",
      "options": ["40000 元", "4 元", "120000 元", "45000 元"],
      "answer": "40000 元",
      "commonMistake": "4 元",
      "mistakeFeedback": "三店共佔 2.5 + 3.5 + 6 = 12 格，平均每店 12 ÷ 3 = 4 格，記得乘以每格 10000 元得出 40000 元！",
      "hintSteps": [
        "步驟 1：總格數 ＝ 2.5 + 3.5 + 6 = 12（格）。",
        "步驟 2：平均格數 ＝ 12 ÷ 3 = 4（格），4 × 10000 = 40000（元）。"
      ]
    }
  ]
}

];
