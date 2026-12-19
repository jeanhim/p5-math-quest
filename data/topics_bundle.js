// Auto-generated offline file:// fallback bundle from data/topic_*.json
window.P5_TOPICS_FALLBACK = [
  {
    "topicId": "p5_fraction_mul",
    "topicTitle": "分數乘法怪獸討伐戰",
    "unitName": "上學期 B 冊 · 單元四（5N3）",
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
        "options": [
          "1/2",
          "6/12",
          "5/7",
          "2/4"
        ],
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
            {
              "num": 4,
              "den": 9
            },
            {
              "num": 3,
              "den": 10
            }
          ],
          "pairs": [
            {
              "pairId": "p1",
              "newNum": 2,
              "newDen": 5
            },
            {
              "pairId": "p2",
              "newNum": 1,
              "newDen": 3
            }
          ],
          "bubbleMap": {
            "f0_num": {
              "pairId": "p1",
              "reduced": 2
            },
            "f1_den": {
              "pairId": "p1",
              "reduced": 5
            },
            "f1_num": {
              "pairId": "p2",
              "reduced": 1
            },
            "f0_den": {
              "pairId": "p2",
              "reduced": 3
            }
          }
        },
        "question": "計算 4/9 × 3/10 ：先點擊可約簡嘅分子分母氣泡揮劍斬擊，再發射答案！",
        "options": [
          "2/15",
          "12/90",
          "7/19",
          "4/15"
        ],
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
            {
              "num": 12,
              "den": 1
            },
            {
              "num": 3,
              "den": 8
            }
          ],
          "pairs": [
            {
              "pairId": "p1",
              "newNum": 3,
              "newDen": 2
            }
          ],
          "bubbleMap": {
            "f0_num": {
              "pairId": "p1",
              "reduced": 3
            },
            "f1_den": {
              "pairId": "p1",
              "reduced": 2
            }
          }
        },
        "question": "計算 12 × 3/8 ：先將 12 同 8 進行約簡斬擊，再選出最簡帶分數！",
        "options": [
          "4 1/2",
          "36/8",
          "9/2",
          "3 3/8"
        ],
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
        "options": [
          "3",
          "2 1/12",
          "2 3/4",
          "9/4"
        ],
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
        "options": [
          "1 升",
          "3/5 升",
          "1 9/40 升",
          "2/5 升"
        ],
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
        "options": [
          "4 4/5 平方米",
          "2 平方米",
          "4 2/5 平方米",
          "12/5 平方米"
        ],
        "answer": "4 4/5 平方米",
        "commonMistake": "2 平方米",
        "mistakeFeedback": "2 米只係畫紙嘅「闊度」呀！魔王要求計「面積」，記得再用「長 × 闊」（ 2 2/5 × 2 ）！",
        "hintSteps": [
          "步驟 1：先計闊度：2 2/5 × 5/6 = 12/5 × 5/6 = 2（米）。",
          "步驟 2：再計面積（長 × 闊）：2 2/5 × 2 = 12/5 × 2 = 24/5 = 4 4/5（平方米）。"
        ]
      },
      {
        "id": "fm_07",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "slash_cancel",
        "monster": {
          "type": "slime",
          "name": "雙交叉約簡史萊姆",
          "taunt": "「呢題兩組對角都可以約簡！先揮劍斬細數字再乘啦！」"
        },
        "slashConfig": {
          "fractions": [
            {
              "num": 5,
              "den": 12
            },
            {
              "num": 8,
              "den": 15
            }
          ],
          "pairs": [
            {
              "pairId": "p1",
              "newNum": 1,
              "newDen": 3
            },
            {
              "pairId": "p2",
              "newNum": 2,
              "newDen": 3
            }
          ],
          "bubbleMap": {
            "f0_num": {
              "pairId": "p1",
              "reduced": 1
            },
            "f1_den": {
              "pairId": "p1",
              "reduced": 3
            },
            "f1_num": {
              "pairId": "p2",
              "reduced": 2
            },
            "f0_den": {
              "pairId": "p2",
              "reduced": 3
            }
          }
        },
        "question": "計算 5/12 × 8/15 ：先點擊可約簡的分子分母氣泡揮劍斬擊，再發射最簡答案！",
        "options": [
          "2/9",
          "40/180",
          "13/27",
          "4/9"
        ],
        "answer": "2/9",
        "commonMistake": "40/180",
        "mistakeFeedback": "40/180 仲未約至最簡呀！記得先用交叉約簡：5 同 15 除以 5 變 1 同 3；8 同 12 除以 4 變 2 同 3，再相乘得出 2/9！",
        "hintSteps": [
          "步驟 1：分子 5 同分母 15 同時除以 5，變成 1 同 3。",
          "步驟 2：分子 8 同分母 12 同時除以 4，變成 2 同 3。",
          "步驟 3：分子 1 × 2 = 2，分母 3 × 3 = 9，答案係 2/9。"
        ]
      },
      {
        "id": "fm_08",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "三連乘石巨人",
          "taunt": "「三個分數連乘！睇你識唔識搵出隱藏嘅公因數一次過約清！」"
        },
        "question": "計算 3/4 × 8/9 × 3/5 （答案約至最簡）：",
        "options": [
          "2/5",
          "72/180",
          "14/18",
          "3/5"
        ],
        "answer": "2/5",
        "commonMistake": "72/180",
        "mistakeFeedback": "數值啱但未約至最簡！可以先約簡：兩個分子 3 相乘（3 × 3 = 9）同分母 9 抵銷變 1，8 同 4 約簡變 2 同 1，即刻得出 2/5！",
        "hintSteps": [
          "步驟 1：先約簡 8 同分母 4（同時除以 4），得出 2 同 1。",
          "步驟 2：分子兩個 3（3 × 3 = 9）剛好同分母 9 抵銷，得出 1。",
          "步驟 3：餘下 1/1 × 2/1 × 1/5 = 2/5。"
        ]
      },
      {
        "id": "fm_09",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "烘焙麵粉魔像",
          "taunt": "「6 包麵粉唔係淨係乘整數 1！分數部分 3/4 都要一齊乘 6 呀！」"
        },
        "question": "每包麵粉重 1 3/4 公斤，烘焙班買了 6 包，共重多少公斤？",
        "options": [
          "10 1/2 公斤",
          "6 3/4 公斤",
          "21/2 公斤",
          "9 1/2 公斤"
        ],
        "answer": "10 1/2 公斤",
        "commonMistake": "6 3/4 公斤",
        "mistakeFeedback": "小心漏乘分數部分！帶分數乘整數要先化為假分數：1 3/4 = 7/4 ，再計算 7/4 × 6 = 21/2 = 10 1/2 公斤！",
        "hintSteps": [
          "步驟 1：把 1 3/4 化為假分數：7/4 。",
          "步驟 2：計算 7/4 × 6，先約簡 6 同 4（除以 2）得 7/2 × 3 = 21/2 。",
          "步驟 3：把假分數 21/2 化為帶分數，得出 10 1/2 公斤。"
        ]
      },
      {
        "id": "fm_10",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "蝴蝶結終極龍王",
          "taunt": "「吼！包裝禮物用去 2/5，蝴蝶結係剪『餘下的』 1/4，睇唔清就會中伏！」"
        },
        "question": "一條絲帶長 3 1/3 米，包裝禮物用去這條絲帶的 2/5，再剪去餘下的 1/4 做蝴蝶結，做蝴蝶結用去絲帶多少米？",
        "options": [
          "1/2 米",
          "1/3 米",
          "2 米",
          "1 1/2 米"
        ],
        "answer": "1/2 米",
        "commonMistake": "1/3 米",
        "mistakeFeedback": "1/3 米係計錯咗「包裝用去嗰段嘅 1/4」呀！題目係剪去「餘下的」 1/4 ，餘下佔 1 - 2/5 = 3/5 ，所以要計 3 1/3 × 3/5 × 1/4 = 1/2 米！",
        "hintSteps": [
          "步驟 1：包裝用去 2/5 後，餘下整條絲帶的 1 - 2/5 = 3/5 。",
          "步驟 2：餘下長度為 3 1/3 × 3/5 = 10/3 × 3/5 = 2（米）。",
          "步驟 3：蝴蝶結用去餘下的 1/4 ：2 × 1/4 = 1/2（米）。"
        ]
      }
    ]
  },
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
          "tokens": [
            "3",
            "a",
            "×",
            "1"
          ],
          "targetTokens": [
            "3",
            "a"
          ],
          "joinWith": ""
        },
        "question": "化簡代數式 a × 3 ：先用下方卡牌組裝正確簡寫，再發射答案！",
        "options": [
          "3a",
          "a3",
          "3 + a",
          "a/3"
        ],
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
        "options": [
          "m",
          "1m",
          "m + 1",
          "1/m"
        ],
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
          "tokens": [
            "x",
            "÷",
            "4",
            "×"
          ],
          "targetTokens": [
            "x",
            "÷",
            "4"
          ],
          "joinWith": " ",
          "previewFraction": {
            "num": "x",
            "den": "4"
          }
        },
        "question": "化簡代數式 x ÷ 4 ：先組合運算順序，再選出正確直式分數！",
        "options": [
          "x/4",
          "4/x",
          "4x",
          "x - 4"
        ],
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
          "tokens": [
            "k",
            "+",
            "8",
            "×",
            "-"
          ],
          "targetTokens": [
            "k",
            "+",
            "8"
          ],
          "joinWith": " "
        },
        "question": "小明原有 k 枚郵票，爸爸再送給他 8 枚，小明現有郵票多少枚？",
        "options": [
          "k + 8",
          "8k",
          "k - 8",
          "k/8"
        ],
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
          "tokens": [
            "y",
            "-",
            "5",
            "+"
          ],
          "targetTokens": [
            "y",
            "-",
            "5"
          ],
          "joinWith": " "
        },
        "question": "妹妹今年 y 歲，弟弟比妹妹小 5 歲，弟弟今年多少歲？",
        "options": [
          "y - 5",
          "5 - y",
          "y + 5",
          "5y"
        ],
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
        "options": [
          "50 - p",
          "p - 50",
          "50 + p",
          "50/p"
        ],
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
        "options": [
          "14",
          "36",
          "9",
          "12"
        ],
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
        "options": [
          "4",
          "13",
          "6",
          "16"
        ],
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
          "tokens": [
            "100",
            "-",
            "4n",
            "+",
            "n"
          ],
          "targetTokens": [
            "100",
            "-",
            "4n"
          ],
          "joinWith": " "
        },
        "question": "每枝原子筆售 n 元，買 4 枝原子筆並付出一張 100 元紙幣，應找回多少元？",
        "options": [
          "100 - 4n",
          "4n - 100",
          "100 - n",
          "100 + 4n"
        ],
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
          "tokens": [
            "(m - 20)",
            "÷",
            "5",
            "m",
            "-"
          ],
          "targetTokens": [
            "(m - 20)",
            "÷",
            "5"
          ],
          "joinWith": " ",
          "previewFraction": {
            "num": "m - 20",
            "den": "5"
          }
        },
        "question": "把一包重 m 克的糖果吃去 20 克後，餘下的平均分給 5 位小朋友，每位分得糖果多少克？",
        "options": [
          "(m - 20)/5",
          "m - 20/5",
          "(m + 20)/5",
          "5/(m - 20)"
        ],
        "answer": "(m - 20)/5",
        "commonMistake": "m - 20/5",
        "mistakeFeedback": "要先減去吃掉的 20 克，整個餘數一齊除以 5，所以 m - 20 要一齊放喺分子上面，得出 (m - 20)/5 ！",
        "hintSteps": [
          "步驟 1：吃去 20 克後，餘下糖果重 (m - 20) 克。",
          "步驟 2：將整個餘數平分給 5 位小朋友，所以 m - 20 全部寫在分子上面，分母為 5，得出 (m - 20)/5 。"
        ]
      }
    ]
  },
  {
    "topicId": "p5_compound_barchart",
    "topicTitle": "複合棒形圖神探",
    "unitName": "上學期 B 冊 · 單元六（5D1）",
    "icon": "📊",
    "themeColor": "teal",
    "description": "學會闡釋縱向與橫向複合棒形圖、計算半格數值及大數據湊整製圖！",
    "cheatSheetImage": "images/cheat_sheet_03_barchart.png",
    "cheatSheetTitle": "複合棒形圖 · 小五速成秘笈",
    "cheatSheetCards": [
      {
        "badge": "口訣 1",
        "color": "sky",
        "title": "先睇圖例同刻度！（1 格代表幾多？）",
        "body": "睇圖第一步一定要睇清楚圖例顏色同坐標軸刻度（例如 1 格代表 1000、10000 或 100000），千祈唔好淨係數格數就當答案！",
        "example": "6 格 × 每格 1000 人次 ＝ 6000 人次"
      },
      {
        "badge": "口訣 2",
        "color": "amber",
        "title": "半格數值要除二！（0.5 格 ＝ 一格嘅一半）",
        "body": "當棒條去到兩條格線正中間，即係「半格」！將一格代表嘅數值除以 2，再加埋整格嘅數值！",
        "example": "1 格 = 1000 → 半格 = 500，5.5 格 = 5500"
      },
      {
        "badge": "口訣 3",
        "color": "pink",
        "title": "製圖湊整睇「少一位」！（四捨五入法）",
        "body": "製圖前要將大數據湊整：1 格代表 1000 要湊整至百位；1 格代表 10000 要湊整至千位；1 格代表 100000 要湊整至萬位！",
        "example": "3460（1 格 1000）→ 湊整至百位 = 3500（3.5 格）"
      }
    ],
    "locked": false,
    "questions": [
      {
        "id": "bc_01",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "刻度迷糊史萊姆",
          "taunt": "「點擊棒條可以畫虛線對齊刻度！但記住要乘返每格代表嘅人數呀！」"
        },
        "visual": {
          "type": "compound_bar_chart",
          "title": "嘉年華會首兩星期機動遊戲載客人次",
          "orientation": "vertical",
          "scalePerGrid": 1000,
          "unit": "人次",
          "maxGrids": 7,
          "series": [
            {
              "label": "第一星期",
              "color": "#3B82F6"
            },
            {
              "label": "第二星期",
              "color": "#F97316"
            }
          ],
          "categories": [
            {
              "name": "海盜船",
              "values": [
                4.5,
                6
              ]
            },
            {
              "name": "過山車",
              "values": [
                5.5,
                5
              ]
            }
          ]
        },
        "question": "根據「嘉年華會首兩星期機動遊戲載客人次」縱向複合棒形圖（1 格代表 1000 人次），海盜船第二星期（橙色）載客多少人次？",
        "options": [
          "6000 人次",
          "6 人次",
          "4500 人次",
          "600 人次"
        ],
        "answer": "6000 人次",
        "commonMistake": "6 人次",
        "mistakeFeedback": "要睇清楚左邊縱軸刻度，1 格代表 1000 人次，所以 6 格係 6000 人次！",
        "hintSteps": [
          "步驟 1：先從圖例確認「第二星期」係橙色棒條，點擊海盜船橙色棒對齊刻度有 6 格。",
          "步驟 2：每格代表 1000 人次，所以 6 × 1000 = 6000（人次）。"
        ]
      },
      {
        "id": "bc_02",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "半格陷阱史萊姆",
          "taunt": "「5 格半到底係 5500 定 5050 呢？唔好數錯半格呀！」"
        },
        "visual": {
          "type": "compound_bar_chart",
          "title": "嘉年華會首兩星期機動遊戲載客人次",
          "orientation": "vertical",
          "scalePerGrid": 1000,
          "unit": "人次",
          "maxGrids": 7,
          "series": [
            {
              "label": "第一星期",
              "color": "#3B82F6"
            },
            {
              "label": "第二星期",
              "color": "#F97316"
            }
          ],
          "categories": [
            {
              "name": "海盜船",
              "values": [
                4.5,
                6
              ]
            },
            {
              "name": "過山車",
              "values": [
                5.5,
                5
              ]
            }
          ]
        },
        "question": "承上題（1 格代表 1000 人次），過山車第一星期（藍色）佔 5.5 格，即有多少人次？",
        "options": [
          "5500 人次",
          "5050 人次",
          "5000 人次",
          "550 人次"
        ],
        "answer": "5500 人次",
        "commonMistake": "5050 人次",
        "mistakeFeedback": "1 格係 1000，半格就係 1000 ÷ 2 = 500，所以 5 格半即係 5000 + 500 = 5500 人次！",
        "hintSteps": [
          "步驟 1：5 整格 ＝ 5 × 1000 ＝ 5000 人次。",
          "步驟 2：半格（0.5 格）＝ 1000 ÷ 2 ＝ 500 人次，合共 5500 人次。"
        ]
      },
      {
        "id": "bc_03",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "橫向廢物史萊姆",
          "taunt": "「橫向棒形圖每格代表 10000 公噸！計清楚相差幾多格！」"
        },
        "visual": {
          "type": "compound_bar_chart",
          "title": "都市固體廢物每日棄置量",
          "orientation": "horizontal",
          "scalePerGrid": 10000,
          "unit": "公噸",
          "maxGrids": 5,
          "series": [
            {
              "label": "廚餘",
              "color": "#10B981"
            },
            {
              "label": "廢紙",
              "color": "#FACC15"
            }
          ],
          "categories": [
            {
              "name": "本年度",
              "values": [
                3.5,
                2
              ]
            }
          ]
        },
        "question": "根據「都市固體廢物」橫向複合棒形圖（1 格代表 10000 公噸），廚餘（綠色棒）長 3.5 格，廢紙（黃色棒）長 2 格，廚餘和廢紙相差多少公噸？",
        "options": [
          "15000 公噸",
          "1500 公噸",
          "55000 公噸",
          "10500 公噸"
        ],
        "answer": "15000 公噸",
        "commonMistake": "1500 公噸",
        "mistakeFeedback": "兩者相差 3.5 - 2 = 1.5 格，每格代表 10000 公噸（唔係 1000 呀），所以係 15000 公噸！",
        "hintSteps": [
          "步驟 1：先計兩條棒相差幾多格：3.5 - 2 = 1.5（格）。",
          "步驟 2：1 格代表 10000 公噸，0.5 格代表 5000 公噸，所以 1.5 格即 15000 公噸。"
        ]
      },
      {
        "id": "bc_04",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "收支對決石巨人",
          "taunt": "「唔好只係比較邊間收入高！『賺到嘅錢』係收入減支出呀！」"
        },
        "visual": {
          "type": "compound_bar_chart",
          "title": "涼茶分店上月收入與支出",
          "orientation": "vertical",
          "scalePerGrid": 100000,
          "unit": "元",
          "maxGrids": 6,
          "series": [
            {
              "label": "收入",
              "color": "#3B82F6"
            },
            {
              "label": "支出",
              "color": "#EF4444"
            }
          ],
          "categories": [
            {
              "name": "旺角店",
              "values": [
                4,
                2.5
              ]
            },
            {
              "name": "銅鑼灣店",
              "values": [
                5,
                3
              ]
            }
          ]
        },
        "question": "根據「涼茶分店上月收入與支出」複合棒形圖（1 格代表 100000 元），旺角店收入 4 格、支出 2.5 格；銅鑼灣店收入 5 格、支出 3 格。哪間分店上月賺得較多？多多少元？",
        "options": [
          "銅鑼灣店，多 50000 元",
          "銅鑼灣店，多 100000 元",
          "旺角店，多 50000 元",
          "兩間一樣多"
        ],
        "answer": "銅鑼灣店，多 50000 元",
        "commonMistake": "銅鑼灣店，多 100000 元",
        "mistakeFeedback": "賺到的錢＝收入減支出：旺角店賺 1.5 格（150000 元），銅鑼灣店賺 2 格（200000 元），兩者相差 0.5 格即 50000 元！",
        "hintSteps": [
          "步驟 1：旺角店利潤 ＝ 4 - 2.5 = 1.5 格（150000 元）。",
          "步驟 2：銅鑼灣店利潤 ＝ 5 - 3 = 2 格（200000 元）。",
          "步驟 3：銅鑼灣店較多，多 2 - 1.5 = 0.5 格 ＝ 50000 元。"
        ]
      },
      {
        "id": "bc_05",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "湊整數位石巨人",
          "taunt": "「1 格代表 1000 時，製圖前要湊整至邊一個數位先畫到半格？」"
        },
        "visual": {
          "type": "compound_bar_chart",
          "title": "製圖示範：1 格代表 1000 次（半格 = 500 次）",
          "orientation": "vertical",
          "scalePerGrid": 1000,
          "unit": "次",
          "maxGrids": 5,
          "series": [
            {
              "label": "做家務次數（湊整後）",
              "color": "#8B5CF6"
            }
          ],
          "categories": [
            {
              "name": "小五甲班",
              "values": [
                3.5
              ]
            }
          ]
        },
        "question": "老師想製作「一格代表 1000 個單位」的複合棒形圖，統計學生做家務次數。若實際數據是 3460 次，製圖前應先用四捨五入法湊整至哪一個數位？湊整後的數據是多少？",
        "options": [
          "百位，3500",
          "千位，3000",
          "十位，3460",
          "百位，3400"
        ],
        "answer": "百位，3500",
        "commonMistake": "千位，3000",
        "mistakeFeedback": "1 格代表 1000 時，半格係 500，所以要湊整至「少一位」即百位（3460 → 3500），先可以準確畫出半格！",
        "hintSteps": [
          "步驟 1：製圖湊整口訣：一格代表 1000，要湊整至「少一位」即百位。",
          "步驟 2：3460 湊整至百位，睇十位數字 6（五入），得出 3500。"
        ]
      },
      {
        "id": "bc_06",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "訪港旅客石像",
          "taunt": "「47380 湊整至千位係 47000！喺 1 格 10000 嘅圖入面要畫幾多格？」"
        },
        "visual": {
          "type": "compound_bar_chart",
          "title": "訪港旅客人數（1 格代表 10000 人）",
          "orientation": "vertical",
          "scalePerGrid": 10000,
          "unit": "人",
          "maxGrids": 6,
          "series": [
            {
              "label": "某月旅客",
              "color": "#06B6D4"
            }
          ],
          "categories": [
            {
              "name": "該月",
              "values": [
                4.5
              ]
            }
          ]
        },
        "question": "製作「一格代表 10000 個單位」的訪港旅客複合棒形圖時，某月旅客人數為 47380 人，湊整至千位後應在圖表上畫多少格？",
        "options": [
          "4.5 格（4 格半）",
          "5 格",
          "4 格",
          "4.7 格"
        ],
        "answer": "4.5 格（4 格半）",
        "commonMistake": "5 格",
        "mistakeFeedback": "47380 湊整至千位係 47000；由於 1 格代表 10000，47000 最接近 45000（4.5 格），唔係 50000（5 格）呀！",
        "hintSteps": [
          "步驟 1：47380 用四捨五入法湊整至千位 ＝ 47000。",
          "步驟 2：1 格代表 10000，半格係 5000。47000 距離 45000 只差 2000（距離 50000 差 3000），所以畫 4.5 格（4 格半）。"
        ]
      },
      {
        "id": "bc_07",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "十萬大數魔像",
          "taunt": "「684200 要湊整至『萬位』！睇實千位數字係 4 定 5！」"
        },
        "visual": {
          "type": "compound_bar_chart",
          "title": "選民登記人數（1 格代表 100000 名）",
          "orientation": "vertical",
          "scalePerGrid": 100000,
          "unit": "名",
          "maxGrids": 8,
          "series": [
            {
              "label": "選民人數",
              "color": "#EC4899"
            }
          ],
          "categories": [
            {
              "name": "新界東",
              "values": [
                7
              ]
            }
          ]
        },
        "question": "製作「一格代表 100000 個單位」的選民登記複合棒形圖，新界東選區有 684200 名選民，製圖前應湊整至萬位，湊整後是多少？",
        "options": [
          "680000",
          "700000",
          "690000",
          "684000"
        ],
        "answer": "680000",
        "commonMistake": "700000",
        "mistakeFeedback": "1 格代表 100000（十萬），製圖前要湊整至「萬位」，千位數字係 4 要捨去，所以係 680000（畫圖時再對齊最接近嘅 700000 即 7 格）！",
        "hintSteps": [
          "步驟 1：找出 684200 的萬位數字（8），再睇右邊相鄰的千位數字（4）。",
          "步驟 2：千位是 4（四捨），捨去後面數字得出 680000。"
        ]
      },
      {
        "id": "bc_08",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "bar_builder",
        "monster": {
          "type": "dragon",
          "name": "棒條建造工匠龍",
          "taunt": "「先湊整 26490 至千位，再親手用『+ 0.5 格』拉出正確棒條！」"
        },
        "barBuilderConfig": {
          "title": "某旅遊公司上半年外出旅遊人數",
          "category": "上半年外出旅遊",
          "scalePerGrid": 10000,
          "unit": "人",
          "maxGrids": 5,
          "targetGrids": 2.5,
          "rawValue": 26490,
          "step": 0.5
        },
        "question": "某旅遊公司上半年外出旅遊人數為 26490 人，請先湊整至千位，再在「1 格代表 10000 人」的棒形圖中將棒條拉至正確格數！",
        "options": [
          "2.5 格",
          "3 格",
          "2 格",
          "3.5 格"
        ],
        "answer": "2.5 格",
        "commonMistake": "3 格",
        "mistakeFeedback": "26490 湊整至千位係 26000，26000 最接近 25000（距離 1000），所以應拉至 2.5 格（唔係 3 格呀）！",
        "hintSteps": [
          "步驟 1：26490 湊整至千位 ＝ 26000。",
          "步驟 2：每格 10000 人，2.5 格 ＝ 25000 人，最接近 26000，所以拉到 2.5 格。"
        ]
      },
      {
        "id": "bc_09",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "平均數噴火龍",
          "taunt": "「三間分店合共幾多格？計完平均格數記得乘返每格 10000 元呀！」"
        },
        "visual": {
          "type": "compound_bar_chart",
          "title": "甲、乙、丙三間分店本月營業額（1 格代表 10000 元）",
          "orientation": "vertical",
          "scalePerGrid": 10000,
          "unit": "元",
          "maxGrids": 6,
          "series": [
            {
              "label": "本月營業額",
              "color": "#14B8A6"
            }
          ],
          "categories": [
            {
              "name": "甲店",
              "values": [
                3
              ]
            },
            {
              "name": "乙店",
              "values": [
                4.5
              ]
            },
            {
              "name": "丙店",
              "values": [
                4.5
              ]
            }
          ]
        },
        "question": "在「1 格代表 10000 個單位」的複合棒形圖中，甲、乙、丙三間分店本月營業額分別佔 3 格、4.5 格和 4.5 格，這三間分店平均每間營業額是多少元？",
        "options": [
          "40000 元",
          "4 元",
          "120000 元",
          "45000 元"
        ],
        "answer": "40000 元",
        "commonMistake": "4 元",
        "mistakeFeedback": "三店合共 3 + 4.5 + 4.5 = 12 格，平均每店 12 ÷ 3 = 4 格，記得乘以每格 10000 元即 40000 元！",
        "hintSteps": [
          "步驟 1：三店總格數 ＝ 3 + 4.5 + 4.5 = 12（格）。",
          "步驟 2：平均每間分店佔格數 ＝ 12 ÷ 3 = 4（格）。",
          "步驟 3：4 格 × 10000 元 ＝ 40000 元。"
        ]
      },
      {
        "id": "bc_10",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "圖表錯誤魔王龍",
          "taunt": "「小明將 2480 本畫成 2 格！神探快啲搵出佢錯喺邊！」"
        },
        "visual": {
          "type": "compound_bar_chart",
          "title": "小明繪畫嘅圖書館借閱量（1 格代表 1000 本）",
          "orientation": "vertical",
          "scalePerGrid": 1000,
          "unit": "本",
          "maxGrids": 4,
          "series": [
            {
              "label": "小明錯誤畫法（2 格）",
              "color": "#F43F5E"
            },
            {
              "label": "正確畫法（2.5 格）",
              "color": "#10B981"
            }
          ],
          "categories": [
            {
              "name": "實際 2480 本",
              "values": [
                2,
                2.5
              ]
            }
          ]
        },
        "question": "小明製作「1 格代表 1000 本」的圖書館借閱量複合棒形圖，他將實際借閱量 2480 本畫成了 2 格。請問小明犯了什麼錯誤？",
        "options": [
          "他錯誤湊整至千位（2000），應該湊整至百位（2500）並畫 2.5 格",
          "他應該畫 3 格",
          "他應該湊整至十位並畫 2.4 格",
          "他沒有錯誤，2 格是正確的"
        ],
        "answer": "他錯誤湊整至千位（2000），應該湊整至百位（2500）並畫 2.5 格",
        "commonMistake": "他應該畫 3 格",
        "mistakeFeedback": "1 格代表 1000 時，數據必須湊整至百位（2480 → 2500），畫成 2.5 格才準確（唔係 3 格呀）！",
        "hintSteps": [
          "步驟 1：1 格代表 1000 本，製圖前應將 2480 湊整至百位，得出 2500。",
          "步驟 2：2500 本對應 2.5 格，小明畫成 2 格是因為錯用千位湊整（2000）。"
        ]
      }
    ]
  },
  {
    "topicId": "p5_multi_digit",
    "topicTitle": "多位數星際雷達",
    "unitName": "上學期 A 冊 · 單元一（5N1）",
    "icon": "🔢",
    "themeColor": "indigo",
    "description": "啟動數位分級雷達與四捨五入觀察鏡，破解億級大數讀寫、比較同數量估計！",
    "cheatSheetImage": "images/cheat_sheet_04_multidigit.png",
    "cheatSheetTitle": "多位數 · 小五速成秘笈",
    "cheatSheetCards": [
      {
        "badge": "口訣 1",
        "color": "sky",
        "title": "四個一位畫分級線（億 ｜ 萬 ｜ 個）！",
        "body": "由最右邊個位開始，每 4 個數位畫一條紅色分級虛線，分成「個級」、「萬級」同「億級」，讀數寫數一目了然！",
        "example": "3 ｜ 0580 ｜ 4200 → 三億零五百八十萬四千二百"
      },
      {
        "badge": "口訣 2",
        "color": "amber",
        "title": "四捨五入睇右邊第一位！（0–4 捨去，5–9 進 1）",
        "body": "湊整至邊個位，就只睇佢右邊相鄰嗰一位數字（例如湊整至萬位就睇千位），千祈唔好連環進位！",
        "example": "4 365 290（至萬位，睇千位 5 進 1）→ 4 370 000"
      },
      {
        "badge": "口訣 3",
        "color": "pink",
        "title": "大數量分格估計法",
        "body": "當物品平均分佈喺相等方格時，只需數出其中一格嘅數量，再乘以總格數，就可以快速估計總數量！",
        "example": "總數量 ≈ 每格數量 × 總格數"
      }
    ],
    "locked": false,
    "questions": [
      {
        "id": "md_01",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "數位迷宮史萊姆",
          "taunt": "「開著『🔢 數位分級雷達』數清楚 6 喺邊一個數位啦！」"
        },
        "radarConfig": {
          "items": [
            {
              "label": "目標大數",
              "digits": "48625910"
            }
          ],
          "focusPos": 5,
          "focusNote": "由右邊個位數起第 6 位是「十萬位」（數字 6）"
        },
        "question": "在多位數 48 625 910 中，數字「6」在什麼位？它表示的數值是多少？",
        "options": [
          "十萬位，600000",
          "百萬位，6000000",
          "萬位，60000",
          "千萬位，60000000"
        ],
        "answer": "十萬位，600000",
        "commonMistake": "百萬位，6000000",
        "mistakeFeedback": "從右邊個位數起：個、十、百、千、萬、十萬，所以 6 在十萬位，表示 600000！",
        "hintSteps": [
          "步驟 1：點擊「🔢 數位分級雷達」由右邊數起：4862｜5910，萬級由右至左係萬、十萬、百萬、千萬。",
          "步驟 2：數字 6 位於十萬位，代表 6 個十萬，即 600000。"
        ]
      },
      {
        "id": "md_02",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "吞零怪史萊姆",
          "taunt": "「305 804 200 入面有咁多個 0，邊啲要讀、邊啲唔使讀？」"
        },
        "radarConfig": {
          "items": [
            {
              "label": "分級讀數",
              "digits": "305804200"
            }
          ]
        },
        "question": "讀出多位數 305 804 200，以下哪個寫法正確？",
        "options": [
          "三億零五百八十萬四千二百",
          "三億五百八十萬四千二百",
          "三億零五百八十萬零四千二百",
          "三十億五百八十萬四千二百"
        ],
        "answer": "三億零五百八十萬四千二百",
        "commonMistake": "三億五百八十萬四千二百",
        "mistakeFeedback": "億位同萬級之間有「0」（千萬位是 0），必須讀出「零」字；而每級末尾的 0 則不用讀出來，所以係「三億零五百八十萬四千二百」！",
        "hintSteps": [
          "步驟 1：先用雷達分級：3（億級）｜0580（萬級）｜4200（個級）。",
          "步驟 2：億級讀「三億」，萬級開頭有 0 讀「零五百八十萬」，個級末尾兩個 0 唔讀，即「四千二百」。"
        ]
      },
      {
        "id": "md_03",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "漏寫零幽靈",
          "taunt": "「萬級同個級每級都要夠 4 個位，唔夠位記得補 0 呀！」"
        },
        "radarConfig": {
          "items": [
            {
              "label": "八位數空位表",
              "digits": "????????"
            }
          ]
        },
        "question": "寫出「七千零四萬零九十」的阿拉伯數字寫法：",
        "options": [
          "70040090",
          "7040090",
          "7004090",
          "70040009"
        ],
        "answer": "70040090",
        "commonMistake": "7040090",
        "mistakeFeedback": "先分級：萬級係「7004」（七千零四萬），個級係「0090」（零九十，四個數位要補齊兩個 0），合起來是 70040090！",
        "hintSteps": [
          "步驟 1：拆開「萬」字前後兩級：萬級是「七千零四」＝ 7004。",
          "步驟 2：個級是「零九十」，千位同百位都要補 0 ＝ 0090，合起來是 70040090。"
        ]
      },
      {
        "id": "md_04",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "奇偶守衛史萊姆",
          "taunt": "「要同時符合『偶數（雙數）』同埋『大過 5 000 000』兩個條件！」"
        },
        "radarConfig": {
          "items": [
            {
              "label": "標準線",
              "digits": "5000000"
            }
          ],
          "focusPos": 0,
          "focusNote": "判斷奇偶數只需看最右邊「個位」是否 0、2、4、6、8"
        },
        "question": "在以下四個多位數中，哪一個是「偶數」（雙數），而且比 5 000 000 大？",
        "options": [
          "5000124",
          "5000123",
          "4999998",
          "5000001"
        ],
        "answer": "5000124",
        "commonMistake": "5000123",
        "mistakeFeedback": "判斷奇數或偶數只看最右邊的個位數字，5000123 個位係 3（奇數）；4 是雙數且 5000124 > 5000000，所以 5000124 先係正確答案！",
        "hintSteps": [
          "步驟 1：先篩選偶數（個位是 0, 2, 4, 6, 8）：只有 4999998 和 5000124。",
          "步驟 2：再選出比 5 000 000 大的數，得出 5000124。"
        ]
      },
      {
        "id": "md_05",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "比大小石巨人",
          "taunt": "「C 開頭係 69 喎，係咪 C 最大呢？小心數清楚幾多位數先！」"
        },
        "radarConfig": {
          "items": [
            {
              "label": "A",
              "digits": "60890000"
            },
            {
              "label": "B",
              "digits": "60980000"
            },
            {
              "label": "C",
              "digits": "6980000"
            }
          ]
        },
        "question": "把以下三個數由大至小排列：A = 60 890 000、B = 60 980 000、C = 6 980 000。",
        "options": [
          "B > A > C",
          "C > B > A",
          "A > B > C",
          "B > C > A"
        ],
        "answer": "B > A > C",
        "commonMistake": "C > B > A",
        "mistakeFeedback": "比較大小第一步先數「位數」！C 只有 7 位數（六百九十八萬），A 和 B 都有 8 位數（六千多萬），所以 C 最小！",
        "hintSteps": [
          "步驟 1：先數數位：A（8 位）、B（8 位）、C（7 位），所以 C 最小。",
          "步驟 2：比較 A 與 B：千萬位與百萬位皆為 60，十萬位 B 是 9 > A 的 8，故 B > A > C。"
        ]
      },
      {
        "id": "md_06",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "數字卡排列魔像",
          "taunt": "「要排最大嘅『奇數（單數）』，個位應該留邊張奇數卡最著數？」"
        },
        "question": "用數字卡 0、2、5、7、8、9 排出一個最大的六位「奇數」（單數），這個數是多少？",
        "options": [
          "987205",
          "987520",
          "987502",
          "985720"
        ],
        "answer": "987205",
        "commonMistake": "987520",
        "mistakeFeedback": "987520 個位係 0，係偶數嚟㗎！要排「最大奇數」，必須先留最細嘅奇數卡「5」放個位，其餘大數排前面，即 987205！",
        "hintSteps": [
          "步驟 1：奇數卡有 5、7、9。為了把大數字留在高位，揀最細的奇數「5」放在個位。",
          "步驟 2：將剩餘的 9、8、7、2、0 由大至小排在前面，得出 987205。"
        ]
      },
      {
        "id": "md_07",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "四捨五入石像",
          "taunt": "「啟動『🎯 四捨五入觀察位高亮』睇實萬位右邊嗰粒數！」"
        },
        "radarConfig": {
          "items": [
            {
              "label": "待湊整大數",
              "digits": "4365290"
            }
          ],
          "roundTargetPos": 4,
          "observePos": 3,
          "roundNote": "目標：萬位（6）｜ 觀察右邊千位（5）→ 5 要向萬位進 1！"
        },
        "question": "把 4 365 290 用四捨五入法取近似值至最接近的「萬位」：",
        "options": [
          "4 370 000",
          "4 360 000",
          "4 400 000",
          "4 365 000"
        ],
        "answer": "4 370 000",
        "commonMistake": "4 360 000",
        "mistakeFeedback": "湊整至萬位，要睇右邊的「千位」數字（5）；5 要進 1，萬位由 6 變成 7，後面全部變 0，所以係 4 370 000！",
        "hintSteps": [
          "步驟 1：找出萬位數字（6），觀察右邊千位數字（5）。",
          "步驟 2：千位是 5（五入），萬位 6 + 1 = 7，右邊各數位改為 0，得出 4 370 000。"
        ]
      },
      {
        "id": "md_08",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "連續進位火龍",
          "taunt": "「十萬位本身已經係 9，再進 1 會發生咩連鎖反應？」"
        },
        "radarConfig": {
          "items": [
            {
              "label": "連續進位考驗",
              "digits": "29964100"
            }
          ],
          "roundTargetPos": 5,
          "observePos": 4,
          "roundNote": "目標：十萬位（9）｜ 觀察右邊萬位（6）→ 進 1 引發 299 → 300！"
        },
        "question": "把 29 964 100 用四捨五入法取近似值至最接近的「十萬位」：",
        "options": [
          "30 000 000",
          "29 000 000",
          "29 900 000",
          "29 960 000"
        ],
        "answer": "30 000 000",
        "commonMistake": "29 000 000",
        "mistakeFeedback": "湊整至十萬位要睇萬位（6），進 1 後十萬位 9 + 1 = 10 要再向百萬位進位，百萬位 9 + 1 = 10 再向千萬位進位，最後變成 30 000 000！",
        "hintSteps": [
          "步驟 1：十萬位是 9，右邊萬位是 6（五入），需向十萬位進 1。",
          "步驟 2：299 個十萬加 1 個十萬 ＝ 300 個十萬，即 30 000 000。"
        ]
      },
      {
        "id": "md_09",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "億級預算雙頭龍",
          "taunt": "「849 500 000 後面有個 9 同 5 喎！會唔會連環進位變 9 億？」"
        },
        "radarConfig": {
          "items": [
            {
              "label": "年度總開支",
              "digits": "849500000"
            }
          ],
          "roundTargetPos": 8,
          "observePos": 7,
          "roundNote": "目標：億位（8）｜ 只看右邊第一位千萬位（4）→ 4 直接捨去！"
        },
        "question": "某城市年度總開支為 849 500 000 元，取近似值至最接近的「億位」是多少元？",
        "options": [
          "800 000 000 元",
          "900 000 000 元",
          "850 000 000 元",
          "840 000 000 元"
        ],
        "answer": "800 000 000 元",
        "commonMistake": "900 000 000 元",
        "mistakeFeedback": "湊整至億位只需看右邊第一位即「千萬位」（4），千萬位是 4 要直接捨去，千祈唔好連環四捨五入呀！答案係 800 000 000 元！",
        "hintSteps": [
          "步驟 1：找出億位數字（8），只觀察右邊相鄰的千萬位數字（4）。",
          "步驟 2：千萬位是 4（小於 5，四捨），後面全部變 0，得出 800 000 000 元。"
        ]
      },
      {
        "id": "md_10",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "星際估計魔王龍",
          "taunt": "「12 個相等方格，一格有 85 粒通心粉，快估計整盤總數！」"
        },
        "question": "老師把一盤通心粉平均鋪平在一個分成 12 個相等方格的托盤上，其中一格點算出有 85 粒通心粉，估計整盤通心粉大約有多少粒？",
        "options": [
          "1020 粒（或約 1000 粒）",
          "97 粒",
          "850 粒",
          "170 粒"
        ],
        "answer": "1020 粒（或約 1000 粒）",
        "commonMistake": "97 粒",
        "mistakeFeedback": "用「每格數量 × 總格數」估計：85 × 12 = 1020 粒，唔係用加法（85 + 12 = 97）呀！",
        "hintSteps": [
          "步驟 1：分格估計公式：總數量 ≈ 其中一格數量 × 總格數。",
          "步驟 2：計算 85 × 12 = 1020（粒）。"
        ]
      }
    ]
  },
  {
    "topicId": "p5_fraction_add_sub",
    "topicTitle": "分數加減通分塔",
    "unitName": "上學期 A 冊 · 單元二（5N2）",
    "icon": "🍕",
    "themeColor": "rose",
    "description": "破解異分母通分配對鎖、向整數借 1 切餅法同由左至右加減混合運算！",
    "cheatSheetImage": "images/cheat_sheet_05_fraction_addsub.png",
    "cheatSheetTitle": "分數加減 · 小五速成秘笈",
    "cheatSheetCards": [
      {
        "badge": "口訣 1",
        "color": "sky",
        "title": "先通分母再加減！（找最小公倍數）",
        "body": "分母唔同千祈唔可以分子加分子、分母加分母！先搵分母嘅最小公倍數通分母，分子分母同乘相同倍數！",
        "example": "1/2 + 1/3 = 3/6 + 2/6 = 5/6"
      },
      {
        "badge": "口訣 2",
        "color": "amber",
        "title": "唔夠減要向整數「借 1」切餅！",
        "body": "整數或帶分數減法中，當分數部分唔夠減，就從整數借 1 切成「分母分之分母」（例如 1 = 12/12）加落分子再減！",
        "example": "3 1/4 - 1 3/4 = 2 5/4 - 1 3/4 = 1 2/4 = 1 1/2"
      },
      {
        "badge": "口訣 3",
        "color": "pink",
        "title": "加減混合「由左至右」計，最後約至最簡！",
        "body": "加減混合必須由左至右順序計算，切勿先將後面兩個數相加！計完假分數記得化帶分數並約至最簡！",
        "example": "5 1/3 - 2 1/2 + 1 1/6 → 先減後加 ＝ 4"
      }
    ],
    "locked": false,
    "questions": [
      {
        "id": "fas_01",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "半個薄餅史萊姆",
          "taunt": "「唔使通分母！只要睇下分子有無超過分母嘅一半就知邊個大過 1/2 ！」"
        },
        "question": "不用通分，快速判斷以下哪個分數比 1/2 大？",
        "options": [
          "4/7",
          "5/12",
          "3/8",
          "2/5"
        ],
        "answer": "4/7",
        "commonMistake": "5/12",
        "mistakeFeedback": "看分母的一半：12 的一半是 6，5/12 比 1/2 小；而 7 的一半是 3.5，分子 4 > 3.5，所以 4/7 比 1/2 大！",
        "hintSteps": [
          "步驟 1：將每個分數的分母除以 2，找出「一半」是多少（8→4、12→6、7→3.5、5→2.5）。",
          "步驟 2：只有 4/7 的分子 4 大於分母一半 3.5，因此 4/7 > 1/2 。"
        ]
      },
      {
        "id": "fas_02",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "三數比大小史萊姆",
          "taunt": "「7/12 嘅分子同分母都咁大，係咪佢最大呢？開通分母配對鎖睇真啲！」"
        },
        "fractionHelper": {
          "lcmLock": {
            "prompt": "找出分母 3、4、12 的最小公倍數：",
            "choices": [
              7,
              12,
              24
            ],
            "correctLcm": 12,
            "expansionText": "通分結果： 2/3 = 8/12 ， 3/4 = 9/12 ，對比 7/12 一目了然！"
          }
        },
        "question": "把 2/3 、 3/4 和 7/12 由大至小排列：",
        "options": [
          "3/4 > 2/3 > 7/12",
          "7/12 > 3/4 > 2/3",
          "2/3 > 3/4 > 7/12",
          "3/4 > 7/12 > 2/3"
        ],
        "answer": "3/4 > 2/3 > 7/12",
        "commonMistake": "7/12 > 3/4 > 2/3",
        "mistakeFeedback": "唔可以淨係睇分子分母數字大細呀！先通分母為 12： 2/3 = 8/12 ， 3/4 = 9/12 ，所以 9/12 > 8/12 > 7/12 ，即 3/4 > 2/3 > 7/12 ！",
        "hintSteps": [
          "步驟 1：3、4、12 的最小公倍數是 12。",
          "步驟 2：通分後 3/4 = 9/12 、 2/3 = 8/12 、 7/12 = 7/12 ，由大至小是 3/4 > 2/3 > 7/12 。"
        ]
      },
      {
        "id": "fas_03",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "common_den",
        "monster": {
          "type": "slime",
          "name": "異分母加法史萊姆",
          "taunt": "「分母 4 同 6，千祈唔好加埋變 10 呀！先通分母解鎖炮台！」"
        },
        "commonDenConfig": {
          "fractions": [
            {
              "whole": 0,
              "num": 1,
              "den": 4
            },
            {
              "whole": 0,
              "num": 1,
              "den": 6
            }
          ],
          "operator": "+",
          "lcmChoices": [
            10,
            12,
            24
          ],
          "correctLcm": 12,
          "converted": [
            {
              "whole": 0,
              "num": 3,
              "den": 12,
              "factor": 3
            },
            {
              "whole": 0,
              "num": 2,
              "den": 12,
              "factor": 2
            }
          ]
        },
        "question": "計算 1/4 + 1/6 （答案約至最簡）：",
        "options": [
          "5/12",
          "2/10",
          "1/5",
          "10/24"
        ],
        "answer": "5/12",
        "commonMistake": "2/10",
        "mistakeFeedback": "千萬不可分子加分子、分母加分母！先找 4 和 6 的最小公倍數 12 通分： 3/12 + 2/12 = 5/12 ！",
        "hintSteps": [
          "步驟 1：4 和 6 的最小公倍數是 12。",
          "步驟 2：通分後 1/4 = 3/12 ， 1/6 = 2/12 ，相加得出 5/12 。"
        ]
      },
      {
        "id": "fas_04",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "三色絲帶石巨人",
          "taunt": "「分數部分加完超過 1 嘅時候，記得將假分數進位畀整數呀！」"
        },
        "fractionHelper": {
          "lcmLock": {
            "prompt": "找出分母 2、3、4 的最小公倍數：",
            "choices": [
              9,
              12,
              24
            ],
            "correctLcm": 12,
            "expansionText": "通分後： 1 6/12 + 8/12 + 1 3/12 = 2 17/12 （記得將 17/12 進位化帶分數！）"
          }
        },
        "question": "佈置生日會場地用去紅絲帶 1 1/2 米、黃絲帶 2/3 米和藍絲帶 1 1/4 米，共用去絲帶多少米？",
        "options": [
          "3 5/12 米",
          "2 17/12 米",
          "2 5/12 米",
          "2 4/9 米"
        ],
        "answer": "3 5/12 米",
        "commonMistake": "2 17/12 米",
        "mistakeFeedback": "分數部分通分後加起來是 (6 + 8 + 3)/12 = 17/12 = 1 5/12 ，記得將進位的 1 加到整數部分 2 上面，變成 3 5/12 米！",
        "hintSteps": [
          "步驟 1：2、3、4 的最小公倍數是 12，通分： 1 6/12 + 8/12 + 1 3/12 。",
          "步驟 2：合共 2 17/12 ，將 17/12 化為 1 5/12 並進位，得出 3 5/12 米。"
        ]
      },
      {
        "id": "fas_05",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "整數借位麵粉怪",
          "taunt": "「4 減 1 3/8 絕對唔係 3 3/8 ！快按『🍕 向整數借 1 切餅動畫』睇清楚！」"
        },
        "fractionHelper": {
          "borrowAnim": {
            "beforeWhole": 4,
            "beforeNum": 0,
            "den": 8,
            "afterWhole": 3,
            "afterNum": 8,
            "summary": "從 4 個完整薄餅拎 1 個切成 8/8 ，4 就變身成 3 8/8 ！"
          }
        },
        "question": "麵包店原有 4 公斤麵粉，做蛋糕用去 1 3/8 公斤，還餘下麵粉多少公斤？",
        "options": [
          "2 5/8 公斤",
          "3 3/8 公斤",
          "3 5/8 公斤",
          "2 3/8 公斤"
        ],
        "answer": "2 5/8 公斤",
        "commonMistake": "3 3/8 公斤",
        "mistakeFeedback": "整數 4 減帶分數時，要先從 4 借出 1 化成分數，即 3 8/8 - 1 3/8 = 2 5/8 公斤，不能直接寫 3 3/8 ！",
        "hintSteps": [
          "步驟 1：將整數 4 借 1 化為 3 8/8 。",
          "步驟 2：計算 3 8/8 - 1 3/8 = 2 5/8（公斤）。"
        ]
      },
      {
        "id": "fas_06",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "雙重退位魔像",
          "taunt": "「先通分母做 12，再向整數借 1 切餅！唔好掉轉用 10 減 3 呀！」"
        },
        "fractionHelper": {
          "lcmLock": {
            "prompt": "第一步：找出分母 4 和 6 的最小公倍數：",
            "choices": [
              10,
              12,
              24
            ],
            "correctLcm": 12,
            "expansionText": "通分後： 3 3/12 - 1 10/12 （分子 3 唔夠減 10，快開切餅動畫借 1！）"
          },
          "borrowAnim": {
            "beforeWhole": 3,
            "beforeNum": 3,
            "den": 12,
            "afterWhole": 2,
            "afterNum": 15,
            "summary": "向整數 3 借 1（切成 12/12 ）加落原本 3/12 ，變成 2 15/12 ！"
          }
        },
        "question": "計算 3 1/4 - 1 5/6 （答案約至最簡）：",
        "options": [
          "1 5/12",
          "2 7/12",
          "2 5/12",
          "1 7/12"
        ],
        "answer": "1 5/12",
        "commonMistake": "2 7/12",
        "mistakeFeedback": "通分後是 3 3/12 - 1 10/12 ，分子 3 唔夠減 10，必須向整數 3 借 1 變成 2 15/12 ，再減 1 10/12 = 1 5/12 ！",
        "hintSteps": [
          "步驟 1：通分母為 12： 3 1/4 = 3 3/12 ， 1 5/6 = 1 10/12 。",
          "步驟 2：向 3 借 1（即 12/12 ）得 2 15/12 ，再減 1 10/12 = 1 5/12 。"
        ]
      },
      {
        "id": "fas_07",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "分數估算石像",
          "taunt": "「唔使通分硬計！睇下每個帶分數最接近邊個整數就秒殺到！」"
        },
        "question": "估算 4 7/8 + 2 1/9 - 1 5/6 的計算結果最接近哪個整數？",
        "options": [
          "5",
          "6",
          "4",
          "7"
        ],
        "answer": "5",
        "commonMistake": "6",
        "mistakeFeedback": "把每個帶分數取約數至最接近的整數： 4 7/8 ≈ 5 ， 2 1/9 ≈ 2 ， 1 5/6 ≈ 2 （因為 5/6 接近 1），所以 5 + 2 - 2 = 5 ！",
        "hintSteps": [
          "步驟 1：判斷各分數部分接近 0 定接近 1： 7/8 ≈ 1 （故 4 7/8 ≈ 5 ）， 1/9 ≈ 0 （故 2 1/9 ≈ 2 ）， 5/6 ≈ 1 （故 1 5/6 ≈ 2 ）。",
          "步驟 2：估算算式：5 + 2 - 2 = 5。"
        ]
      },
      {
        "id": "fas_08",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "順序陷阱雙頭龍",
          "taunt": "「見後面係加號就先加後面兩個數？咁就中晒我嘅運算順序陷阱啦！」"
        },
        "fractionHelper": {
          "lcmLock": {
            "prompt": "找出分母 3、2、6 的最小公倍數：",
            "choices": [
              6,
              12,
              18
            ],
            "correctLcm": 6,
            "expansionText": "通分後由左至右計： 5 2/6 - 2 3/6 + 1 1/6"
          },
          "borrowAnim": {
            "beforeWhole": 5,
            "beforeNum": 2,
            "den": 6,
            "afterWhole": 4,
            "afterNum": 8,
            "summary": "先算左邊減法： 5 2/6 借 1 變 4 8/6 ，減 2 3/6 得 2 5/6 ，最後加 1 1/6 = 3 6/6 = 4！"
          }
        },
        "question": "計算 5 1/3 - 2 1/2 + 1 1/6 ：",
        "options": [
          "4",
          "1 2/3",
          "3",
          "3 5/6"
        ],
        "answer": "4",
        "commonMistake": "1 2/3",
        "mistakeFeedback": "加減混合必須「由左至右」順序計算！切勿先將後面兩個數相加（ 2 1/2 + 1 1/6 ）再拿去減！先計 5 2/6 - 2 3/6 = 2 5/6 ，再加 1 1/6 = 4！",
        "hintSteps": [
          "步驟 1：通分母為 6： 5 2/6 - 2 3/6 + 1 1/6 。",
          "步驟 2：由左至右先計減法： 4 8/6 - 2 3/6 = 2 5/6 。",
          "步驟 3：再計加法： 2 5/6 + 1 1/6 = 3 6/6 = 4。"
        ]
      },
      {
        "id": "fas_09",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "士多啤梨果園飛龍",
          "taunt": "「下午比上午『多賣出 2/5 公斤』！記得計埋上午同下午兩段銷量先好減！」"
        },
        "fractionHelper": {
          "lcmLock": {
            "prompt": "找出分母 4 和 5 的最小公倍數：",
            "choices": [
              9,
              20,
              40
            ],
            "correctLcm": 20,
            "expansionText": "上午賣 1 15/20 公斤；下午賣 1 15/20 + 8/20 = 2 3/20 公斤；全日共賣 3 18/20 = 3 9/10 公斤！"
          },
          "borrowAnim": {
            "beforeWhole": 5,
            "beforeNum": 0,
            "den": 10,
            "afterWhole": 4,
            "afterNum": 10,
            "summary": "總數 5 公斤借 1 變 4 10/10 公斤，減去全日總銷量 3 9/10 公斤 ＝ 1 1/10 公斤！"
          }
        },
        "question": "有機農莊收割了 5 公斤士多啤梨，上午賣出 1 3/4 公斤，下午比上午多賣出 2/5 公斤，農莊還餘下士多啤梨多少公斤？",
        "options": [
          "1 1/10 公斤",
          "2 17/20 公斤",
          "1 2/20 公斤",
          "2 1/10 公斤"
        ],
        "answer": "1 1/10 公斤",
        "commonMistake": "2 17/20 公斤",
        "mistakeFeedback": "留意「下午比上午多賣出 2/5 公斤」！下午賣出 1 3/4 + 2/5 = 2 3/20 公斤，2 17/20 公斤漏減咗上午賣出嘅 1 3/4 公斤！總數 5 減去上下午總銷量 3 9/10 ，餘下 1 1/10 公斤！",
        "hintSteps": [
          "步驟 1：先計下午賣出： 1 3/4 + 2/5 = 1 15/20 + 8/20 = 2 3/20（公斤）。",
          "步驟 2：上下午共賣出： 1 15/20 + 2 3/20 = 3 18/20 = 3 9/10（公斤）。",
          "步驟 3：還餘下： 5 - 3 9/10 = 4 10/10 - 3 9/10 = 1 1/10（公斤）。"
        ]
      },
      {
        "id": "fas_10",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "通分塔終極龍王",
          "taunt": "「10、5、15 三個分母一齊登場！搵出最小公倍數並約至最簡擊敗我吧！」"
        },
        "fractionHelper": {
          "lcmLock": {
            "prompt": "找出分母 10、5、15 的最小公倍數：",
            "choices": [
              15,
              30,
              60
            ],
            "correctLcm": 30,
            "expansionText": "通分母為 30： 4 9/30 + 1 24/30 - 2 14/30"
          }
        },
        "question": "計算 4 3/10 + 1 4/5 - 2 7/15 （答案約至最簡）：",
        "options": [
          "3 19/30",
          "3 38/60",
          "2 19/30",
          "4 1/30"
        ],
        "answer": "3 19/30",
        "commonMistake": "3 38/60",
        "mistakeFeedback": "3 38/60 未約至最簡呀！10、5、15 的最小公倍數是 30（唔使乘到 60 咁大），將 38/60 分子分母同除以 2 就得出最簡答案 3 19/30 ！",
        "hintSteps": [
          "步驟 1：10、5、15 的最小公倍數是 30，通分得 4 9/30 + 1 24/30 - 2 14/30 。",
          "步驟 2：由左至右先加： 4 9/30 + 1 24/30 = 5 33/30 。",
          "步驟 3：再減去 2 14/30 ： 5 33/30 - 2 14/30 = 3 19/30 。"
        ]
      }
    ]
  },
  {
    "topicId": "p5_polygon_area",
    "topicTitle": "多邊形面積建築師",
    "unitName": "上學期 A 冊 · 單元三（5M1）",
    "icon": "📐",
    "themeColor": "amber",
    "description": "破解平行四邊形、鈍角三角形外高、梯形反求底高同 L 形分割填補法！",
    "cheatSheetImage": "images/cheat_sheet_06_area.png",
    "cheatSheetTitle": "多邊形面積 · 小五速成秘笈",
    "cheatSheetCards": [
      {
        "badge": "口訣 1",
        "color": "sky",
        "title": "搵準垂直對應高！（唔係斜邊！）",
        "body": "平行四邊形面積 ＝ 底 × 高。高一定要同底成直角（90°），鈍角三角形嘅高仲可能會畫喺圖形外面！",
        "example": "平行四邊形面積 ＝ 底 × 垂直高"
      },
      {
        "badge": "口訣 2",
        "color": "amber",
        "title": "三角形同梯形，最後記得「÷ 2」！",
        "body": "三角形 ＝ 底 × 高 ÷ 2；梯形 ＝ (上底 + 下底) × 高 ÷ 2。逆向已知面積求底或高時，記得先將面積「× 2」還原！",
        "example": "三角形高 ＝ 面積 × 2 ÷ 底"
      },
      {
        "badge": "口訣 3",
        "color": "pink",
        "title": "不規則圖形兩大絕招：「分割法」或「填補法」",
        "body": "遇到 L 形多邊形或挖空圖形，可以「分割」成兩個長方形相加，或者用「大長方形面積減去缺口面積」！",
        "example": "L 形面積 ＝ 大長方形 － 缺口長方形"
      }
    ],
    "locked": false,
    "questions": [
      {
        "id": "pa_01",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "斜邊干擾史萊姆",
          "taunt": "「有底 12 cm、斜邊 10 cm、高 8 cm，千祈唔好乘錯斜邊呀！」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "parallelogram",
          "baseText": "底 12 cm",
          "heightText": "高 8 cm",
          "slantText": "斜邊 10 cm"
        },
        "question": "一個平行四邊形的底是 12 cm，斜邊長 10 cm，對應的高是 8 cm，它的面積是多少？",
        "options": [
          "96 cm²",
          "120 cm²",
          "80 cm²",
          "48 cm²"
        ],
        "answer": "96 cm²",
        "commonMistake": "120 cm²",
        "mistakeFeedback": "千祈唔好用底乘斜邊！高一定要同底成「直角（90°）」，所以係 12 × 8 = 96 cm²！",
        "hintSteps": [
          "步驟 1：找出互相垂直的底（12 cm）和高（8 cm），斜邊 10 cm 是干擾數字。",
          "步驟 2：平行四邊形面積 ＝ 12 × 8 ＝ 96（cm²）。"
        ]
      },
      {
        "id": "pa_02",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "交通標誌史萊姆",
          "taunt": "「底 14 cm、高 9 cm，計完乘數千祈唔好漏咗『÷ 2』！」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "triangle",
          "baseText": "底 14 cm",
          "heightText": "高 9 cm"
        },
        "question": "一個三角形交通標誌牌的底是 14 cm，高是 9 cm，這個標誌牌的面積是多少？",
        "options": [
          "63 cm²",
          "126 cm²",
          "46 cm²",
          "72 cm²"
        ],
        "answer": "63 cm²",
        "commonMistake": "126 cm²",
        "mistakeFeedback": "三角形面積公式係「底 × 高 ÷ 2」，14 × 9 = 126 之後一定要記得除以 2，得出 63 cm²！",
        "hintSteps": [
          "步驟 1：套用三角形面積公式：底 × 高 ÷ 2。",
          "步驟 2：14 × 9 ÷ 2 = 126 ÷ 2 = 63（cm²）。"
        ]
      },
      {
        "id": "pa_03",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "鈍角外高幽靈",
          "taunt": "「條高畫咗喺三角形外面喎！睇清楚邊條先係垂直高！」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "obtuse_triangle",
          "baseText": "底 10 m",
          "heightText": "高 6 m",
          "slantText": "斜邊 13 m"
        },
        "question": "觀察右圖鈍角三角形，底邊長 10 m，向底邊延長線所作的垂直高為 6 m，另一條斜邊長 13 m，求三角形面積。",
        "options": [
          "30 m²",
          "65 m²",
          "60 m²",
          "39 m²"
        ],
        "answer": "30 m²",
        "commonMistake": "65 m²",
        "mistakeFeedback": "鈍角三角形嘅高會畫喺圖形外面，一樣要搵有直角符號嗰條垂直虛線（6 m），計算 10 × 6 ÷ 2 = 30 m²！",
        "hintSteps": [
          "步驟 1：認準底邊延長線上帶直角符號的垂直虛線，高是 6 m（斜邊 13 m 不用計算）。",
          "步驟 2：面積 ＝ 10 × 6 ÷ 2 ＝ 30（m²）。"
        ]
      },
      {
        "id": "pa_04",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "梯形花圃石巨人",
          "taunt": "「上底 7 m、下底 13 m、高 6 m，梯形公式最後記住除 2 呀！」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "trapezoid",
          "topText": "上底 7 m",
          "bottomText": "下底 13 m",
          "heightText": "高 6 m"
        },
        "question": "一個梯形花圃的上底是 7 m，下底是 13 m，高是 6 m，花圃的面積是多少？",
        "options": [
          "60 m²",
          "120 m²",
          "40 m²",
          "91 m²"
        ],
        "answer": "60 m²",
        "commonMistake": "120 m²",
        "mistakeFeedback": "梯形面積係「(上底 + 下底) × 高 ÷ 2」，先計 (7 + 13) × 6 = 120，最後記得除以 2 變成 60 m²！",
        "hintSteps": [
          "步驟 1：先計上底加下底：7 + 13 = 20（m）。",
          "步驟 2：再乘高除以 2：20 × 6 ÷ 2 = 60（m²）。"
        ]
      },
      {
        "id": "pa_05",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "直角梯形魔像",
          "taunt": "「一條腰 5 cm、一條斜腰 7 cm，邊條先係直角梯形嘅高？」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "right_trapezoid",
          "topText": "上底 8 cm",
          "bottomText": "下底 12 cm",
          "heightText": "高 5 cm",
          "slantText": "斜腰 7 cm"
        },
        "question": "一個直角梯形的上底是 8 cm，下底是 12 cm，垂直的一腰長 5 cm，另一條斜腰長 7 cm，求它的面積。",
        "options": [
          "50 cm²",
          "70 cm²",
          "100 cm²",
          "35 cm²"
        ],
        "answer": "50 cm²",
        "commonMistake": "70 cm²",
        "mistakeFeedback": "直角梯形入面，同上下底成直角嗰條垂直腰（5 cm）就係「高」，唔好誤用斜腰 7 cm 呀！計算 (8 + 12) × 5 ÷ 2 = 50 cm²。",
        "hintSteps": [
          "步驟 1：直角梯形垂直的腰（5 cm）就是高。",
          "步驟 2：面積 ＝ (8 + 12) × 5 ÷ 2 ＝ 20 × 5 ÷ 2 ＝ 50（cm²）。"
        ]
      },
      {
        "id": "pa_06",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "反求底邊石像",
          "taunt": "「平行四邊形面積係 108 cm²，反求底長洗唔洗乘 2 㗎？」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "parallelogram",
          "baseText": "底 ? cm",
          "heightText": "高 9 cm",
          "areaText": "面積 108 cm²"
        },
        "question": "一塊平行四邊形木板的面積是 108 cm²，已知它的高是 9 cm，對應的底長多少 cm？",
        "options": [
          "12 cm",
          "24 cm",
          "6 cm",
          "99 cm"
        ],
        "answer": "12 cm",
        "commonMistake": "24 cm",
        "mistakeFeedback": "平行四邊形面積公式無除以 2，所以反求底長直接用「面積 ÷ 高」：108 ÷ 9 = 12 cm，唔好乘 2！",
        "hintSteps": [
          "步驟 1：平行四邊形面積 ＝ 底 × 高，因此 底 ＝ 面積 ÷ 高。",
          "步驟 2：108 ÷ 9 = 12（cm）。"
        ]
      },
      {
        "id": "pa_07",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "錦旗反求高石巨人",
          "taunt": "「三角形面積 84 cm²、底 14 cm，直接 84 ÷ 14 就中陷阱啦！」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "triangle",
          "baseText": "底 14 cm",
          "heightText": "高 ? cm",
          "areaText": "面積 84 cm²"
        },
        "question": "一面三角形錦旗的面積是 84 cm²，底邊長 14 cm，這面錦旗的高是多少 cm？",
        "options": [
          "12 cm",
          "6 cm",
          "24 cm",
          "70 cm"
        ],
        "answer": "12 cm",
        "commonMistake": "6 cm",
        "mistakeFeedback": "逆向反求三角形嘅高，一定要先將面積「× 2」還原成平行四邊形，再除以底：84 × 2 ÷ 14 = 12 cm！",
        "hintSteps": [
          "步驟 1：先將面積乘以 2：84 × 2 = 168（cm²）。",
          "步驟 2：再除以底：168 ÷ 14 = 12（cm）。"
        ]
      },
      {
        "id": "pa_08",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "梯形反求底火龍",
          "taunt": "「已知面積 45 cm²、上底 4 cm、高 6 cm，點樣搵出下底？」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "trapezoid",
          "topText": "上底 4 cm",
          "bottomText": "下底 ? cm",
          "heightText": "高 6 cm",
          "areaText": "面積 45 cm²"
        },
        "question": "一個梯形的面積是 45 cm²，上底是 4 cm，高是 6 cm，它的下底長多少 cm？",
        "options": [
          "11 cm",
          "3.5 cm",
          "15 cm",
          "7.5 cm"
        ],
        "answer": "11 cm",
        "commonMistake": "3.5 cm",
        "mistakeFeedback": "先將面積乘 2 再除以高，求出「上底 + 下底」：45 × 2 ÷ 6 = 15 cm，再減去上底 4 cm 得出下底 11 cm！",
        "hintSteps": [
          "步驟 1：求（上底 + 下底）＝ 面積 × 2 ÷ 高 ＝ 45 × 2 ÷ 6 ＝ 15（cm）。",
          "步驟 2：下底 ＝ 15 - 上底 4 ＝ 11（cm）。"
        ]
      },
      {
        "id": "pa_09",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "polygon_slicer",
        "monster": {
          "type": "dragon",
          "name": "L形迷宮建築龍",
          "taunt": "「先切換『✂️ 分割／填補視圖』睇清兩塊長方形或缺口尺寸，再發射答案！」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "l_shape",
          "outerH": 10,
          "outerW": 12,
          "cutW": 7,
          "cutH": 6
        },
        "question": "觀察右圖 L 形多邊形，外圍左邊總高 10 cm、底邊總長 12 cm，右上角缺口寬 7 cm、高 6 cm。利用分割或填補法計算這個 L 形多邊形的面積。",
        "options": [
          "78 cm²",
          "120 cm²",
          "42 cm²",
          "90 cm²"
        ],
        "answer": "78 cm²",
        "commonMistake": "120 cm²",
        "mistakeFeedback": "用填補法最快：大長方形 12 × 10 = 120 cm²，記得減去右上角缺口 7 × 6 = 42 cm²，得出 78 cm²！",
        "hintSteps": [
          "步驟 1（填補法）：完整大長方形面積 ＝ 12 × 10 ＝ 120（cm²）。",
          "步驟 2：右上角缺口面積 ＝ 7 × 6 ＝ 42（cm²）。",
          "步驟 3：L 形面積 ＝ 120 - 42 ＝ 78（cm²）。"
        ]
      },
      {
        "id": "pa_10",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "草地水池終極龍王",
          "taunt": "「長方形草地中間挖走一個三角形水池！扣面積時記得除以 2 呀！」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "rect_minus_tri",
          "rectW": 16,
          "rectH": 10,
          "triBase": 6,
          "triHeight": 4
        },
        "question": "在一個長 16 m、闊 10 m 的長方形草地中間，開闢了一個底 6 m、高 4 m 的三角形水池，餘下草地的面積是多少 m²？",
        "options": [
          "148 m²",
          "136 m²",
          "160 m²",
          "172 m²"
        ],
        "answer": "148 m²",
        "commonMistake": "136 m²",
        "mistakeFeedback": "三角形水池面積要記得除以 2：6 × 4 ÷ 2 = 12 m²，再用長方形 160 m² 減去 12 m² 得出 148 m²（136 係漏咗除 2 呀）！",
        "hintSteps": [
          "步驟 1：長方形草地總面積 ＝ 16 × 10 ＝ 160（m²）。",
          "步驟 2：三角形水池面積 ＝ 6 × 4 ÷ 2 ＝ 12（m²）。",
          "步驟 3：餘下草地面積 ＝ 160 - 12 ＝ 148（m²）。"
        ]
      }
    ]
  },
  {
    "topicId": "p5_circle",
    "topicTitle": "圓形魔法圓規陣",
    "unitName": "下學期 A 冊 · 單元一（5S1）",
    "icon": "⭕",
    "themeColor": "sky",
    "description": "認識圓心、半徑與直徑，親手操作圓形部件識別器與互動圓規畫圓台！",
    "cheatSheetImage": "images/cheat_sheet_07_circle.png",
    "cheatSheetTitle": "圓的認識與畫圓 · 小五速成秘笈",
    "cheatSheetCards": [
      {
        "badge": "口訣 1",
        "color": "sky",
        "title": "認清圓心 O、半徑同直徑！",
        "body": "半徑係由圓心連去圓周嘅線段；直徑必須「經過圓心」而且兩端都在圓周上！無經過圓心嘅線段只係弦，唔係直徑！",
        "example": "圓心 O ➔ 圓周 ＝ 半徑 ｜ 兩端在圓周且過 O ＝ 直徑"
      },
      {
        "badge": "口訣 2",
        "color": "amber",
        "title": "直徑永遠係半徑嘅 2 倍！（d = 2r）",
        "body": "同一個圓內所有半徑都相等；直徑 ＝ 半徑 × 2，半徑 ＝ 直徑 ÷ 2。",
        "example": "半徑 6 cm ➔ 直徑 12 cm ｜ 直徑 18 cm ➔ 半徑 9 cm"
      },
      {
        "badge": "口訣 3",
        "color": "pink",
        "title": "圓規畫圓兩腳張開「半徑」！",
        "body": "圓規針尖固定喺圓心，兩腳張開嘅距離就係圓嘅「半徑」。題目要求畫「直徑 d」嘅圓時，圓規要開 d ÷ 2！",
        "example": "畫直徑 10 cm 的圓 ➔ 圓規兩腳張開 5 cm"
      }
    ],
    "locked": false,
    "questions": [
      {
        "id": "c_01",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "circle_parts",
        "monster": {
          "type": "slime",
          "name": "圓心迷路史萊姆",
          "taunt": "「半徑一定要由圓心 O 連到圓周呀！點啱嗰條線先可解鎖炮台！」"
        },
        "circlePartsConfig": {
          "instruction": "請點擊圖中代表「半徑」的線段（由圓心 O 連至圓周）！",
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
              "wrongHint": "BC 兩端在圓周上，但沒有經過圓心 O，它只是弦，不是半徑！"
            },
            {
              "id": "s1",
              "label": "OD",
              "x1": 150,
              "y1": 100,
              "x2": 115,
              "y2": 65,
              "role": "incomplete",
              "wrongHint": "OD 雖然由圓心 O 出發，但未去到圓周就停低咗，唔係半徑！"
            },
            {
              "id": "c2",
              "label": "EF",
              "x1": 90,
              "y1": 145,
              "x2": 210,
              "y2": 145,
              "role": "chord",
              "wrongHint": "EF 沒有由圓心 O 出發，只是圓內的一條弦！"
            }
          ]
        },
        "question": "觀察上方圓形（O 是圓心），哪一條線段是這個圓的「半徑」？先在圖上點擊該線段，再發射答案！",
        "options": [
          "OA",
          "BC",
          "OD",
          "EF"
        ],
        "answer": "OA",
        "commonMistake": "BC",
        "mistakeFeedback": "BC 兩端都在圓周上，但無經過圓心 O，佢只係弦！半徑必須由「圓心 O」連到「圓周」，所以係 OA！",
        "hintSteps": [
          "步驟 1：半徑必須滿足兩個條件：一端在圓心 O，另一端剛好在圓周上。",
          "步驟 2：只有線段 OA 由圓心 O 連至圓周，所以 OA 是半徑。"
        ]
      },
      {
        "id": "c_02",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "circle_parts",
        "monster": {
          "type": "slime",
          "name": "假直徑史萊姆",
          "taunt": "「呢條長長嘅線段無經過圓心 O 㗎！小心分清邊條先係直徑！」"
        },
        "circlePartsConfig": {
          "instruction": "請點擊圖中代表「直徑」的線段（經過圓心 O 且兩端在圓周上）！",
          "targetId": "d1",
          "showCenter": true,
          "segments": [
            {
              "id": "d1",
              "label": "PQ",
              "x1": 75,
              "y1": 100,
              "x2": 225,
              "y2": 100,
              "role": "diameter",
              "wrongHint": ""
            },
            {
              "id": "c1",
              "label": "MN",
              "x1": 85,
              "y1": 62,
              "x2": 215,
              "y2": 62,
              "role": "chord",
              "wrongHint": "MN 兩端在圓周上，但無經過圓心 O，只係一條弦，唔係直徑！"
            },
            {
              "id": "r1",
              "label": "OR",
              "x1": 150,
              "y1": 100,
              "x2": 150,
              "y2": 25,
              "role": "radius",
              "wrongHint": "OR 只係由圓心到圓周，長度只有直徑一半，佢係半徑！"
            },
            {
              "id": "s1",
              "label": "ST",
              "x1": 115,
              "y1": 138,
              "x2": 185,
              "y2": 138,
              "role": "incomplete",
              "wrongHint": "ST 兩端都未掂到圓周亦無經過圓心，唔係直徑！"
            }
          ]
        },
        "question": "觀察上方圓形（O 是圓心），哪一條線段是這個圓的「直徑」？先點擊圖中線段再選答案！",
        "options": [
          "PQ",
          "MN",
          "OR",
          "ST"
        ],
        "answer": "PQ",
        "commonMistake": "MN",
        "mistakeFeedback": "MN 雖然看似好長，但佢沒有經過圓心 O，所以只係一條「弦」！直徑一定要經過圓心 O 且兩端在圓周上，即 PQ！",
        "hintSteps": [
          "步驟 1：直徑一定要同時符合：通過圓心 O、兩端都落在圓周上。",
          "步驟 2：線段 PQ 穿過圓心 O 且兩端在圓周上，因此 PQ 是直徑。"
        ]
      },
      {
        "id": "c_03",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "同圓半徑雙胞怪",
          "taunt": "「同一個圓入面，唔同方向嘅半徑長度會唔會唔同呢？」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "circle_radii",
          "radiusA": "OA = 5 cm",
          "radiusB": "OB = ? cm"
        },
        "question": "在同一個圓中（O 是圓心），已知半徑 OA 長 5 cm，另一條半徑 OB 長多少 cm？",
        "options": [
          "5 cm",
          "10 cm",
          "2.5 cm",
          "15 cm"
        ],
        "answer": "5 cm",
        "commonMistake": "10 cm",
        "mistakeFeedback": "同一個圓內，無論畫向邊個方向，所有半徑嘅長度都完全相等！所以 OB 一樣係 5 cm（10 cm 係直徑呀）！",
        "hintSteps": [
          "步驟 1：圓的特徵是圓周上每一點與圓心的距離都相等。",
          "步驟 2：OA 與 OB 都是同一圓的半徑，因此 OB = OA = 5 cm。"
        ]
      },
      {
        "id": "c_04",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "半徑變直徑史萊姆",
          "taunt": "「半徑係 6 cm，直徑係乘 2 定除 2 呢？」"
        },
        "question": "一個圓的半徑是 6 cm，它的直徑是多少 cm？",
        "options": [
          "12 cm",
          "3 cm",
          "6 cm",
          "18 cm"
        ],
        "answer": "12 cm",
        "commonMistake": "3 cm",
        "mistakeFeedback": "直徑比半徑長！同一圓內「直徑 ＝ 半徑 × 2」，所以 6 × 2 = 12 cm（唔好掉轉除以 2 變 3 cm 呀）！",
        "hintSteps": [
          "步驟 1：直徑是由兩條半徑拼成的，長度等於半徑的 2 倍。",
          "步驟 2：直徑 ＝ 6 × 2 ＝ 12（cm）。"
        ]
      },
      {
        "id": "c_05",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "直徑砍半石巨人",
          "taunt": "「直徑係 18 cm！睇清楚題目問嘅係『半徑』呀！」"
        },
        "question": "一個圓形碟子的直徑是 18 cm，它的半徑是多少 cm？",
        "options": [
          "9 cm",
          "36 cm",
          "18 cm",
          "6 cm"
        ],
        "answer": "9 cm",
        "commonMistake": "36 cm",
        "mistakeFeedback": "題目比咗「直徑 18 cm」，要求「半徑」，記得要用直徑「÷ 2」：18 ÷ 2 = 9 cm（36 cm 係乘錯 2 呀）！",
        "hintSteps": [
          "步驟 1：半徑是直徑的一半：半徑 ＝ 直徑 ÷ 2。",
          "步驟 2：18 ÷ 2 = 9（cm）。"
        ]
      },
      {
        "id": "c_06",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "compass_draw",
        "monster": {
          "type": "golem",
          "name": "魔法圓規石像",
          "taunt": "「先用圓規開 4 cm 畫個圓，再話我知呢個圓嘅『直徑』有幾長！」"
        },
        "compassConfig": {
          "instruction": "把圓規兩腳張開至 4 cm，點擊「🧭 旋轉畫圓」完成畫圓並解鎖炮台！",
          "targetRadius": 4,
          "minRadius": 1,
          "maxRadius": 8,
          "initialRadius": 2,
          "promptSpec": "目標：畫出一個「半徑 4 cm」的圓",
          "wrongRadiusHint": "題目要求畫「半徑 4 cm」的圓，請將圓規兩腳距離調到 4 cm 再畫圓！"
        },
        "question": "用圓規把兩腳張開 4 cm 畫出一個圓，這個圓的「直徑」是多少 cm？",
        "options": [
          "8 cm",
          "4 cm",
          "2 cm",
          "16 cm"
        ],
        "answer": "8 cm",
        "commonMistake": "4 cm",
        "mistakeFeedback": "圓規張開 4 cm 畫出嚟嘅係「半徑 4 cm」，題目問「直徑」，所以係 4 × 2 = 8 cm！",
        "hintSteps": [
          "步驟 1：圓規兩腳距離 ＝ 圓的半徑 ＝ 4 cm。",
          "步驟 2：直徑 ＝ 半徑 × 2 ＝ 4 × 2 ＝ 8（cm）。"
        ]
      },
      {
        "id": "c_07",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "compass_draw",
        "monster": {
          "type": "golem",
          "name": "圓規直徑陷阱像",
          "taunt": "「我要一個『直徑 10 cm』嘅圓！你把圓規開 10 cm 就中我陷阱啦！」"
        },
        "compassConfig": {
          "instruction": "題目要求畫「直徑 10 cm」的圓！調校圓規兩腳張開距離（半徑），再點擊畫圓！",
          "targetRadius": 5,
          "minRadius": 1,
          "maxRadius": 8,
          "initialRadius": 3,
          "promptSpec": "目標：畫出一個「直徑 10 cm」的圓",
          "wrongRadiusHint": "題目要求直徑 10 cm，圓規兩腳張開的距離是「半徑」（10 ÷ 2 = 5 cm）呀！"
        },
        "question": "如果想用圓規畫出一個「直徑是 10 cm」的圓，圓規兩腳之間應張開多少 cm？",
        "options": [
          "5 cm",
          "10 cm",
          "20 cm",
          "2.5 cm"
        ],
        "answer": "5 cm",
        "commonMistake": "10 cm",
        "mistakeFeedback": "圓規兩腳距離等於「半徑」！若開 10 cm 會畫出直徑 20 cm 的大圓！畫直徑 10 cm 的圓，圓規只需張開 10 ÷ 2 = 5 cm！",
        "hintSteps": [
          "步驟 1：圓規兩腳張開的距離就是圓的半徑。",
          "步驟 2：已知直徑 10 cm，半徑 ＝ 10 ÷ 2 ＝ 5（cm）。"
        ]
      },
      {
        "id": "c_08",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "三圓並列石巨人",
          "taunt": "「三個相同嘅圓排成一列總長 24 cm，24 ÷ 3 係直徑定半徑？」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "circles_row",
          "count": 3,
          "totalText": "總長 24 cm"
        },
        "question": "三個大小相同的圓緊貼排成一列，總長度是 24 cm。每個圓的「半徑」是多少 cm？",
        "options": [
          "4 cm",
          "8 cm",
          "12 cm",
          "6 cm"
        ],
        "answer": "4 cm",
        "commonMistake": "8 cm",
        "mistakeFeedback": "24 ÷ 3 = 8 cm 係每個圓嘅「直徑」（由左邊到右邊闊度），題目問「半徑」，記得再除以 2 得出 4 cm！",
        "hintSteps": [
          "步驟 1：每個圓佔的闊度就是它的直徑：24 ÷ 3 = 8（cm）。",
          "步驟 2：每個圓的半徑 ＝ 8 ÷ 2 ＝ 4（cm）。"
        ]
      },
      {
        "id": "c_09",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "卡紙剪圓飛龍",
          "taunt": "「長 14 cm、闊 10 cm 嘅長方形卡紙，最大圓嘅直徑受邊條邊限制？」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "circle_in_rect",
          "rectWText": "長 14 cm",
          "rectHText": "闊 10 cm"
        },
        "question": "在一張長 14 cm、闊 10 cm 的長方形卡紙內剪出一個最大的圓，這個圓的「半徑」是多少 cm？",
        "options": [
          "5 cm",
          "7 cm",
          "10 cm",
          "14 cm"
        ],
        "answer": "5 cm",
        "commonMistake": "7 cm",
        "mistakeFeedback": "長方形較短嘅邊（闊 10 cm）決定最大圓嘅「直徑」，唔可以用長 14 cm 呀！直徑係 10 cm，所以半徑係 10 ÷ 2 = 5 cm！",
        "hintSteps": [
          "步驟 1：卡紙的闊度 10 cm 較短，所以最大圓的直徑只可以是 10 cm。",
          "步驟 2：半徑 ＝ 直徑 ÷ 2 ＝ 10 ÷ 2 ＝ 5（cm）。"
        ]
      },
      {
        "id": "c_10",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "雙圓圓心龍王",
          "taunt": "「一個畀半徑、一個畀直徑！唔睇清楚就加埋實中伏！」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "two_circles_tangent",
          "leftText": "大圓半徑 7 cm",
          "rightText": "小圓直徑 6 cm"
        },
        "question": "大圓的半徑是 7 cm，小圓的直徑是 6 cm，兩個圓如圖緊貼並排（外切），兩圓圓心之間的距離是多少 cm？",
        "options": [
          "10 cm",
          "13 cm",
          "14 cm",
          "4 cm"
        ],
        "answer": "10 cm",
        "commonMistake": "13 cm",
        "mistakeFeedback": "小心睇清單位名！小圓給出嘅係「直徑 6 cm」，兩圓圓心距離係「大圓半徑 + 小圓半徑」：7 + (6 ÷ 2) = 7 + 3 = 10 cm（唔係 7 + 6 = 13 呀）！",
        "hintSteps": [
          "步驟 1：先求小圓半徑 ＝ 直徑 6 ÷ 2 ＝ 3（cm）。",
          "步驟 2：兩圓圓心距離 ＝ 大圓半徑 + 小圓半徑 ＝ 7 + 3 ＝ 10（cm）。"
        ]
      }
    ]
  },
  {
    "topicId": "p5_ancient_numerals",
    "topicTitle": "古今數字密碼神殿",
    "unitName": "上學期 B 冊 · 增潤彩蛋（5E1）",
    "icon": "🏛️",
    "themeColor": "amber",
    "description": "破解中國大寫防塗改數字與古羅馬右加左減石板，解開古董鐘面與香港年份密碼！",
    "cheatSheetImage": "images/cheat_sheet_08_ancient_numerals.png",
    "cheatSheetTitle": "中國數字與羅馬數字 · 密碼秘笈",
    "cheatSheetCards": [
      {
        "badge": "絕招 1",
        "color": "amber",
        "title": "中國大寫數字（銀行支票防塗改）",
        "body": "對應 0 至 9 寫法為「零壹貳參肆伍陸柒捌玖」，數位則為「拾佰仟萬」。中間無論連續有幾多個 0，讀寫時只寫一個「零」；末尾的 0 不讀也不寫！",
        "example": "20075 ＝ 貳萬零柒拾伍 ｜ 5039 ＝ 伍仟零參拾玖"
      },
      {
        "badge": "絕招 2",
        "color": "sky",
        "title": "羅馬數字七大符碼（I V X L C D M）",
        "body": "I＝1、V＝5、X＝10、L＝50、C＝100、D＝500、M＝1000。記住「L 係五十、C 係一百（Century）、M 係一千（Millennium）」就唔會混淆！",
        "example": "LXX ＝ 50 + 10 + 10 ＝ 70 ｜ CM ＝ 1000 - 100 ＝ 900"
      },
      {
        "badge": "絕招 3",
        "color": "pink",
        "title": "右加左減＋最多連寫 3 次！",
        "body": "細數放右邊代表相加（VI＝6）；細數放左邊代表相減（IV＝4、IX＝9、XL＝40、XC＝90、CD＝400、CM＝900）。同一個符號最多只能連寫 3 次，所以 49 要寫成 XLIX（40+9），絕不可寫成 XXXXIX！",
        "example": "XIV ＝ 10 + 4 ＝ 14 ｜ MCMXCVII ＝ 1000 + 900 + 90 + 7 ＝ 1997"
      }
    ],
    "locked": false,
    "questions": [
      {
        "id": "an_01",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "銀行支票史萊姆",
          "taunt": "「睇清楚『陸佰捌拾』嘅『捌拾』喺十位定個位呀！」"
        },
        "question": "銀行支票上寫著「肆仟陸佰捌拾元」，代表阿拉伯數字多少元？",
        "options": [
          "4680 元",
          "4608 元",
          "4068 元",
          "4860 元"
        ],
        "answer": "4680 元",
        "commonMistake": "4608 元",
        "mistakeFeedback": "「捌拾」即係十位係 8、個位無字代表 0，所以係 4680 元（唔係 4608 元呀）！",
        "hintSteps": [
          "步驟 1：逐個大寫數位對應：肆仟＝4000、陸佰＝600、捌拾＝80。",
          "步驟 2：合起來係 4000 + 600 + 80 ＝ 4680（元）。"
        ]
      },
      {
        "id": "an_02",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "小寫混入史萊姆",
          "taunt": "「銀行支票唔可以用『三』或者漏咗中間個『零』㗎！」"
        },
        "question": "把阿拉伯數字 5039 寫成標準中國大寫數字（銀行支票寫法），正確的是哪一個？",
        "options": [
          "伍仟零參拾玖",
          "伍仟參拾玖",
          "伍仟零三拾玖",
          "伍萬零參拾玖"
        ],
        "answer": "伍仟零參拾玖",
        "commonMistake": "伍仟參拾玖",
        "mistakeFeedback": "百位係 0，中間一定要補寫大寫「零」，而且 3 的大寫係「參」（唔係三），所以係「伍仟零參拾玖」！",
        "hintSteps": [
          "步驟 1：5＝伍、0＝零、3＝參、9＝玖。",
          "步驟 2：5039 讀作「伍仟零參拾玖」。"
        ]
      },
      {
        "id": "an_03",
        "level": 1,
        "levelLabel": "Level 1（熱身）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "slime",
          "name": "羅馬字母雙胞胎",
          "taunt": "「L 同 D 成日令人撈亂！邊個係 50、邊個係 500？」"
        },
        "question": "在羅馬數字中，符號 L 和 C 分別代表哪兩個數？",
        "options": [
          "50 和 100",
          "500 和 100",
          "50 和 500",
          "10 和 100"
        ],
        "answer": "50 和 100",
        "commonMistake": "500 和 100",
        "mistakeFeedback": "小心唔好同 D（500）混淆！記住：L＝50，C＝100，D 先至係 500 呀！",
        "hintSteps": [
          "步驟 1：依大小排列羅馬符號：I(1) < V(5) < X(10) < L(50) < C(100) < D(500) < M(1000)。",
          "步驟 2：所以 L＝50，C＝100。"
        ]
      },
      {
        "id": "an_04",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "numeral_decode",
        "monster": {
          "type": "golem",
          "name": "左減石板魔像",
          "taunt": "「I 企喺 V 左邊，究竟係 5 + 1 定 5 - 1 呢？」"
        },
        "decodeConfig": {
          "instruction": "點擊翻開全部羅馬數字古石板，睇清左減右加再發射答案！",
          "blocks": [
            {
              "symbol": "X",
              "value": 10,
              "hint": "X 代表 10"
            },
            {
              "symbol": "IV",
              "value": 4,
              "hint": "I 在 V 左邊：5 - 1 = 4"
            }
          ]
        },
        "question": "先翻開石板拆解羅馬數字 XIV，它代表哪個阿拉伯數字？",
        "options": [
          "14",
          "16",
          "15",
          "24"
        ],
        "answer": "14",
        "commonMistake": "16",
        "mistakeFeedback": "留意細數 I 喺大數 V 的左邊！IV 係 5 - 1 = 4（唔係 VI = 6），所以 XIV = 10 + 4 = 14！",
        "hintSteps": [
          "步驟 1：X＝10。",
          "步驟 2：I 在 V 左邊表示相減，IV＝5 - 1＝4。",
          "步驟 3：合共 10 + 4＝14。"
        ]
      },
      {
        "id": "an_05",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "古董鐘樓守護者",
          "taunt": "「睇清楚古董鐘時針指住 IX（I 在 X 左邊）定 XI（I 在 X 右邊）！」"
        },
        "visual": {
          "type": "geometry_svg",
          "shape": "roman_clock",
          "hour": 9,
          "minute": 0,
          "caption": "古董鐘面：時針指著 IX，分針指著 XII"
        },
        "question": "觀察上圖羅馬數字古董鐘，時針指著 IX、分針指著 XII，現在是幾時正？",
        "options": [
          "9 時正",
          "11 時正",
          "4 時正",
          "6 時正"
        ],
        "answer": "9 時正",
        "commonMistake": "11 時正",
        "mistakeFeedback": "IX 係「I 在 X 左邊」即 10 - 1 = 9（XI 先至係 11 呀），所以而家係 9 時正！",
        "hintSteps": [
          "步驟 1：IX＝10 - 1＝9；XII＝10 + 2＝12。",
          "步驟 2：時針指著 9、分針指著 12，即係 9 時正。"
        ]
      },
      {
        "id": "an_06",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "四連寫違規石像",
          "taunt": "「羅馬數字同一個字母最多只可以連寫 3 次！49 點寫先啱？」"
        },
        "question": "把阿拉伯數字 49 寫成標準羅馬數字，哪一個才是正確寫法？",
        "options": [
          "XLIX",
          "XXXXIX",
          "IL",
          "LXIX"
        ],
        "answer": "XLIX",
        "commonMistake": "XXXXIX",
        "mistakeFeedback": "同一符號最多連寫 3 次，不可寫 XXXX！先把 49 拆成 40 + 9：40＝XL（50 - 10），9＝IX（10 - 1），所以寫成 XLIX！",
        "hintSteps": [
          "步驟 1：把 49 分拆為十位 40 同個位 9。",
          "步驟 2：40 寫成 XL（50 - 10），9 寫成 IX（10 - 1），合起來是 XLIX。"
        ]
      },
      {
        "id": "an_07",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "golem",
          "name": "雙零迷宮守衛",
          "taunt": "「20075 中間有兩個 0，寫大寫時要寫幾多個『零』？」"
        },
        "question": "把 20075 寫成標準中國大寫數字，正確寫法是：",
        "options": [
          "貳萬零柒拾伍",
          "貳萬零零柒拾伍",
          "貳萬柒拾伍",
          "貳仟零柒拾伍"
        ],
        "answer": "貳萬零柒拾伍",
        "commonMistake": "貳萬零零柒拾伍",
        "mistakeFeedback": "中間無論連續有幾多個 0，寫成中文數字時只寫一個「零」，唔好重複寫「零零」呀！",
        "hintSteps": [
          "步驟 1：萬位係 2＝貳萬；仟位同佰位連續兩個 0 合起來只寫一個「零」。",
          "步驟 2：十位 7、個位 5＝柒拾伍，合共「貳萬零柒拾伍」。"
        ]
      },
      {
        "id": "an_08",
        "level": 2,
        "levelLabel": "Level 2（核心）",
        "mechanic": "numeral_decode",
        "monster": {
          "type": "golem",
          "name": "七十石板傀儡",
          "taunt": "「一塊塊翻開 L、XX 同 IV，小心唔好將 IV 當成 6！」"
        },
        "decodeConfig": {
          "instruction": "逐塊翻開羅馬石板，算出 LXXIV 的總數值：",
          "blocks": [
            {
              "symbol": "L",
              "value": 50,
              "hint": "L 代表 50"
            },
            {
              "symbol": "XX",
              "value": 20,
              "hint": "10 + 10 = 20"
            },
            {
              "symbol": "IV",
              "value": 4,
              "hint": "5 - 1 = 4"
            }
          ]
        },
        "question": "翻開石板拆解羅馬數字 LXXIV，它代表多少？",
        "options": [
          "74",
          "76",
          "64",
          "124"
        ],
        "answer": "74",
        "commonMistake": "76",
        "mistakeFeedback": "L＝50，XX＝20，但最後係 IV（5 - 1 = 4）唔係 VI（6），所以 50 + 20 + 4 = 74！",
        "hintSteps": [
          "步驟 1：L＝50，XX＝20，IV＝4。",
          "步驟 2：50 + 20 + 4＝74。"
        ]
      },
      {
        "id": "an_09",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "numeral_decode",
        "monster": {
          "type": "dragon",
          "name": "千禧古碑飛龍",
          "taunt": "「睇清邊塊係減法組合（CM、XC）！唔好全部當成加法呀！」"
        },
        "decodeConfig": {
          "instruction": "翻開四塊古碑石板，破解香港特別行政區成立年份！",
          "blocks": [
            {
              "symbol": "M",
              "value": 1000,
              "hint": "M = 1000"
            },
            {
              "symbol": "CM",
              "value": 900,
              "hint": "C 在 M 左邊：1000 - 100 = 900"
            },
            {
              "symbol": "XC",
              "value": 90,
              "hint": "X 在 C 左邊：100 - 10 = 90"
            },
            {
              "symbol": "VII",
              "value": 7,
              "hint": "5 + 1 + 1 = 7"
            }
          ]
        },
        "question": "古碑上刻著年份 MCMXCVII（香港回歸年份），它代表西元哪一年？",
        "options": [
          "1997 年",
          "2197 年",
          "1987 年",
          "1993 年"
        ],
        "answer": "1997 年",
        "commonMistake": "2197 年",
        "mistakeFeedback": "要識得將「細數喺左邊」嘅兩字組合拆出嚟計減法！CM＝900（唔係 1100）、XC＝90，加上 M＝1000 同 VII＝7，得出 1997 年！",
        "hintSteps": [
          "步驟 1：M＝1000；CM＝1000 - 100＝900。",
          "步驟 2：XC＝100 - 10＝90；VII＝5 + 2＝7。",
          "步驟 3：1000 + 900 + 90 + 7＝1997（年）。"
        ]
      },
      {
        "id": "an_10",
        "level": 3,
        "levelLabel": "Level 3（挑戰）",
        "mechanic": "cannon_choice",
        "monster": {
          "type": "dragon",
          "name": "古今密碼終極龍王",
          "taunt": "「把中文大寫同羅馬數字一齊化成阿拉伯數字再比大小！」"
        },
        "question": "比較以下三個數：甲「捌佰玖拾」、乙「CMIV」、丙「899」，哪一個最大？",
        "options": [
          "乙（CMIV = 904）",
          "丙（899）",
          "甲（890）",
          "三個一樣大"
        ],
        "answer": "乙（CMIV = 904）",
        "commonMistake": "丙（899）",
        "mistakeFeedback": "先將甲同乙都換算成阿拉伯數字：甲「捌佰玖拾」＝890；乙「CMIV」＝900 + 4＝904！904 > 899 > 890，所以乙最大！",
        "hintSteps": [
          "步驟 1：甲「捌佰玖拾」＝890。",
          "步驟 2：乙 CMIV ＝ CM(900) + IV(4) ＝ 904。",
          "步驟 3：比較 904 > 899 > 890，乙最大。"
        ]
      }
    ]
  }
];
