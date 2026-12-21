/* ============================================================================
 * P5-Math-Quest 動態變題引擎（assets/question_variants.js）
 * ----------------------------------------------------------------------------
 * - 覆蓋全部 8 個已開放主線課題（80 條題型）＋ 2 份小 BOSS 總評估（30 條題型）＝ 110 題型。
 * - 首次通關前使用靜態經典題；通關後重玩或進入錯題急症室自動啟用「無限變題特訓」。
 * - 全程保留固定 q.id、topicId 與 unitCode/unitLabel，100% 向下相容 localStorage 與 P5MQ- 進度碼。
 * - 所有分數均以標準 "a/b" 或 "W a/b" 字串輸出，由 engine.js formatMathHTML() 轉為直式分數。
 * ============================================================================ */
(function (global) {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. 基礎隨機與防重複工具
  // ---------------------------------------------------------------------------
  const RECENT_LIMIT = 4;
  const recentSignatures = Object.create(null);

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function deepClone(obj) {
    if (obj === undefined) return undefined;
    return JSON.parse(JSON.stringify(obj));
  }

  // ---------------------------------------------------------------------------
  // 2. 精確整數與分數運算（零浮點誤差）
  // ---------------------------------------------------------------------------
  function gcd(a, b) {
    let x = Math.abs(Math.trunc(a));
    let y = Math.abs(Math.trunc(b));
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function lcm3(a, b, c) {
    return lcm(lcm(a, b), c);
  }

  function F(n, d) {
    if (d === 0) throw new Error("Zero denominator");
    let num = Math.trunc(n);
    let den = Math.trunc(d);
    if (den < 0) {
      num = -num;
      den = -den;
    }
    const g = gcd(num, den);
    return { n: num / g, d: den / g };
  }

  function fFromMixed(w, n, d) {
    return F(w * d + n, d);
  }

  function fAdd(a, b) {
    return F(a.n * b.d + b.n * a.d, a.d * b.d);
  }

  function fSub(a, b) {
    return F(a.n * b.d - b.n * a.d, a.d * b.d);
  }

  function fMul(a, b) {
    return F(a.n * b.n, a.d * b.d);
  }

  function fCmp(a, b) {
    const lhs = a.n * b.d;
    const rhs = b.n * a.d;
    return lhs < rhs ? -1 : lhs > rhs ? 1 : 0;
  }

  function fEq(a, b) {
    return a.n === b.n && a.d === b.d;
  }

  function fToStr(f) {
    const r = F(f.n, f.d);
    if (r.n === 0) return "0";
    const neg = r.n < 0 ? "-" : "";
    const absN = Math.abs(r.n);
    const w = Math.floor(absN / r.d);
    const rem = absN % r.d;
    if (rem === 0) return `${neg}${w}`;
    if (w === 0) return `${neg}${rem}/${r.d}`;
    return `${neg}${w} ${rem}/${r.d}`;
  }

  function fToRawStr(n, d) {
    return `${n}/${d}`;
  }

  function fToMixedParts(f) {
    const r = F(f.n, f.d);
    return { whole: Math.floor(r.n / r.d), num: r.n % r.d, den: r.d };
  }

  function fUnit(f, unit) {
    return unit ? `${fToStr(f)} ${unit}` : fToStr(f);
  }

  // ---------------------------------------------------------------------------
  // 3. 選項組裝與驗證器
  // ---------------------------------------------------------------------------
  function makeOptions(answer, commonMistake, distractors) {
    const ans = String(answer).trim();
    const cm = String(commonMistake).trim();
    const set = [ans];
    if (cm && cm !== ans) set.push(cm);
    for (const d of distractors || []) {
      const s = String(d).trim();
      if (s && !set.includes(s)) {
        set.push(s);
        if (set.length === 4) break;
      }
    }
    if (set.length !== 4 || ans === cm || !set.includes(cm)) {
      return null;
    }
    return set;
  }

  function makeNumericDistractors(answerVal, suffix, deltas) {
    const out = [];
    for (const d of deltas) {
      const v = answerVal + d;
      if (v > 0 && v !== answerVal) {
        out.push(suffix ? `${v} ${suffix}` : String(v));
      }
    }
    return out;
  }

  function makeFracDistractors(ansF, unit, extraStrs) {
    const out = [];
    const seen = new Set([fUnit(ansF, unit)]);
    for (const s of extraStrs || []) {
      const t = String(s).trim();
      if (t && !seen.has(t)) {
        seen.add(t);
        out.push(t);
      }
    }
    const candidates = [
      F(ansF.n + 1, ansF.d),
      F(Math.max(1, ansF.n - 1), ansF.d),
      F(ansF.n + ansF.d, ansF.d),
      F(Math.max(1, ansF.n + 2), ansF.d),
      F(ansF.d, Math.max(1, ansF.n))
    ];
    for (const c of candidates) {
      if (c.n <= 0) continue;
      const t = fUnit(c, unit);
      if (!seen.has(t)) {
        seen.add(t);
        out.push(t);
      }
    }
    return out;
  }

  function spaceDigits(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function commaNum(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "");
  }

  // ---------------------------------------------------------------------------
  // 4. 香港繁體中文大數讀寫、銀行大寫、羅馬數字轉換
  // ---------------------------------------------------------------------------
  const ZH_DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  const ZH_UNITS = ["", "十", "百", "千"];
  const BANK_DIGITS = ["零", "壹", "貳", "參", "肆", "伍", "陸", "柒", "捌", "玖"];
  const BANK_UNITS = ["", "拾", "佰", "仟"];

  function readSection(num, digits, units) {
    if (num === 0) return "";
    let str = "";
    let zeroFlag = false;
    const parts = [
      Math.floor(num / 1000) % 10,
      Math.floor(num / 100) % 10,
      Math.floor(num / 10) % 10,
      num % 10
    ];
    for (let i = 0; i < 4; i++) {
      const d = parts[i];
      const u = units[3 - i];
      if (d === 0) {
        if (str.length > 0) zeroFlag = true;
      } else {
        if (zeroFlag) {
          str += digits[0];
          zeroFlag = false;
        }
        str += digits[d] + u;
      }
    }
    return str;
  }

  function toChineseRead(n, useBank) {
    const digits = useBank ? BANK_DIGITS : ZH_DIGITS;
    const units = useBank ? BANK_UNITS : ZH_UNITS;
    if (n === 0) return digits[0];
    const yi = Math.floor(n / 100000000);
    const wan = Math.floor((n % 100000000) / 10000);
    const ge = n % 10000;
    let out = "";
    if (yi > 0) {
      out += readSection(yi, digits, units) + "億";
    }
    if (wan > 0) {
      if (yi > 0 && wan < 1000) out += digits[0];
      out += readSection(wan, digits, units) + "萬";
    }
    if (ge > 0) {
      if ((yi > 0 || wan > 0) && ge < 1000) {
        out += digits[0];
      }
      out += readSection(ge, digits, units);
    }
    if (!useBank && out.startsWith("一十")) {
      out = out.slice(1);
    }
    return out;
  }

  function toBankUpper(n) {
    return toChineseRead(n, true);
  }

  const PLACE_NAMES = ["個位", "十位", "百位", "千位", "萬位", "十萬位", "百萬位", "千萬位", "億位"];

  const ROMAN_PAIRS = [
    ["M", 1000],
    ["CM", 900],
    ["D", 500],
    ["CD", 400],
    ["C", 100],
    ["XC", 90],
    ["L", 50],
    ["XL", 40],
    ["X", 10],
    ["IX", 9],
    ["V", 5],
    ["IV", 4],
    ["I", 1]
  ];

  function toRoman(num) {
    let n = num;
    let out = "";
    for (const [sym, val] of ROMAN_PAIRS) {
      while (n >= val) {
        out += sym;
        n -= val;
      }
    }
    return out;
  }

  function romanPlaceHint(sym, val) {
    const map = {
      M: "M = 1000",
      MM: "1000 + 1000 = 2000",
      CM: "C 在 M 左邊：1000 - 100 = 900",
      D: "D 代表 500",
      DC: "500 + 100 = 600",
      DCC: "500 + 100 + 100 = 700",
      DCCC: "500 + 300 = 800",
      CD: "C 在 D 左邊：500 - 100 = 400",
      C: "C 代表 100",
      CC: "100 + 100 = 200",
      CCC: "100 + 100 + 100 = 300",
      XC: "X 在 C 左邊：100 - 10 = 90",
      L: "L 代表 50",
      LX: "50 + 10 = 60",
      LXX: "50 + 10 + 10 = 70",
      LXXX: "50 + 30 = 80",
      XL: "X 在 L 左邊：50 - 10 = 40",
      X: "X 代表 10",
      XX: "10 + 10 = 20",
      XXX: "10 + 10 + 10 = 30",
      IX: "I 在 X 左邊：10 - 1 = 9",
      V: "V 代表 5",
      VI: "5 + 1 = 6",
      VII: "5 + 1 + 1 = 7",
      VIII: "5 + 1 + 1 + 1 = 8",
      IV: "I 在 V 左邊：5 - 1 = 4",
      I: "I 代表 1",
      II: "1 + 1 = 2",
      III: "1 + 1 + 1 = 3"
    };
    return map[sym] || `${sym} = ${val}`;
  }

  function romanToBlocks(num) {
    const places = [
      { div: 1000, label: 1000 },
      { div: 100, label: 100 },
      { div: 10, label: 10 },
      { div: 1, label: 1 }
    ];
    const blocks = [];
    for (const p of places) {
      const digit = Math.floor(num / p.div) % 10;
      if (digit > 0) {
        const val = digit * p.div;
        const sym = toRoman(val);
        blocks.push({ symbol: sym, value: val, hint: romanPlaceHint(sym, val) });
      }
    }
    return blocks;
  }

  const NAMES = ["小明", "小華", "樂兒", "嘉豪", "詠琳", "俊宇", "思思", "子軒", "浩然", "美儀"];
  const VARS = ["a", "b", "c", "h", "k", "m", "n", "p", "w", "x", "y"];

  // ---------------------------------------------------------------------------
  // 5. 各課題題型生成器（110 題型）
  // ---------------------------------------------------------------------------
  const GENERATORS = Object.create(null);

  // ======================== 5N3 分數乘法 (fm_01–fm_10) ========================
  GENERATORS.fm_01 = function () {
    const configs = [
      { r: 3, tr: 2, c: 4, tc: 3 },
      { r: 3, tr: 1, c: 4, tc: 2 },
      { r: 3, tr: 2, c: 5, tc: 3 },
      { r: 2, tr: 1, c: 4, tc: 3 },
      { r: 4, tr: 3, c: 5, tc: 2 },
      { r: 3, tr: 2, c: 4, tc: 1 },
      { r: 4, tr: 3, c: 3, tc: 2 },
      { r: 5, tr: 2, c: 4, tc: 3 },
      { r: 5, tr: 4, c: 4, tc: 3 },
      { r: 2, tr: 1, c: 5, tc: 4 }
    ];
    const cfg = pick(configs);
    const labelA = `${cfg.tr}/${cfg.r}`;
    const labelB = `${cfg.tc}/${cfg.c}`;
    const rawNum = cfg.tr * cfg.tc;
    const rawDen = cfg.r * cfg.c;
    const ansF = F(rawNum, rawDen);
    const ans = fToStr(ansF);
    const unreduced = `${rawNum}/${rawDen}`;
    const addErr = fToStr(F(cfg.tr + cfg.tc, cfg.r + cfg.c));
    const cm = unreduced !== ans ? unreduced : addErr !== ans ? addErr : fToStr(F(rawNum + 1, rawDen));
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "", [addErr, `${rawNum + 1}/${rawDen}`, fToStr(F(rawNum, cfg.r))]));
    if (!opts) return null;
    return {
      sig: `${labelA}x${labelB}`,
      paintConfig: { rows: cfg.r, cols: cfg.c, targetRows: cfg.tr, targetCols: cfg.tc, labelA, labelB },
      question: `先點擊下方按鈕塗色，觀察重疊綠色部分，再發射 ${labelA} × ${labelB} 嘅最簡答案！`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: cm === unreduced
        ? `計到重疊 ${rawNum}/${rawDen} 啱晒概念，但記得「約至最簡」！分子分母同時除以最大公因數 ${gcd(rawNum, rawDen)} 就會得到 ${ans}！`
        : `分數乘法係「分子 × 分子、分母 × 分母」，唔可以加起來！重疊綠色有 ${rawNum} 格（共 ${rawDen} 格），約簡後係 ${ans}！`,
      hintSteps: [
        `步驟 1：橫向塗滿 ${labelA}，縱向塗滿 ${labelB}，數一數總共有 ${cfg.r} × ${cfg.c} = ${rawDen} 格。`,
        `步驟 2：兩種顏色重疊嘅綠色格數係 ${cfg.tr} × ${cfg.tc} = ${rawNum} 格，即 ${rawNum}/${rawDen} 。`,
        `步驟 3：分子分母同時除以 ${gcd(rawNum, rawDen)} 約至最簡，答案係 ${ans} 。`
      ]
    };
  };

  function buildTwoPairSlashVariant() {
    const pools = [
      { n1: 4, d1: 9, n2: 3, d2: 10 },
      { n1: 5, d1: 12, n2: 8, d2: 15 },
      { n1: 6, d1: 25, n2: 10, d2: 9 },
      { n1: 4, d1: 15, n2: 9, d2: 14 },
      { n1: 8, d1: 21, n2: 7, d2: 12 },
      { n1: 5, d1: 18, n2: 6, d2: 25 },
      { n1: 6, d1: 14, n2: 7, d2: 15 },
      { n1: 9, d1: 20, n2: 8, d2: 15 },
      { n1: 10, d1: 21, n2: 7, d2: 16 },
      { n1: 3, d1: 14, n2: 7, d2: 12 },
      { n1: 9, d1: 16, n2: 4, d2: 15 },
      { n1: 6, d1: 35, n2: 14, d2: 9 }
    ];
    const p = pick(pools);
    const g1 = gcd(p.n1, p.d2);
    const g2 = gcd(p.n2, p.d1);
    const nn1 = p.n1 / g1;
    const nd2 = p.d2 / g1;
    const nn2 = p.n2 / g2;
    const nd1 = p.d1 / g2;
    const ansF = F(nn1 * nn2, nd1 * nd2);
    const ans = fToStr(ansF);
    const unred = `${nn1 * nn2}/${nd1 * nd2}`;
    const rawUnred = `${p.n1 * p.n2}/${p.d1 * p.d2}`;
    const cm = rawUnred !== ans ? rawUnred : unred !== ans ? unred : fToStr(F(nn1 + nn2, nd1 + nd2));
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "", [
      fToStr(F(nn1 * nn2, nd1 * p.d2)),
      fToStr(F(nn1 * p.n2, nd1 * nd2)),
      `${nn1 * nn2}/${nd1 + nd2}`
    ]));
    if (!opts) return null;
    return {
      sig: `${p.n1}/${p.d1}x${p.n2}/${p.d2}`,
      slashConfig: {
        fractions: [{ num: p.n1, den: p.d1 }, { num: p.n2, den: p.d2 }],
        pairs: [
          { pairId: "p1", newNum: nn1, newDen: nd2 },
          { pairId: "p2", newNum: nn2, newDen: nd1 }
        ],
        bubbleMap: {
          f0_num: { pairId: "p1", reduced: nn1 },
          f1_den: { pairId: "p1", reduced: nd2 },
          f1_num: { pairId: "p2", reduced: nn2 },
          f0_den: { pairId: "p2", reduced: nd1 }
        }
      },
      question: `計算 ${p.n1}/${p.d1} × ${p.n2}/${p.d2} ：先點擊可約簡嘅分子分母氣泡揮劍斬擊，再發射最簡答案！`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: cm === rawUnred
        ? `雖然數值相等，但 ${rawUnred} 未約至最簡！先交叉約簡再乘，就會得 ${ans}！`
        : `交叉約簡後係 ${nn1}/${nd1} × ${nn2}/${nd2} ，分子乘分子、分母乘分母（如有公因數再約簡），答案係 ${ans}！`,
      hintSteps: [
        `步驟 1：${p.n1} 同 ${p.d2} 同除以 ${g1}，變成 ${nn1} 同 ${nd2} 。`,
        `步驟 2：${p.n2} 同 ${p.d1} 同除以 ${g2}，變成 ${nn2} 同 ${nd1} 。`,
        `步驟 3：相乘並約至最簡：${nn1}/${nd1} × ${nn2}/${nd2} = ${ans} 。`
      ]
    };
  }

  GENERATORS.fm_02 = buildTwoPairSlashVariant;
  GENERATORS.fm_07 = buildTwoPairSlashVariant;

  GENERATORS.fm_03 = function () {
    const pools = [
      { w: 12, n: 3, d: 8 },
      { w: 10, n: 3, d: 4 },
      { w: 14, n: 5, d: 6 },
      { w: 15, n: 2, d: 9 },
      { w: 16, n: 5, d: 12 },
      { w: 9, n: 5, d: 6 },
      { w: 18, n: 5, d: 12 },
      { w: 20, n: 3, d: 8 },
      { w: 14, n: 3, d: 4 }
    ];
    const p = pick(pools);
    const g = gcd(p.w, p.d);
    const nw = p.w / g;
    const nd = p.d / g;
    const ansF = F(nw * p.n, nd);
    const ans = fToStr(ansF);
    const cm = fToStr(F(nw, nd * p.n)); // 錯把整數乘落分母
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "", [
      `${nw * p.n}/${nd}`,
      fToStr(F(nw * p.n + 1, nd)),
      fToStr(F(p.w * p.n, p.d + 1))
    ]));
    if (!opts) return null;
    return {
      sig: `${p.w}x${p.n}/${p.d}`,
      slashConfig: {
        fractions: [{ num: p.w, den: 1 }, { num: p.n, den: p.d }],
        pairs: [{ pairId: "p1", newNum: nw, newDen: nd }],
        bubbleMap: {
          f0_num: { pairId: "p1", reduced: nw },
          f1_den: { pairId: "p1", reduced: nd }
        }
      },
      question: `計算 ${p.w} × ${p.n}/${p.d} ：先將 ${p.w} 同 ${p.d} 進行約簡斬擊，再選出最簡帶分數！`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `整數 ${p.w} 其實係 ${p.w}/1 ，要跟分母 ${p.d} 約簡，絕對唔可以乘落分母度！約簡後計算 ${nw} × ${p.n}/${nd} = ${ans} 。`,
      hintSteps: [
        `步驟 1：把 ${p.w} 睇成 ${p.w}/1 ，同分母 ${p.d} 同時除以 ${g}，變成 ${nw} 同 ${nd} 。`,
        `步驟 2：分子相乘得 ${nw * p.n}/${nd} ，再化為最簡帶分數或整數：${ans} 。`
      ]
    };
  };

  GENERATORS.fm_04 = function () {
    const pools = [
      [[2, 1, 4], [1, 1, 3]],
      [[1, 1, 2], [2, 2, 3]],
      [[1, 2, 3], [2, 1, 10]],
      [[2, 1, 2], [1, 2, 5]],
      [[1, 3, 4], [1, 1, 7]],
      [[2, 2, 5], [1, 1, 4]],
      [[1, 1, 5], [1, 2, 3]],
      [[3, 1, 3], [1, 1, 2]],
      [[1, 3, 5], [2, 1, 4]],
      [[2, 1, 3], [1, 2, 7]]
    ];
    const [m1, m2] = pick(pools);
    const f1 = fFromMixed(...m1);
    const f2 = fFromMixed(...m2);
    const ansF = fMul(f1, f2);
    const ans = fToStr(ansF);
    const wrongWholeMul = fAdd(F(m1[0] * m2[0], 1), fMul(F(m1[1], m1[2]), F(m2[1], m2[2])));
    const cm = fToStr(wrongWholeMul);
    const s1 = fToStr(f1);
    const s2 = fToStr(f2);
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "", [
      fToStr(F(ansF.n + 1, ansF.d)),
      fToStr(fMul(F(f1.n, f1.d), F(m2[0], 1))),
      fToStr(fAdd(f1, f2))
    ]));
    if (!opts) return null;
    return {
      sig: `${s1}x${s2}`,
      question: `速攻挑戰！計算 ${s1} × ${s2} 嘅最簡結果：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `中伏啦！帶分數相乘絕唔可以「整數乘整數、分數乘分數」！一定要先變假分數：${f1.n}/${f1.d} × ${f2.n}/${f2.d} = ${ans} 。`,
      hintSteps: [
        `步驟 1：先將帶分數轉為假分數：${s1} = ${f1.n}/${f1.d} ， ${s2} = ${f2.n}/${f2.d} 。`,
        `步驟 2：分子分母交叉約簡後相乘，答案係 ${ans} 。`
      ]
    };
  };

  GENERATORS.fm_05 = function () {
    const scenarios = [
      { item: "一瓶果汁", verb: "飲了", unit: "升" },
      { item: "一盒鮮奶", verb: "飲了", unit: "升" },
      { item: "一條絲帶", verb: "用去了", unit: "米" },
      { item: "一袋麵粉", verb: "用去了", unit: "公斤" }
    ];
    const pools = [
      { tot: [1, 3, 5], used: [3, 8] },
      { tot: [2, 2, 5], used: [3, 4] },
      { tot: [1, 4, 5], used: [2, 3] },
      { tot: [2, 1, 2], used: [2, 5] },
      { tot: [3, 1, 3], used: [2, 5] },
      { tot: [2, 1, 4], used: [1, 3] },
      { tot: [1, 1, 2], used: [1, 3] },
      { tot: [2, 4, 5], used: [5, 7] }
    ];
    const sc = pick(scenarios);
    const name = pick(NAMES);
    const p = pick(pools);
    const totF = fFromMixed(...p.tot);
    const usedFracF = F(...p.used);
    const usedAmt = fMul(totF, usedFracF);
    const remFracF = fSub(F(1, 1), usedFracF);
    const ansF = fMul(totF, remFracF);
    const ans = fUnit(ansF, sc.unit);
    const cm = fUnit(usedAmt, sc.unit);
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, sc.unit, [
      fUnit(fSub(totF, usedFracF), sc.unit),
      fUnit(remFracF, sc.unit)
    ]));
    if (!opts) return null;
    return {
      sig: `${sc.item}-${fToStr(totF)}-${fToStr(usedFracF)}`,
      question: `${sc.item}有 ${fToStr(totF)} ${sc.unit}，${name}${sc.verb}它的 ${fToStr(usedFracF)}，還餘下多少${sc.unit}？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `${cm} 係「${sc.verb}」嘅份量！題目問「還餘下」，應該先計餘下比例 1 - ${fToStr(usedFracF)} = ${fToStr(remFracF)} ，再乘返總量 ${fToStr(totF)} ，得 ${ans} 。`,
      hintSteps: [
        `步驟 1：${sc.verb} ${fToStr(usedFracF)}，即餘下 1 - ${fToStr(usedFracF)} = ${fToStr(remFracF)} 。`,
        `步驟 2：${fToStr(totF)} × ${fToStr(remFracF)} = ${fToStr(ansF)} ，所以還餘下 ${ans} 。`
      ]
    };
  };

  GENERATORS.fm_06 = function () {
    const objs = ["畫紙", "木板", "海報", "桌面", "布料"];
    const pools = [
      { l: [2, 2, 5], r: [5, 6] },
      { l: [3, 1, 2], r: [4, 7] },
      { l: [2, 1, 2], r: [3, 5] },
      { l: [2, 1, 4], r: [2, 3] },
      { l: [3, 1, 3], r: [3, 5] },
      { l: [4, 1, 2], r: [2, 3] },
      { l: [2, 4, 5], r: [5, 7] },
      { l: [3, 3, 5], r: [5, 9] }
    ];
    const obj = pick(objs);
    const p = pick(pools);
    const lenF = fFromMixed(...p.l);
    const ratioF = F(...p.r);
    const widF = fMul(lenF, ratioF);
    const areaF = fMul(lenF, widF);
    const ans = fUnit(areaF, "平方米");
    const cm = fUnit(widF, "平方米");
    const opts = makeOptions(ans, cm, makeFracDistractors(areaF, "平方米", [
      fUnit(fMul(lenF, ratioF), "平方米"),
      fUnit(fMul(F(2, 1), fAdd(lenF, widF)), "平方米"),
      fUnit(fAdd(lenF, widF), "平方米")
    ]));
    if (!opts) return null;
    return {
      sig: `${obj}-${fToStr(lenF)}-${fToStr(ratioF)}`,
      question: `一張長方形${obj}長 ${fToStr(lenF)} 米，闊是長的 ${fToStr(ratioF)}，這張${obj}的面積是多少平方米？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `${fToStr(widF)} 米只係「闊度」，未乘返長度！長方形面積 ＝ 長 × 闊 ＝ ${fToStr(lenF)} × ${fToStr(widF)} = ${ans} 。`,
      hintSteps: [
        `步驟 1：先求闊度：${fToStr(lenF)} × ${fToStr(ratioF)} = ${fToStr(widF)} 米。`,
        `步驟 2：再求面積：${fToStr(lenF)} × ${fToStr(widF)} = ${ans} 。`
      ]
    };
  };

  GENERATORS.fm_08 = function () {
    const pools = [
      [[3, 4], [8, 9], [3, 5]],
      [[2, 3], [9, 10], [5, 6]],
      [[4, 5], [5, 8], [3, 4]],
      [[3, 5], [10, 9], [3, 4]],
      [[5, 6], [4, 15], [9, 10]],
      [[2, 5], [15, 8], [4, 9]],
      [[7, 8], [4, 21], [3, 5]],
      [[3, 7], [14, 15], [5, 8]]
    ];
    const [a, b, c] = pick(pools);
    const fa = F(...a);
    const fb = F(...b);
    const fc = F(...c);
    const ansF = fMul(fMul(fa, fb), fc);
    const ans = fToStr(ansF);
    const cm = fToStr(F(a[0] * b[0] * c[0], a[1] * b[1] * c[1] / gcd(a[0], b[1])));
    const opts = makeOptions(ans, cm === ans ? fToStr(fAdd(ansF, F(1, 5))) : cm, makeFracDistractors(ansF, "", [
      fToStr(fMul(fa, fb)),
      fToStr(F(ansF.d, ansF.n))
    ]));
    if (!opts) return null;
    return {
      sig: `${fToStr(fa)}x${fToStr(fb)}x${fToStr(fc)}`,
      question: `計算 ${fToStr(fa)} × ${fToStr(fb)} × ${fToStr(fc)} （答案約至最簡）：`,
      options: opts,
      answer: ans,
      commonMistake: cm === ans ? fToStr(fAdd(ansF, F(1, 5))) : cm,
      mistakeFeedback: `三個分數連乘一樣可以一次過交叉約簡！分子分母先約清所有公因數，最後結果係 ${ans} 。`,
      hintSteps: [
        `步驟 1：寫成 ${a[0]}/${a[1]} × ${b[0]}/${b[1]} × ${c[0]}/${c[1]} ，尋找可互相約簡嘅上下數。`,
        `步驟 2：先計頭兩個分數得 ${fToStr(fMul(fa, fb))} ，再乘 ${fToStr(fc)} = ${ans} 。`
      ]
    };
  };

  GENERATORS.fm_09 = function () {
    const items = [
      { item: "麵粉", bag: "包", verb: "烘焙班買了", unit: "公斤" },
      { item: "大米", bag: "袋", verb: "餐廳購入", unit: "公斤" },
      { item: "蘋果汁", bag: "瓶", verb: "派對買了", unit: "升" },
      { item: "絲帶", bag: "卷", verb: "美勞室買了", unit: "米" }
    ];
    const pools = [
      { m: [1, 3, 4], n: 6 },
      { m: [1, 2, 3], n: 9 },
      { m: [2, 1, 4], n: 6 },
      { m: [1, 3, 5], n: 5 },
      { m: [2, 1, 6], n: 4 },
      { m: [1, 5, 6], n: 4 },
      { m: [1, 2, 5], n: 10 },
      { m: [2, 3, 4], n: 6 }
    ];
    const it = pick(items);
    const p = pick(pools);
    const wF = fFromMixed(...p.m);
    const ansF = fMul(wF, F(p.n, 1));
    const ans = fUnit(ansF, it.unit);
    const cm = fUnit(fAdd(F(p.m[0] * p.n, 1), F(p.m[1], p.m[2])), it.unit);
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, it.unit, [
      fUnit(fAdd(wF, F(p.n, 1)), it.unit),
      fUnit(fMul(F(p.m[0], 1), F(p.n, 1)), it.unit)
    ]));
    if (!opts) return null;
    return {
      sig: `${it.item}-${fToStr(wF)}-${p.n}`,
      question: `每${it.bag}${it.item}重 ${fToStr(wF)} ${it.unit}，${it.verb} ${p.n} ${it.bag}，共重多少${it.unit}？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `記得唔只整數部分乘 ${p.n}，分數部分 ${p.m[1]}/${p.m[2]} 都要乘 ${p.n}！轉成假分數 ${wF.n}/${wF.d} × ${p.n} = ${ans} 。`,
      hintSteps: [
        `步驟 1：${fToStr(wF)} 化為假分數係 ${wF.n}/${wF.d} 。`,
        `步驟 2：${wF.n}/${wF.d} × ${p.n} 約簡後等於 ${ans} 。`
      ]
    };
  };

  GENERATORS.fm_10 = function () {
    const pools = [
      { tot: [3, 1, 3], u1: [2, 5], u2: [1, 4] },
      { tot: [4, 1, 2], u1: [1, 3], u2: [1, 4] },
      { tot: [2, 2, 3], u1: [1, 4], u2: [1, 2] },
      { tot: [5, 1, 3], u1: [3, 8], u2: [1, 5] },
      { tot: [3, 3, 5], u1: [1, 3], u2: [1, 4] },
      { tot: [4, 2, 3], u1: [2, 7], u2: [3, 5] }
    ];
    const p = pick(pools);
    const totF = fFromMixed(...p.tot);
    const u1F = F(...p.u1);
    const u2F = F(...p.u2);
    const remAfter1 = fMul(totF, fSub(F(1, 1), u1F));
    const ansF = fMul(remAfter1, u2F);
    const cmF = fMul(totF, u2F);
    const ans = fUnit(ansF, "米");
    const cm = fUnit(cmF, "米");
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "米", [
      fUnit(remAfter1, "米"),
      fUnit(fMul(totF, u1F), "米")
    ]));
    if (!opts) return null;
    return {
      sig: `${fToStr(totF)}-${fToStr(u1F)}-${fToStr(u2F)}`,
      question: `一條絲帶長 ${fToStr(totF)} 米，包裝禮物用去這條絲帶的 ${fToStr(u1F)}，再剪去「餘下」的 ${fToStr(u2F)} 做蝴蝶結，做蝴蝶結用去多少米？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `小心關鍵字「餘下的」！${cm} 係直接用全長乘 ${fToStr(u2F)}；應該先求第一次用完後餘下 ${fToStr(remAfter1)} 米，再乘 ${fToStr(u2F)} 得 ${ans} 。`,
      hintSteps: [
        `步驟 1：第一次用去 ${fToStr(u1F)}，餘下 ${fToStr(totF)} × ${fToStr(fSub(F(1, 1), u1F))} = ${fToStr(remAfter1)} 米。`,
        `步驟 2：再取「餘下的」${fToStr(u2F)}：${fToStr(remAfter1)} × ${fToStr(u2F)} = ${ans} 。`
      ]
    };
  };

  // ======================== 5A1 代數初步 (alg_01–alg_10) ========================
  GENERATORS.alg_01 = function () {
    const v = pick(VARS);
    const k = randInt(2, 9);
    const ans = `${k}${v}`;
    const cm = `${v}${k}`;
    const opts = makeOptions(ans, cm, [`${k} + ${v}`, `${v} × ${k}`, `${k + 1}${v}`]);
    if (!opts) return null;
    return {
      sig: `${v}x${k}`,
      algebraConfig: {
        instruction: `點擊下方卡牌，按正確簡寫順序組裝 ${v} × ${k} 嘅代數式：`,
        tokens: shuffle([String(k), v, "×", "1"]),
        targetTokens: [String(k), v],
        joinWith: ""
      },
      question: `化簡代數式 ${v} × ${k} ：先用下方卡牌組裝正確簡寫，再發射答案！`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `代數乘法簡寫規矩：「數字寫前，字母寫後，省去乘號」！所以 ${v} × ${k} 寫作 ${ans} ，唔好寫成 ${cm} 。`,
      hintSteps: [
        `步驟 1：乘號「×」可以省略不寫。`,
        `步驟 2：數字 ${k} 必須放在英文字母 ${v} 前面，即 ${ans} 。`
      ]
    };
  };

  GENERATORS.alg_02 = function () {
    const v = pick(VARS);
    const opts = makeOptions(v, `1${v}`, [`${v}1`, "1", `${v} + 1`]);
    if (!opts) return null;
    return {
      sig: `1x${v}`,
      question: `化簡代數式 1 × ${v} 的正確結果是：`,
      options: opts,
      answer: v,
      commonMistake: `1${v}`,
      mistakeFeedback: `當係數係 1 時，數字「1」同乘號都要省略！1 × ${v} 直接寫作 ${v} 就最簡潔。`,
      hintSteps: [
        `步驟 1：任何數乘以 1 都等於自己。`,
        `步驟 2：代數簡寫中「1」需要隱藏，所以寫成 ${v} 。`
      ]
    };
  };

  GENERATORS.alg_03 = function () {
    const v = pick(VARS);
    const d = randInt(2, 9);
    const ans = `${v}/${d}`;
    const cm = `${d}/${v}`;
    const opts = makeOptions(ans, cm, [`${d}${v}`, `${v} - ${d}`, `${v} + ${d}`]);
    if (!opts) return null;
    return {
      sig: `${v}/${d}`,
      algebraConfig: {
        instruction: `點擊卡牌拼出「被除數 ${v} 在分子、除數 ${d} 在分母」嘅直式分數組合：`,
        tokens: shuffle([v, "÷", String(d), "×"]),
        targetTokens: [v, "÷", String(d)],
        joinWith: " ",
        previewFraction: { num: v, den: String(d) }
      },
      question: `化簡代數式 ${v} ÷ ${d} ：先組合運算順序，再選出正確直式分數！`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `千祈唔好調轉分子同分母！口訣「被除數喺上，除數喺下」，${v} ÷ ${d} = ${ans} 。`,
      hintSteps: [
        `步驟 1：除號「÷」化成分數線，左邊被除數 ${v} 放上面（分子）。`,
        `步驟 2：右邊除數 ${d} 放下面（分母），所以寫成 ${ans} 。`
      ]
    };
  };

  GENERATORS.alg_04 = function () {
    const v = pick(VARS);
    const k = randInt(3, 18);
    const name = pick(NAMES);
    const sc = pick([
      { item: "郵票", unit: "枚", who: "爸爸", verb: "再送給他" },
      { item: "貼紙", unit: "張", who: "老師", verb: "再獎勵給他" },
      { item: "彈珠", unit: "粒", who: "哥哥", verb: "再分給他" },
      { item: "積分卡", unit: "張", who: "媽媽", verb: "再給予他" }
    ]);
    const ans = `${v} + ${k}`;
    const cm = `${k}${v}`;
    const opts = makeOptions(ans, cm, [`${v} - ${k}`, `${v}/${k}`, `${k} - ${v}`]);
    if (!opts) return null;
    return {
      sig: `${v}+${k}-${sc.item}`,
      algebraConfig: {
        instruction: `點擊卡牌，將題目關鍵詞組裝成${name}現有${sc.item}嘅代數式：`,
        tokens: shuffle([v, "+", String(k), "×", "-"]),
        targetTokens: [v, "+", String(k)],
        joinWith: " "
      },
      question: `${name}原有 ${v} ${sc.unit}${sc.item}，${sc.who}${sc.verb} ${k} ${sc.unit}，${name}現有${sc.item}多少${sc.unit}？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `「${sc.verb}」代表增加，要用加法「+」，唔係乘法！所以係 ${ans} 。`,
      hintSteps: [
        `步驟 1：原本有 ${v} ${sc.unit}，增加 ${k} ${sc.unit}要用加法。`,
        `步驟 2：組成代數式 ${ans} 。`
      ]
    };
  };

  GENERATORS.alg_05 = function () {
    const v = pick(VARS);
    const k = randInt(2, 9);
    const pair = pick([
      ["妹妹", "弟弟"],
      ["哥哥", "妹妹"],
      ["表姐", "表弟"],
      ["姐姐", "小明"]
    ]);
    const ans = `${v} - ${k}`;
    const cm = `${k} - ${v}`;
    const opts = makeOptions(ans, cm, [`${v} + ${k}`, `${k}${v}`, `${v}/${k}`]);
    if (!opts) return null;
    return {
      sig: `${v}-${k}-${pair[1]}`,
      algebraConfig: {
        instruction: `點擊卡牌組裝${pair[1]}今年歲數嘅正確順序：`,
        tokens: shuffle([v, "-", String(k), "+"]),
        targetTokens: [v, "-", String(k)],
        joinWith: " "
      },
      question: `${pair[0]}今年 ${v} 歲，${pair[1]}比${pair[0]}小 ${k} 歲，${pair[1]}今年多少歲？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `減法唔可以隨便調轉！${pair[0]}年紀較大（${v}），要「大減小」先搵到${pair[1]}歲數：${ans} 。`,
      hintSteps: [
        `步驟 1：比 ${v} 小 ${k}，即從 ${v} 減去 ${k}。`,
        `步驟 2：正確代數式係 ${ans} 。`
      ]
    };
  };

  GENERATORS.alg_06 = function () {
    const v = pick(VARS);
    const paid = pick([20, 50, 100]);
    const item = pick(["水果", "文具", "麵包", "圖書"]);
    const ans = `${paid} - ${v}`;
    const cm = `${v} - ${paid}`;
    const opts = makeOptions(ans, cm, [`${paid} + ${v}`, `${paid}${v}`, `${paid}/${v}`]);
    if (!opts) return null;
    return {
      sig: `${paid}-${v}-${item}`,
      question: `媽媽帶了 ${paid} 元到超級市場，買${item}用去 ${v} 元，還餘下多少元？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `餘下金額 ＝ 原本帶嘅錢 － 用去嘅錢！唔可以寫成 ${cm} ，正確係 ${ans} 。`,
      hintSteps: [
        `步驟 1：原本有 ${paid} 元，用去 ${v} 元。`,
        `步驟 2：用「原本 － 用去」，答案係 ${ans} 。`
      ]
    };
  };

  GENERATORS.alg_07 = function () {
    const v = pick(VARS);
    const a = randInt(2, 6);
    const xVal = randInt(3, 9);
    const b = randInt(2, 9);
    const op = Math.random() < 0.5 ? "+" : "-";
    const ansNum = op === "+" ? a * xVal + b : a * xVal - b;
    const cmNum = op === "+" ? a + xVal + b : Math.max(1, a + xVal - b);
    const ans = String(ansNum);
    const cm = String(cmNum);
    const opts = makeOptions(ans, cm, makeNumericDistractors(ansNum, "", [a, -a, b, 2, -2, 10]));
    if (!opts) return null;
    return {
      sig: `${a}${v}${op}${b}@${xVal}`,
      question: `當 ${v} = ${xVal} 時，代數式 ${a}${v} ${op} ${b} 的值是多少？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `${a}${v} 代表「${a} × ${v}」，唔係 ${a} + ${v} ！代入 ${v} = ${xVal} ：${a} × ${xVal} ${op} ${b} = ${a * xVal} ${op} ${b} = ${ans} 。`,
      hintSteps: [
        `步驟 1：先算乘法：${a}${v} = ${a} × ${xVal} = ${a * xVal} 。`,
        `步驟 2：再做${op === "+" ? "加" : "減"}法：${a * xVal} ${op} ${b} = ${ans} 。`
      ]
    };
  };

  GENERATORS.alg_08 = function () {
    const v = pick(VARS);
    const d = pick([2, 3, 4, 5, 6]);
    const q = randInt(4, 9);
    const val = d * q;
    const sub = randInt(1, q - 1);
    const ansNum = q - sub;
    const cmNum = q + sub;
    const opts = makeOptions(String(ansNum), String(cmNum), makeNumericDistractors(ansNum, "", [1, -1, 2, 3, 4]));
    if (!opts) return null;
    return {
      sig: `${v}/${d}-${sub}@${val}`,
      question: `當 ${v} = ${val} 時，代數式 ${v}/${d} - ${sub} 的值是多少？`,
      options: opts,
      answer: String(ansNum),
      commonMistake: String(cmNum),
      mistakeFeedback: `記得睇清減號「-」！先算 ${val} ÷ ${d} = ${q} ，再「減」${sub} 得 ${ansNum} 。`,
      hintSteps: [
        `步驟 1：將 ${v} = ${val} 代入分子：${val}/${d} = ${q} 。`,
        `步驟 2：再減去 ${sub}：${q} - ${sub} = ${ansNum} 。`
      ]
    };
  };

  GENERATORS.alg_09 = function () {
    const v = pick(VARS);
    const item = pick(["原子筆", "螢光筆", "記事簿", "橡皮擦", "果汁"]);
    const qty = randInt(3, 8);
    const paid = pick([50, 100, 200]);
    const ans = `${paid} - ${qty}${v}`;
    const cm = `${qty}${v} - ${paid}`;
    const opts = makeOptions(ans, cm, [`${paid} + ${qty}${v}`, `${paid} - ${v}`, `(${paid} - ${v})${qty}`]);
    if (!opts) return null;
    return {
      sig: `${paid}-${qty}${v}-${item}`,
      algebraConfig: {
        instruction: `點擊卡牌，先拼出付 ${paid} 元買 ${qty} 件貨後「應找回」嘅兩步代數式：`,
        tokens: shuffle([String(paid), "-", `${qty}${v}`, "+", v]),
        targetTokens: [String(paid), "-", `${qty}${v}`],
        joinWith: " "
      },
      question: `每件${item}售 ${v} 元，買 ${qty} 件並付出一張 ${paid} 元紙幣，應找回多少元？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `找贖必須用「付出嘅錢 － 總共使咗嘅錢」，唔係倒轉！所以正確係 ${ans} 。`,
      hintSteps: [
        `步驟 1：買 ${qty} 件共需 ${qty}${v} 元。`,
        `步驟 2：付出 ${paid} 元，找回 ${ans} 元。`
      ]
    };
  };

  GENERATORS.alg_10 = function () {
    const v = pick(VARS);
    const sub = pick([10, 15, 20, 25, 30, 12]);
    const div = randInt(3, 6);
    const sc = pick([
      { box: "一包糖果", unit: "克", verb: "吃去", people: "小朋友" },
      { box: "一袋餅乾", unit: "塊", verb: "分出", people: "同學" },
      { box: "一盒朱古力", unit: "粒", verb: "送出", people: "好友" }
    ]);
    const ans = `(${v} - ${sub})/${div}`;
    const cm = `${v} - ${sub}/${div}`;
    const opts = makeOptions(ans, cm, [`(${v} + ${sub})/${div}`, `${div}/(${v} - ${sub})`, `${v}/${div} - ${sub}`]);
    if (!opts) return null;
    return {
      sig: `(${v}-${sub})/${div}-${sc.box}`,
      algebraConfig: {
        instruction: `點擊卡牌，組裝「先減 ${sub} ${sc.unit}，再整個餘數除以 ${div}」嘅算式：`,
        tokens: shuffle([`(${v} - ${sub})`, "÷", String(div), v, "-"]),
        targetTokens: [`(${v} - ${sub})`, "÷", String(div)],
        joinWith: " ",
        previewFraction: { num: `${v} - ${sub}`, den: String(div) }
      },
      question: `把${sc.box}（原有 ${v} ${sc.unit}）${sc.verb} ${sub} ${sc.unit}後，餘下的平均分給 ${div} 位${sc.people}，每位分得多少${sc.unit}？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `先減後除一定要將「${v} - ${sub}」整體放喺分子（或加括號）！寫成 ${cm} 會變成淨係除 ${sub} ！`,
      hintSteps: [
        `步驟 1：${sc.verb} ${sub} ${sc.unit}後餘下 (${v} - ${sub}) ${sc.unit}。`,
        `步驟 2：整個餘數除以 ${div}，寫成直式分數：${ans} 。`
      ]
    };
  };

  // ======================== 5D1 複合棒形圖 (bc_01–bc_10) ========================
  GENERATORS.bc_01 = function () {
    const theme = pick([
      { title: "嘉年華會首兩星期機動遊戲載客人次", unit: "人次", cat1: "海盜船", cat2: "過山車", s1: "第一星期", s2: "第二星期" },
      { title: "體育館兩日參觀人次統計", unit: "人次", cat1: "泳池", cat2: "籃球場", s1: "星期六", s2: "星期日" },
      { title: "科學館兩項展覽參觀人次", unit: "人次", cat1: "太空館", cat2: "恐龍展", s1: "上午", s2: "下午" }
    ]);
    const scale = pick([1000, 2000, 5000]);
    const v1a = pick([3, 3.5, 4, 4.5, 5]);
    const v1b = pick([4, 5, 6, 5.5]);
    const v2a = pick([3.5, 4.5, 5.5]);
    const v2b = pick([3, 4, 5]);
    const ansVal = v1b * scale;
    const cmVal = v1a * scale;
    const ans = `${ansVal} ${theme.unit}`;
    const cm = `${cmVal} ${theme.unit}`;
    const opts = makeOptions(ans, cm, [`${v1b * scale / 2} ${theme.unit}`, `${(v1b + 1) * scale} ${theme.unit}`, `${(v1b - 0.5) * scale} ${theme.unit}`]);
    if (!opts) return null;
    return {
      sig: `${theme.title}-${scale}-${v1b}`,
      visual: {
        type: "compound_bar_chart",
        title: `${theme.title}（1 格代表 ${scale} ${theme.unit}）`,
        orientation: "vertical",
        scalePerGrid: scale,
        unit: theme.unit,
        maxGrids: 7,
        series: [{ label: theme.s1, color: "#3B82F6" }, { label: theme.s2, color: "#F97316" }],
        categories: [
          { name: theme.cat1, values: [v1a, v1b] },
          { name: theme.cat2, values: [v2a, v2b] }
        ]
      },
      question: `根據「${theme.title}」縱向複合棒形圖（1 格代表 ${scale} ${theme.unit}），${theme.cat1}${theme.s2}（橙色棒）佔 ${v1b} 格，即有多少${theme.unit}？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `睇清楚圖例顏色！${cm} 係「${theme.s1}（藍色棒）」嘅數據；${theme.s2}（橙色棒）係 ${v1b} 格 × ${scale} = ${ans} 。`,
      hintSteps: [
        `步驟 1：先搵「${theme.s2}」對應橙色棒，位置在 ${theme.cat1} 右邊那一條。`,
        `步驟 2：數到高度為 ${v1b} 格，計算 ${v1b} × ${scale} = ${ans} 。`
      ]
    };
  };

  GENERATORS.bc_02 = function () {
    const scale = pick([1000, 10000]);
    const halfGrid = pick([2.5, 3.5, 4.5, 5.5, 6.5]);
    const other = Math.max(1, halfGrid - 1.5);
    const ansVal = halfGrid * scale;
    const cmVal = Math.floor(halfGrid) * scale;
    const theme = pick([
      { title: "主題公園週末入場人次", unit: "人次", cat: "過山車", s1: "星期六", s2: "星期日" },
      { title: "書展兩日入場人數", unit: "人", cat: "親子區", s1: "上午場", s2: "下午場" }
    ]);
    const ans = `${ansVal} ${theme.unit}`;
    const cm = `${cmVal} ${theme.unit}`;
    const opts = makeOptions(ans, cm, [`${Math.ceil(halfGrid) * scale} ${theme.unit}`, `${(halfGrid - 1) * scale} ${theme.unit}`, `${(halfGrid + 1) * scale} ${theme.unit}`]);
    if (!opts) return null;
    return {
      sig: `half-${scale}-${halfGrid}`,
      visual: {
        type: "compound_bar_chart",
        title: `${theme.title}（1 格代表 ${scale} ${theme.unit}）`,
        orientation: "vertical",
        scalePerGrid: scale,
        unit: theme.unit,
        maxGrids: 7,
        series: [{ label: theme.s1, color: "#3B82F6" }, { label: theme.s2, color: "#F97316" }],
        categories: [{ name: theme.cat, values: [halfGrid, other] }]
      },
      question: `根據「${theme.title}」複合棒形圖（1 格代表 ${scale} ${theme.unit}），${theme.cat}${theme.s1}（藍色）佔 ${halfGrid} 格，即有多少${theme.unit}？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `唔好漏咗「半格」！1 格代表 ${scale}，半格係 ${scale / 2}，所以 ${halfGrid} 格 ＝ ${ans} 。`,
      hintSteps: [
        `步驟 1：${Math.floor(halfGrid)} 整格代表 ${Math.floor(halfGrid) * scale} ${theme.unit}。`,
        `步驟 2：加上半格（${scale / 2}），合共 ${ans} 。`
      ]
    };
  };

  GENERATORS.bc_03 = function () {
    const theme = pick([
      { title: "都市固體廢物每日棄置量", unit: "公噸", s1: "廚餘", s2: "廢紙", cat: "本年度" },
      { title: "兩份報章每日銷量", unit: "份", s1: "甲報", s2: "乙報", cat: "本月份" },
      { title: "兩間農場每季收成量", unit: "公斤", s1: "番茄", s2: "生菜", cat: "秋季" }
    ]);
    const scale = pick([1000, 10000]);
    const g1 = pick([3.5, 4, 4.5, 5]);
    const g2 = pick([1.5, 2, 2.5]);
    const diffVal = (g1 - g2) * scale;
    const sumVal = (g1 + g2) * scale;
    const ans = `${diffVal} ${theme.unit}`;
    const cm = `${sumVal} ${theme.unit}`;
    const opts = makeOptions(ans, cm, [`${g1 * scale} ${theme.unit}`, `${g2 * scale} ${theme.unit}`, `${(g1 - g2 + 0.5) * scale} ${theme.unit}`]);
    if (!opts) return null;
    return {
      sig: `${theme.title}-${scale}-${g1}-${g2}`,
      visual: {
        type: "compound_bar_chart",
        title: `${theme.title}（1 格代表 ${scale} ${theme.unit}）`,
        orientation: "horizontal",
        scalePerGrid: scale,
        unit: theme.unit,
        maxGrids: 6,
        series: [{ label: theme.s1, color: "#10B981" }, { label: theme.s2, color: "#F59E0B" }],
        categories: [{ name: theme.cat, values: [g1, g2] }]
      },
      question: `根據「${theme.title}」橫向複合棒形圖（1 格代表 ${scale} ${theme.unit}），${theme.s1}長 ${g1} 格，${theme.s2}長 ${g2} 格，兩者相差多少${theme.unit}？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `題目問「相差」，要用減法，唔好加起來！${g1} - ${g2} = ${g1 - g2} 格，乘以 ${scale} 得 ${ans} 。`,
      hintSteps: [
        `步驟 1：先算格數差：${g1} - ${g2} = ${g1 - g2} 格。`,
        `步驟 2：每格代表 ${scale} ${theme.unit}，所以相差 ${ans} 。`
      ]
    };
  };

  GENERATORS.bc_04 = function () {
    const shops = pick([
      { a: "旺角店", b: "銅鑼灣店", title: "涼茶分店上月收入與支出" },
      { a: "沙田店", b: "元朗店", title: "甜品店本月收入與支出" },
      { a: "X 店", b: "Y 店", title: "文具連鎖店上月收支" }
    ]);
    const scale = pick([10000, 100000]);
    const combos = [
      { aIn: 4, aOut: 2.5, bIn: 5, bOut: 3 },
      { aIn: 6, aOut: 3.5, bIn: 5, bOut: 2 },
      { aIn: 4.5, aOut: 2, bIn: 5.5, bOut: 2.5 },
      { aIn: 5.5, aOut: 3.5, bIn: 4.5, bOut: 1.5 },
      { aIn: 5, aOut: 2, bIn: 4.5, bOut: 2.5 }
    ];
    const c = pick(combos);
    const pA = (c.aIn - c.aOut) * scale;
    const pB = (c.bIn - c.bOut) * scale;
    if (pA === pB) return null;
    const winner = pA > pB ? shops.a : shops.b;
    const loser = pA > pB ? shops.b : shops.a;
    const diff = Math.abs(pA - pB);
    const ans = `${winner}，多 ${diff} 元`;
    const cm = `${loser}，多 ${diff} 元`;
    const opts = makeOptions(ans, cm, [`${winner}，多 ${diff * 2} 元`, `${loser}，多 ${scale} 元`, `兩間利潤一樣`]);
    if (!opts) return null;
    return {
      sig: `${shops.a}-${scale}-${c.aIn}-${c.bIn}`,
      visual: {
        type: "compound_bar_chart",
        title: `${shops.title}（1 格代表 ${scale} 元）`,
        orientation: "vertical",
        scalePerGrid: scale,
        unit: "元",
        maxGrids: 7,
        series: [{ label: "收入", color: "#3B82F6" }, { label: "支出", color: "#EF4444" }],
        categories: [
          { name: shops.a, values: [c.aIn, c.aOut] },
          { name: shops.b, values: [c.bIn, c.bOut] }
        ]
      },
      question: `根據「${shops.title}」複合棒形圖（1 格代表 ${scale} 元），${shops.a}收入 ${c.aIn} 格、支出 ${c.aOut} 格；${shops.b}收入 ${c.bIn} 格、支出 ${c.bOut} 格。哪間分店利潤（收入減支出）較多？多多少元？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `唔好淨係睇收入最高邊間！要分別計「收入 － 支出」：${shops.a}賺 ${pA} 元，${shops.b}賺 ${pB} 元，所以 ${ans} 。`,
      hintSteps: [
        `步驟 1：${shops.a}利潤：(${c.aIn} - ${c.aOut}) × ${scale} = ${pA} 元。`,
        `步驟 2：${shops.b}利潤：(${c.bIn} - ${c.bOut}) × ${scale} = ${pB} 元，相差 ${diff} 元。`
      ]
    };
  };

  GENERATORS.bc_05 = function () {
    const scale = 1000;
    const raw = randInt(2, 5) * 1000 + pick([460, 480, 520, 640, 380, 720, 260, 470]);
    const round100 = Math.round(raw / 100) * 100;
    const round1000 = Math.round(raw / 1000) * 1000;
    const theme = pick([
      { title: "學生做家務次數", unit: "次", cat: "小五甲班" },
      { title: "書局本月賣出書本", unit: "本", cat: "兒童部" }
    ]);
    const ans = `百位，${round100}`;
    const cm = `千位，${round1000}`;
    const opts = makeOptions(ans, cm, [`十位，${Math.round(raw / 10) * 10}`, `百位，${round100 + 100}`]);
    if (!opts) return null;
    return {
      sig: `rnd1000-${raw}`,
      visual: {
        type: "compound_bar_chart",
        title: `製圖示範：1 格代表 ${scale} ${theme.unit}`,
        orientation: "vertical",
        scalePerGrid: scale,
        unit: theme.unit,
        maxGrids: 7,
        series: [{ label: `${theme.title}（湊整後）`, color: "#8B5CF6" }],
        categories: [{ name: theme.cat, values: [round100 / scale] }]
      },
      question: `製作「1 格代表 1000 個單位」的棒形圖時，若${theme.title}實際數據為 ${raw} ${theme.unit}，製圖前應先四捨五入湊整至哪個數位？結果是多少？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `製圖湊整口訣：「一格代表幾多，就退後一個位湊整！」1 格代表 1000（千位），就要湊整到「百位」，所以係 ${ans} 。`,
      hintSteps: [
        `步驟 1：每格 1000，比千位細一級係「百位」。`,
        `步驟 2：${raw} 四捨五入至百位係 ${round100} 。`
      ]
    };
  };

  GENERATORS.bc_06 = function () {
    const k = randInt(2, 5);
    const add = pick([4600, 4800, 5200, 3400, 3600, 6400, 6600, 2400]);
    const raw = k * 10000 + add;
    const rounded = Math.round(raw / 1000) * 1000;
    const exactGrids = rounded / 10000;
    const halfRounded = Math.round(exactGrids * 2) / 2;
    if (halfRounded % 1 === 0) return null; // 確保係半格題型
    const ans = `${halfRounded} 格（${Math.floor(halfRounded)} 格半）`;
    const cm = `${Math.floor(halfRounded)} 格`;
    const opts = makeOptions(ans, cm, [`${Math.ceil(halfRounded)} 格`, `${halfRounded + 1} 格（${Math.floor(halfRounded) + 1} 格半）`]);
    if (!opts) return null;
    return {
      sig: `bc06-${raw}`,
      visual: {
        type: "compound_bar_chart",
        title: "訪港旅客人數（1 格代表 10000 人）",
        orientation: "vertical",
        scalePerGrid: 10000,
        unit: "人",
        maxGrids: 7,
        series: [{ label: "某月旅客", color: "#06B6D4" }],
        categories: [{ name: "該月", values: [halfRounded] }]
      },
      question: `製作「1 格代表 10000 人」的訪港旅客棒形圖，某月旅客有 ${raw} 人，先湊整至千位，再判斷最接近應畫幾多格（以半格為單位）？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `${raw} 湊整至千位係 ${rounded} 人，即 ${exactGrids} 格，最接近半格位係 ${halfRounded} 格！`,
      hintSteps: [
        `步驟 1：${raw} 湊整至千位得 ${rounded} 人。`,
        `步驟 2：${rounded} ÷ 10000 = ${exactGrids} 格，四捨五入至半格得 ${halfRounded} 格。`
      ]
    };
  };

  GENERATORS.bc_07 = function () {
    const base = randInt(3, 7) * 100000;
    const mid = pick([2, 3, 4, 6, 7, 8]) * 10000;
    const low = randInt(12, 88) * 100;
    const raw = base + mid + low;
    const ansNum = Math.round(raw / 10000) * 10000;
    const cmNum = Math.round(raw / 100000) * 100000;
    if (ansNum === cmNum) return null;
    const opts = makeOptions(String(ansNum), String(cmNum), [String(ansNum + 10000), String(ansNum - 10000)]);
    if (!opts) return null;
    return {
      sig: `bc07-${raw}`,
      visual: {
        type: "compound_bar_chart",
        title: "選民登記人數（1 格代表 100000 名）",
        orientation: "vertical",
        scalePerGrid: 100000,
        unit: "名",
        maxGrids: 9,
        series: [{ label: "選民人數", color: "#EC4899" }],
        categories: [{ name: "新界東", values: [ansNum / 100000] }]
      },
      question: `製作「1 格代表 100000 名」的選民登記棒形圖，某選區有 ${raw} 名選民，製圖前應先湊整至「萬位」，結果是多少名？`,
      options: opts,
      answer: String(ansNum),
      commonMistake: String(cmNum),
      mistakeFeedback: `1 格代表十萬位，湊整退後一個位要湊至「萬位」！${raw} 湊整至萬位係 ${ansNum} ，唔係 ${cmNum} 。`,
      hintSteps: [
        `步驟 1：看「萬位」右邊的「千位」數字（${Math.floor(raw / 1000) % 10}）。`,
        `步驟 2：四捨五入至萬位得 ${ansNum} 。`
      ]
    };
  };

  GENERATORS.bc_08 = function () {
    const theme = pick([
      { title: "某旅遊公司上半年外出旅遊人數", cat: "上半年外出旅遊", unit: "人" },
      { title: "香港海洋館暑假入場人次", cat: "暑假入場", unit: "人次" },
      { title: "書展兒童書籍銷量", cat: "兒童書銷量", unit: "本" }
    ]);
    const scale = 10000;
    const grids = pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5]);
    const offset = randInt(-1800, 1800);
    const raw = Math.max(12000, Math.round(grids * scale) + offset);
    const rounded = Math.round(raw / 1000) * 1000;
    const exactGrids = Math.round((rounded / scale) * 2) / 2;
    if (exactGrids < 1 || exactGrids > 4.5) return null;
    const ans = `${exactGrids} 格`;
    const wrongG = exactGrids % 1 === 0.5 ? exactGrids - 0.5 : exactGrids + 0.5;
    const cm = `${wrongG} 格`;
    const opts = makeOptions(ans, cm, [`${exactGrids + 1} 格`, `${Math.max(0.5, exactGrids - 1)} 格`]);
    if (!opts) return null;
    return {
      sig: `bb-${theme.title}-${raw}`,
      barBuilderConfig: {
        title: theme.title,
        category: theme.cat,
        scalePerGrid: scale,
        unit: theme.unit,
        maxGrids: 5,
        targetGrids: exactGrids,
        rawValue: raw,
        step: 0.5
      },
      question: `${theme.title}為 ${raw} ${theme.unit}，請先湊整至千位，再在「1 格代表 10000 ${theme.unit}」的圖上建造出最接近嘅格數！`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `${raw} 湊整至千位係 ${rounded} ，除以 10000 最接近 ${exactGrids} 格！`,
      hintSteps: [
        `步驟 1：${raw} 湊整至千位為 ${rounded} ${theme.unit}。`,
        `步驟 2：每格代表 10000 ${theme.unit}，所以應畫 ${exactGrids} 格。`
      ]
    };
  };

  GENERATORS.bc_09 = function () {
    const scale = pick([10000, 20000]);
    const g1 = pick([2, 2.5, 3, 3.5]);
    const g2 = pick([3.5, 4, 4.5, 5]);
    const g3 = pick([4.5, 5, 5.5, 6]);
    const avgG = (g1 + g2 + g3) / 3;
    if (Math.abs(avgG * 2 - Math.round(avgG * 2)) > 1e-6) return null;
    const total = (g1 + g2 + g3) * scale;
    const ansVal = avgG * scale;
    const ans = `${ansVal} 元`;
    const cm = `${total} 元`;
    const opts = makeOptions(ans, cm, [`${(avgG + 0.5) * scale} 元`, `${(avgG - 0.5) * scale} 元`]);
    if (!opts) return null;
    return {
      sig: `avg-${scale}-${g1}-${g2}-${g3}`,
      visual: {
        type: "compound_bar_chart",
        title: `甲、乙、丙三間分店本月營業額（1 格代表 ${scale} 元）`,
        orientation: "vertical",
        scalePerGrid: scale,
        unit: "元",
        maxGrids: 7,
        series: [{ label: "本月營業額", color: "#14B8A6" }],
        categories: [
          { name: "甲店", values: [g1] },
          { name: "乙店", values: [g2] },
          { name: "丙店", values: [g3] }
        ]
      },
      question: `在「1 格代表 ${scale} 元」的棒形圖中，甲、乙、丙三間分店分別佔 ${g1} 格、${g2} 格和 ${g3} 格，三店「平均」每間營業額是多少元？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `${cm} 係三間店嘅「總和」，唔係平均數！記得再除以 3：${total} ÷ 3 = ${ans} 。`,
      hintSteps: [
        `步驟 1：三店總格數：${g1} + ${g2} + ${g3} = ${g1 + g2 + g3} 格。`,
        `步驟 2：平均格數 ${avgG} 格 × ${scale} = ${ans} 。`
      ]
    };
  };

  GENERATORS.bc_10 = function () {
    const k = randInt(2, 5);
    const add = pick([480, 490, 510, 520]);
    const raw = k * 1000 + add;
    const rightRound = Math.round(raw / 100) * 100;
    const rightG = rightRound / 1000;
    const wrongRound = k * 1000;
    const ans = `他錯誤湊整至千位（${wrongRound}），應該湊整至百位（${rightRound}）並畫 ${rightG} 格`;
    const cm = `應該畫 ${k + 1} 格才對`;
    const opts = makeOptions(ans, cm, [`他畫得完全正確`, `應該湊整至十位再畫 ${k + 0.2} 格`]);
    if (!opts) return null;
    return {
      sig: `det-${raw}`,
      visual: {
        type: "compound_bar_chart",
        title: `小明繪畫嘅圖書館借閱量（1 格代表 1000 本）`,
        orientation: "vertical",
        scalePerGrid: 1000,
        unit: "本",
        maxGrids: Math.ceil(rightG) + 1,
        series: [
          { label: `錯誤畫法（${k} 格）`, color: "#F43F5E" },
          { label: `正確畫法（${rightG} 格）`, color: "#10B981" }
        ],
        categories: [{ name: `實際 ${raw} 本`, values: [k, rightG] }]
      },
      question: `小明製作「1 格代表 1000 本」的圖書館借閱量複合棒形圖，他把實際 ${raw} 本畫成了 ${k} 格。以下哪項評論最準確？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `製圖湊整要退後一個數位至「百位」，${raw} 湊整至百位係 ${rightRound} 本，即 ${rightG} 格，所以唔係 ${k + 1} 格！`,
      hintSteps: [
        `步驟 1：1 格代表 1000，應湊整至「百位」：${raw} ≈ ${rightRound} 。`,
        `步驟 2：${rightRound} ÷ 1000 = ${rightG} 格，比小明嘅 ${k} 格多咗半格。`
      ]
    };
  };

  // ======================== 5N1 多位數 (md_01–md_10) ========================
  GENERATORS.md_01 = function () {
    const num = randInt(12, 98) * 1000000 + randInt(100, 989) * 1000 + randInt(101, 999);
    const s = String(num);
    const pos = randInt(4, 7); // 萬位..千萬位
    const idx = s.length - 1 - pos;
    const d = s[idx];
    if (d === "0") return null;
    if (s.split(d).length - 1 !== 1) return null;
    const pName = PLACE_NAMES[pos];
    const val = Number(d) * Math.pow(10, pos);
    const ans = `${pName}，${val}`;
    const wrongP1 = PLACE_NAMES[Math.max(0, pos - 1)];
    const wrongP2 = PLACE_NAMES[Math.min(8, pos + 1)];
    const cm = `${wrongP1}，${Number(d) * Math.pow(10, Math.max(0, pos - 1))}`;
    const opts = makeOptions(ans, cm, [
      `${wrongP2}，${Number(d) * Math.pow(10, Math.min(8, pos + 1))}`,
      `${pName}，${Number(d) * Math.pow(10, Math.max(0, pos - 1))}`
    ]);
    if (!opts) return null;
    return {
      sig: `${num}-${pos}`,
      radarConfig: {
        items: [{ label: "目標大數", digits: s }],
        focusPos: pos,
        focusNote: `由右邊個位數起第 ${pos + 1} 位是「${pName}」（數字 ${d}）`
      },
      question: `在多位數 ${spaceDigits(num)} 中，數字「${d}」在什麼位？它表示的數值是多少？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `數位置記得由右邊「個位」數起！用數位分級雷達每 4 位一組，就見到「${d}」喺 ${pName}，數值係 ${val} 。`,
      hintSteps: [
        `步驟 1：把 ${spaceDigits(num)} 按 4 位分級（億｜萬｜個）。`,
        `步驟 2：數字「${d}」位於由右起第 ${pos + 1} 位（${pName}），數值係 ${val} 。`
      ]
    };
  };

  GENERATORS.md_02 = function () {
    const yi = randInt(1, 8);
    const wan = randInt(10, 999); // 包含 0 製造零的讀法考驗
    const ge = pick([randInt(10, 99) * 100, randInt(101, 999), randInt(1, 9) * 1000 + randInt(1, 9) * 10]);
    const num = yi * 100000000 + wan * 10000 + ge;
    const ans = toChineseRead(num, false);
    const cm = ans.replace(/零/g, "");
    if (cm === ans) return null;
    const d1 = ans.replace("萬", "千").replace("億", "億零").replace("零零", "零");
    const d2 = toChineseRead(num + 100000, false);
    const opts = makeOptions(ans, cm, [d1, d2, toChineseRead(num + 1000, false)]);
    if (!opts) return null;
    return {
      sig: `read-${num}`,
      radarConfig: { items: [{ label: "分級讀數", digits: String(num) }] },
      question: `讀出多位數 ${spaceDigits(num)}，以下哪個讀法完全正確？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `每級開頭有 0 要讀一個「零」，末尾嘅 0 唔使讀！正確係「${ans}」。`,
      hintSteps: [
        `步驟 1：按 4 位分級：${yi} ｜ ${String(wan).padStart(4, "0")} ｜ ${String(ge).padStart(4, "0")} 。`,
        `步驟 2：依次讀出「億級」「萬級」「個級」，得「${ans}」。`
      ]
    };
  };

  GENERATORS.md_03 = function () {
    const wan = pick([7004, 5008, 3020, 6003, 9005, 4070, 8002]);
    const ge = pick([90, 60, 80, 45, 308, 7, 504]);
    const num = wan * 10000 + ge;
    const readStr = toChineseRead(num, false);
    const ans = String(num);
    const cm = String(num).replace("00", "0");
    const opts = makeOptions(ans, cm, [String(num * 10), String(wan * 1000 + ge), String(wan * 10000 + ge * 10)]);
    if (!opts) return null;
    return {
      sig: `write-${num}`,
      radarConfig: { items: [{ label: "八位數空位表", digits: "????????" }] },
      question: `寫出「${readStr}」的阿拉伯數字寫法：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `寫數最易漏補「0」！萬級同個級都必須佔滿 4 個位，所以正確係 ${ans} 。`,
      hintSteps: [
        `步驟 1：萬級寫 ${wan} 。`,
        `步驟 2：個級必須補夠 4 位：${String(ge).padStart(4, "0")} ，合併得 ${ans} 。`
      ]
    };
  };

  GENERATORS.md_04 = function () {
    const base = pick([3000000, 5000000, 6000000, 8000000]);
    const ansNum = base + randInt(100, 998) * 2;
    const cmNum = base + randInt(100, 998) * 2 + 1;
    const smallEven = base - randInt(10, 99) * 2;
    const smallOdd = base - randInt(10, 99) * 2 - 1;
    const opts = makeOptions(String(ansNum), String(cmNum), [String(smallEven), String(smallOdd)]);
    if (!opts) return null;
    return {
      sig: `even-${base}-${ansNum}`,
      radarConfig: {
        items: [{ label: "標準線", digits: String(base) }],
        focusPos: 0,
        focusNote: "判斷奇偶數只需看最右邊「個位」是否 0、2、4、6、8"
      },
      question: `在以下四個多位數中，哪一個是「偶數」（雙數），而且比 ${spaceDigits(base)} 大？`,
      options: opts,
      answer: String(ansNum),
      commonMistake: String(cmNum),
      mistakeFeedback: `偶數個位必須係 0、2、4、6 或 8！${cmNum} 個位係單數，所以 ${ansNum} 先至正確。`,
      hintSteps: [
        `步驟 1：先篩選比 ${spaceDigits(base)} 大的數。`,
        `步驟 2：再看個位，只有 ${ansNum} 個位是雙數。`
      ]
    };
  };

  GENERATORS.md_05 = function () {
    const p1 = randInt(20, 85);
    const mid1 = randInt(10, 49);
    const mid2 = mid1 + randInt(10, 40);
    const A = p1 * 1000000 + mid1 * 10000;
    const B = p1 * 1000000 + mid2 * 10000;
    const C = randInt(5, 9) * 1000000 + randInt(60, 99) * 10000;
    const ans = "B > A > C";
    const cm = "C > B > A";
    const opts = makeOptions(ans, cm, ["A > B > C", "B > C > A"]);
    if (!opts) return null;
    return {
      sig: `cmp-${A}-${B}-${C}`,
      radarConfig: {
        items: [
          { label: "A", digits: String(A) },
          { label: "B", digits: String(B) },
          { label: "C", digits: String(C) }
        ]
      },
      question: `把以下三個數由大至小排列：A = ${spaceDigits(A)}、B = ${spaceDigits(B)}、C = ${spaceDigits(C)}`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `比大小第一步係「數數位」！A 同 B 係八位數，C 只得七位數一定最細！再比 A、B 十萬位，所以 ${ans} 。`,
      hintSteps: [
        `步驟 1：C 只有 7 位數，比 A 和 B（8 位數）都細。`,
        `步驟 2：B（${spaceDigits(B)}）比 A（${spaceDigits(A)}）大，所以 B > A > C。`
      ]
    };
  };

  GENERATORS.md_06 = function () {
    const pool = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5).concat([0]).sort((a, b) => a - b);
    const odds = pool.filter((d) => d % 2 === 1);
    if (odds.length === 0) return null;
    const lastOdd = Math.min(...odds);
    const rest = pool.filter((d) => d !== lastOdd).sort((a, b) => b - a);
    const ans = rest.join("") + String(lastOdd);
    const wrongMax = pool.slice().sort((a, b) => b - a).join("");
    const cm = wrongMax !== ans ? wrongMax : rest.slice().reverse().join("") + lastOdd;
    const d1 = rest.slice(0, 4).join("") + lastOdd + rest[4];
    const d2 = rest.slice(0, 3).join("") + rest[4] + rest[3] + lastOdd;
    const opts = makeOptions(ans, cm, [d1, d2]);
    if (!opts) return null;
    return {
      sig: `cards-${pool.join("")}`,
      question: `用數字卡 ${pool.join("、")} 排出一個最大的六位「奇數」（單數），這個數是多少？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `要排最大奇數，個位必須留最小嘅奇數「${lastOdd}」，其餘 5 張由大至小排，所以係 ${ans} 。`,
      hintSteps: [
        `步驟 1：奇數個位必為單數，挑選最小的奇數卡「${lastOdd}」放個位。`,
        `步驟 2：剩餘 5 張卡由大至小排列，組成 ${ans} 。`
      ]
    };
  };

  GENERATORS.md_07 = function () {
    const mill = randInt(2, 8);
    const hunThou = randInt(1, 8);
    const wan = randInt(1, 8);
    const thou = randInt(5, 9);
    const rest = randInt(110, 980);
    const num = mill * 1000000 + hunThou * 100000 + wan * 10000 + thou * 1000 + rest;
    const rounded = Math.round(num / 10000) * 10000;
    const ans = spaceDigits(rounded);
    const cm = spaceDigits(Math.floor(num / 10000) * 10000);
    const opts = makeOptions(ans, cm, [
      spaceDigits(Math.round(num / 100000) * 100000),
      spaceDigits(Math.round(num / 1000) * 1000)
    ]);
    if (!opts) return null;
    return {
      sig: `r4-${num}`,
      radarConfig: {
        items: [{ label: "待湊整大數", digits: String(num) }],
        roundTargetPos: 4,
        observePos: 3,
        roundNote: `目標：萬位（${wan}）｜ 觀察右邊千位（${thou}）→ ${thou} ≥ 5 要向萬位進 1！`
      },
      question: `把 ${spaceDigits(num)} 用四捨五入法取近似值至最接近的「萬位」：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `千位係「${thou}」，滿 5 就要進 1！萬位 ${wan} 加 1 變 ${wan + 1}，所以係 ${ans} 。`,
      hintSteps: [
        `步驟 1：圈出目標「萬位」（${wan}），睇右邊「千位」（${thou}）。`,
        `步驟 2：${thou} ≥ 5 需進 1，後面全部變 0，答案係 ${ans} 。`
      ]
    };
  };

  GENERATORS.md_08 = function () {
    const k = randInt(1, 7);
    const wan = randInt(5, 9);
    const tail = randInt(100, 990);
    const num = (k * 10 + 9) * 1000000 + 9 * 100000 + wan * 10000 + tail;
    const rounded = (k + 1) * 10000000;
    const ans = spaceDigits(rounded);
    const cm = spaceDigits(k * 10000000 + 9900000);
    const opts = makeOptions(ans, cm, [
      spaceDigits(k * 10000000 + 9000000),
      spaceDigits((k + 1) * 10000000 + 100000)
    ]);
    if (!opts) return null;
    return {
      sig: `rcarry-${num}`,
      radarConfig: {
        items: [{ label: "連續進位考驗", digits: String(num) }],
        roundTargetPos: 5,
        observePos: 4,
        roundNote: `目標：十萬位（9）｜ 觀察萬位（${wan}）→ 進 1 引發連續進位！`
      },
      question: `把 ${spaceDigits(num)} 用四捨五入法取近似值至最接近的「十萬位」：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `萬位 ${wan} 要向十萬位 9 進 1，9 + 1 = 10 觸發連續進位，所以變 ${ans} ！`,
      hintSteps: [
        `步驟 1：十萬位係 9，右邊萬位係 ${wan}（≥ 5 進 1）。`,
        `步驟 2：${k}99 加 1 等於 ${k + 1}00，所以答案係 ${ans} 。`
      ]
    };
  };

  GENERATORS.md_09 = function () {
    const yi = randInt(2, 8);
    const qianWan = randInt(1, 4);
    const tail = randInt(5, 9) * 1000000 + randInt(100, 900) * 1000;
    const num = yi * 100000000 + qianWan * 10000000 + tail;
    const ans = `${spaceDigits(yi * 100000000)} 元`;
    const cm = `${spaceDigits((yi + 1) * 100000000)} 元`;
    const opts = makeOptions(ans, cm, [
      `${spaceDigits(yi * 100000000 + qianWan * 10000000)} 元`,
      `${spaceDigits(yi * 100000000 + 50000000)} 元`
    ]);
    if (!opts) return null;
    return {
      sig: `ryi-${num}`,
      radarConfig: {
        items: [{ label: "年度總開支", digits: String(num) }],
        roundTargetPos: 8,
        observePos: 7,
        roundNote: `目標：億位（${yi}）｜ 只看右邊第一位千萬位（${qianWan}）→ ${qianWan} < 5 捨去！`
      },
      question: `某城市年度總開支為 ${spaceDigits(num)} 元，取近似值至最接近的「億位」是多少元？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `四捨五入只睇目標位右邊「第一位」（千萬位 ${qianWan}）！因為 ${qianWan} < 5，唔好受後面數字影響，直接捨去得 ${ans} 。`,
      hintSteps: [
        `步驟 1：億位是 ${yi}，右邊第一位是千萬位 ${qianWan}。`,
        `步驟 2：${qianWan} 小於 5 直接捨去，答案係 ${ans} 。`
      ]
    };
  };

  GENERATORS.md_10 = function () {
    const grids = pick([10, 12, 15, 16, 20]);
    const per = randInt(35, 95);
    const total = grids * per;
    const item = pick(["通心粉", "紅豆", "綠豆", "彈珠", "鈕扣"]);
    const ans = `${total} 粒`;
    const cm = `${grids + per} 粒`;
    const opts = makeOptions(ans, cm, [`${(grids - 1) * per} 粒`, `${(grids + 2) * per} 粒`]);
    if (!opts) return null;
    return {
      sig: `est-${grids}-${per}-${item}`,
      question: `老師把一盤${item}平均鋪平在分成 ${grids} 個相等方格的托盤上，其中一格點算出有 ${per} 粒，估計整盤${item}大約有多少粒？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `方格估計法係「每格數量 × 總格數」，唔係加法！${per} × ${grids} = ${ans} 。`,
      hintSteps: [
        `步驟 1：共有 ${grids} 個相等方格，每格約有 ${per} 粒。`,
        `步驟 2：${per} × ${grids} = ${ans} 。`
      ]
    };
  };

  // ======================== 5N2 分數加減 (fas_01–fas_10) ========================
  GENERATORS.fas_01 = function () {
    const poolMore = [[4, 7], [5, 9], [6, 11], [7, 13], [5, 8], [8, 15], [7, 12]];
    const poolLess = [[3, 7], [4, 9], [5, 11], [3, 8], [4, 10], [5, 12], [6, 13], [2, 5]];
    const ansPair = pick(poolMore);
    const less3 = shuffle(poolLess).slice(0, 3);
    const ans = fToRawStr(...ansPair);
    const cm = fToRawStr(...less3[0]);
    const opts = makeOptions(ans, cm, [fToRawStr(...less3[1]), fToRawStr(...less3[2])]);
    if (!opts) return null;
    return {
      sig: `gtHalf-${ans}-${cm}`,
      question: `不用通分，快速判斷以下哪個分數比 1/2 大？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `1/2 的基準：睇分子係咪大於分母嘅一半！${ansPair[1]} ÷ 2 = ${ansPair[1] / 2}，${ansPair[0]} 比佢大，所以係 ${ans} 。`,
      hintSteps: [
        `步驟 1：將每個選項嘅分母除 2，搵出「一半」係幾多。`,
        `步驟 2：只有 ${ans} 嘅分子（${ansPair[0]}）超過分母一半（${ansPair[1] / 2}）。`
      ]
    };
  };

  GENERATORS.fas_02 = function () {
    const sets = [
      { a: [2, 3], b: [3, 4], c: [7, 12] },
      { a: [1, 2], b: [3, 5], c: [7, 10] },
      { a: [2, 3], b: [5, 6], c: [3, 4] },
      { a: [3, 5], b: [2, 3], c: [11, 15] },
      { a: [1, 3], b: [2, 5], c: [7, 15] },
      { a: [3, 4], b: [5, 6], c: [9, 12] }
    ];
    const s = pick(sets);
    const arr = [
      { str: fToRawStr(...s.a), f: F(...s.a) },
      { str: fToRawStr(...s.b), f: F(...s.b) },
      { str: fToRawStr(...s.c), f: F(...s.c) }
    ];
    const L = lcm3(s.a[1], s.b[1], s.c[1]);
    const sorted = arr.slice().sort((x, y) => fCmp(y.f, x.f));
    const ans = sorted.map((x) => x.str).join(" > ");
    const byDenDesc = arr.slice().sort((x, y) => y.f.d - x.f.d).map((x) => x.str).join(" > ");
    const allPerms = [
      [0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]
    ].map((idx) => idx.map((i) => sorted[i].str).join(" > "));
    const cm = byDenDesc !== ans ? byDenDesc : allPerms[allPerms.length - 1];
    const distractors = allPerms.filter((p) => p !== ans && p !== cm);
    const opts = makeOptions(ans, cm, shuffle(distractors));
    if (!opts) return null;
    const expText = arr.map((x) => `${x.str} = ${(x.f.n * L) / x.f.d}/${L}`).join(" ， ");
    return {
      sig: `ord-${s.a.join("/")}-${s.b.join("/")}-${s.c.join("/")}`,
      fractionHelper: {
        lcmLock: {
          prompt: `找出分母 ${s.a[1]}、${s.b[1]}、${s.c[1]} 的最小公倍數：`,
          choices: [Math.max(4, L - 2), L, L * 2].sort((a, b) => a - b),
          correctLcm: L,
          expansionText: `通分結果： ${expText}`
        }
      },
      question: `把 ${arr[0].str} 、 ${arr[1].str} 和 ${arr[2].str} 由大至小排列：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `唔可以睇邊個分母大就話邊個分數大！先通分母成 ${L}，再比較分子大小，答案係 ${ans} 。`,
      hintSteps: [
        `步驟 1：分母最小公倍數係 ${L} 。`,
        `步驟 2：通分後：${expText} ，由大至小係 ${ans} 。`
      ]
    };
  };

  GENERATORS.fas_03 = function () {
    const pools = [
      { f1: [1, 4], f2: [1, 6] },
      { f1: [1, 3], f2: [1, 4] },
      { f1: [2, 3], f2: [1, 6] },
      { f1: [1, 4], f2: [3, 8] },
      { f1: [1, 2], f2: [1, 5] },
      { f1: [1, 6], f2: [1, 9] },
      { f1: [2, 5], f2: [1, 4] },
      { f1: [1, 3], f2: [1, 5] }
    ];
    const p = pick(pools);
    const L = lcm(p.f1[1], p.f2[1]);
    const k1 = L / p.f1[1];
    const k2 = L / p.f2[1];
    const ansF = fAdd(F(...p.f1), F(...p.f2));
    const ans = fToStr(ansF);
    const cm = fToStr(F(p.f1[0] + p.f2[0], p.f1[1] + p.f2[1]));
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "", [`${p.f1[0] + p.f2[0]}/${L}`]));
    if (!opts) return null;
    return {
      sig: `cd-${p.f1.join("/")}+${p.f2.join("/")}`,
      commonDenConfig: {
        fractions: [
          { whole: 0, num: p.f1[0], den: p.f1[1] },
          { whole: 0, num: p.f2[0], den: p.f2[1] }
        ],
        operator: "+",
        lcmChoices: [Math.min(p.f1[1] + p.f2[1], L - 2), L, L * 2].sort((a, b) => a - b),
        correctLcm: L,
        converted: [
          { whole: 0, num: p.f1[0] * k1, den: L, factor: k1 },
          { whole: 0, num: p.f2[0] * k2, den: L, factor: k2 }
        ]
      },
      question: `計算 ${p.f1[0]}/${p.f1[1]} + ${p.f2[0]}/${p.f2[1]} （答案約至最簡）：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `異分母相加唔可以「分子加分子、分母加分母」！先通分母成 ${L}，再相加得 ${ans} 。`,
      hintSteps: [
        `步驟 1：${p.f1[1]} 和 ${p.f2[1]} 的最小公倍數係 ${L} 。`,
        `步驟 2：${p.f1[0] * k1}/${L} + ${p.f2[0] * k2}/${L} = ${p.f1[0] * k1 + p.f2[0] * k2}/${L} = ${ans} 。`
      ]
    };
  };

  GENERATORS.fas_04 = function () {
    const pools = [
      { m1: [1, 1, 2], m2: [0, 2, 3], m3: [1, 1, 4] },
      { m1: [1, 1, 3], m2: [0, 3, 4], m3: [1, 1, 2] },
      { m1: [2, 1, 4], m2: [0, 5, 6], m3: [0, 1, 2] },
      { m1: [1, 2, 5], m2: [1, 1, 2], m3: [0, 3, 10] },
      { m1: [1, 1, 3], m2: [0, 1, 2], m3: [1, 5, 6] }
    ];
    const p = pick(pools);
    const f1 = fFromMixed(...p.m1);
    const f2 = fFromMixed(...p.m2);
    const f3 = fFromMixed(...p.m3);
    const L = lcm3(p.m1[2], p.m2[2], p.m3[2]);
    const ansF = fAdd(fAdd(f1, f2), f3);
    const ans = fUnit(ansF, "米");
    const wholeSum = p.m1[0] + p.m2[0] + p.m3[0];
    const rawNumSum = (p.m1[1] * L) / p.m1[2] + (p.m2[1] * L) / p.m2[2] + (p.m3[1] * L) / p.m3[2];
    const cm = `${wholeSum} ${rawNumSum}/${L} 米`;
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "米", [fUnit(fSub(ansF, F(1, 1)), "米")]));
    if (!opts) return null;
    return {
      sig: `fas04-${fToStr(f1)}-${fToStr(f2)}-${fToStr(f3)}`,
      fractionHelper: {
        lcmLock: {
          prompt: `找出分母 ${p.m1[2]}、${p.m2[2]}、${p.m3[2]} 的最小公倍數：`,
          choices: [Math.max(4, L - 2), L, L * 2].sort((a, b) => a - b),
          correctLcm: L,
          expansionText: `通分後分子總和為 ${rawNumSum}/${L} ，加上整數 ${wholeSum} 並記得進位約簡！`
        }
      },
      question: `佈置場地用去紅絲帶 ${fToStr(f1)} 米、黃絲帶 ${fToStr(f2)} 米和藍絲帶 ${fToStr(f3)} 米，共用去絲帶多少米？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `分子 ${rawNumSum} 大過分母 ${L} 屬於假分數，一定要進位變帶分數並約至最簡！正確係 ${ans} 。`,
      hintSteps: [
        `步驟 1：先通分母為 ${L}，整數部分合共 ${wholeSum} 。`,
        `步驟 2：分數部分相加得 ${rawNumSum}/${L}，進位化簡後合共 ${ans} 。`
      ]
    };
  };

  GENERATORS.fas_05 = function () {
    const whole = randInt(4, 9);
    const subW = randInt(1, whole - 2);
    const den = pick([5, 6, 7, 8, 9, 10, 12]);
    const num = randInt(1, den - 1);
    if (gcd(num, den) !== 1) return null;
    const ansF = fSub(F(whole, 1), fFromMixed(subW, num, den));
    const ans = fUnit(ansF, "公斤");
    const cm = `${whole - subW} ${num}/${den} 公斤`;
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "公斤", [`${whole - subW} ${den - num}/${den} 公斤`]));
    if (!opts) return null;
    return {
      sig: `fas05-${whole}-${subW}-${num}/${den}`,
      fractionHelper: {
        borrowAnim: {
          beforeWhole: whole,
          beforeNum: 0,
          den,
          afterWhole: whole - 1,
          afterNum: den,
          summary: `從 ${whole} 個完整薄餅拎 1 個切成 ${den}/${den} ，${whole} 就變身成 ${whole - 1} ${den}/${den} ！`
        }
      },
      question: `麵包店原有 ${whole} 公斤麵粉，做蛋糕用去 ${subW} ${num}/${den} 公斤，還餘下麵粉多少公斤？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `唔好淨係減整數，再照抄分數！要向 ${whole} 借 1 變 ${whole - 1} ${den}/${den} ，再減去 ${subW} ${num}/${den} 得 ${ans} 。`,
      hintSteps: [
        `步驟 1：${whole} 借 1 化作 ${whole - 1} ${den}/${den} 。`,
        `步驟 2：整數相減得 ${whole - 1 - subW}，分數相減得 ${den - num}/${den}，答案係 ${ans} 。`
      ]
    };
  };

  GENERATORS.fas_06 = function () {
    const pools = [
      { m1: [3, 1, 4], m2: [1, 5, 6] },
      { m1: [4, 1, 6], m2: [1, 3, 4] },
      { m1: [5, 1, 3], m2: [2, 1, 2] },
      { m1: [4, 1, 4], m2: [1, 2, 3] },
      { m1: [6, 1, 6], m2: [2, 5, 8] }
    ];
    const p = pick(pools);
    const L = lcm(p.m1[2], p.m2[2]);
    if (L > 20) return null; // buildPizzaSvg supports <= 20
    const n1 = (p.m1[1] * L) / p.m1[2];
    const n2 = (p.m2[1] * L) / p.m2[2];
    const f1 = fFromMixed(...p.m1);
    const f2 = fFromMixed(...p.m2);
    const ansF = fSub(f1, f2);
    const ans = fToStr(ansF);
    const cm = fToStr(F((p.m1[0] - p.m2[0]) * L + Math.abs(n2 - n1), L));
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "", [fToStr(fAdd(ansF, F(1, 1)))]));
    if (!opts) return null;
    return {
      sig: `fas06-${fToStr(f1)}-${fToStr(f2)}`,
      fractionHelper: {
        lcmLock: {
          prompt: `第一步：找出分母 ${p.m1[2]} 和 ${p.m2[2]} 的最小公倍數：`,
          choices: [Math.max(4, L - 2), L, L * 2].sort((a, b) => a - b),
          correctLcm: L,
          expansionText: `通分後： ${p.m1[0]} ${n1}/${L} - ${p.m2[0]} ${n2}/${L} （分子唔夠減，開切餅動畫借 1！）`
        },
        borrowAnim: {
          beforeWhole: p.m1[0],
          beforeNum: n1,
          den: L,
          afterWhole: p.m1[0] - 1,
          afterNum: n1 + L,
          summary: `向整數 ${p.m1[0]} 借 1（切成 ${L}/${L} ）加落原本 ${n1}/${L} ，變成 ${p.m1[0] - 1} ${n1 + L}/${L} ！`
        }
      },
      question: `計算 ${fToStr(f1)} - ${fToStr(f2)} （答案約至最簡）：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `小心！分子 ${n1} 唔夠減 ${n2}，絕唔可以倒轉計 ${n2} - ${n1} ！要向整數借 1 變 ${p.m1[0] - 1} ${n1 + L}/${L} ，答案係 ${ans} 。`,
      hintSteps: [
        `步驟 1：通分母為 ${L}：${p.m1[0]} ${n1}/${L} - ${p.m2[0]} ${n2}/${L} 。`,
        `步驟 2：借 1 後計算 (${p.m1[0] - 1} ${n1 + L}/${L}) - (${p.m2[0]} ${n2}/${L}) = ${ans} 。`
      ]
    };
  };

  GENERATORS.fas_07 = function () {
    const a = randInt(3, 7);
    const b = randInt(2, 6);
    const c = randInt(1, 3);
    const pat = pick([
      { fa: "7/8", ra: 1, fb: "5/6", rb: 1, fc: "1/9", rc: 0 },
      { fa: "8/9", ra: 1, fb: "6/7", rb: 1, fc: "1/8", rc: 0 },
      { fa: "1/8", ra: 0, fb: "1/7", rb: 0, fc: "7/8", rc: 1 },
      { fa: "9/10", ra: 1, fb: "7/8", rb: 1, fc: "1/6", rc: 0 }
    ]);
    const approxA = a + pat.ra;
    const approxB = b + pat.rb;
    const approxC = c + pat.rc;
    const ansNum = approxA + approxB - approxC;
    const cmNum = a + b - c;
    if (ansNum <= 0 || ansNum === cmNum) return null;
    const qStr = `${a} ${pat.fa} + ${b} ${pat.fb} - ${c} ${pat.fc}`;
    const opts = makeOptions(String(ansNum), String(cmNum), [String(ansNum + 1), String(Math.max(1, ansNum - 1)), String(ansNum + 2)]);
    if (!opts) return null;
    return {
      sig: `estf-${a}-${b}-${c}-${pat.fa}`,
      question: `估算 ${qStr} 的計算結果最接近哪個整數？`,
      options: opts,
      answer: String(ansNum),
      commonMistake: String(cmNum),
      mistakeFeedback: `千祈唔好直接捨去分數部分！${pat.fa} ≈ ${pat.ra}、${pat.fb} ≈ ${pat.rb}、${pat.fc} ≈ ${pat.rc}，所以 ≈ ${approxA} + ${approxB} - ${approxC} = ${ansNum} 。`,
      hintSteps: [
        `步驟 1：${a} ${pat.fa} ≈ ${approxA} 、 ${b} ${pat.fb} ≈ ${approxB} 、 ${c} ${pat.fc} ≈ ${approxC} 。`,
        `步驟 2：估算 ${approxA} + ${approxB} - ${approxC} = ${ansNum} 。`
      ]
    };
  };

  GENERATORS.fas_08 = function () {
    const pools = [
      { m1: [5, 1, 3], m2: [2, 1, 2], m3: [1, 1, 6] },
      { m1: [4, 1, 4], m2: [1, 1, 2], m3: [1, 3, 4] },
      { m1: [6, 1, 5], m2: [2, 1, 2], m3: [1, 3, 10] },
      { m1: [3, 3, 8], m2: [1, 1, 2], m3: [2, 1, 4] }
    ];
    const p = pick(pools);
    const L = lcm3(p.m1[2], p.m2[2], p.m3[2]);
    const f1 = fFromMixed(...p.m1);
    const f2 = fFromMixed(...p.m2);
    const f3 = fFromMixed(...p.m3);
    const ansF = fAdd(fSub(f1, f2), f3);
    const cmF = fSub(f1, fAdd(f2, f3));
    if (cmF.n <= 0) return null;
    const ans = fToStr(ansF);
    const cm = fToStr(cmF);
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "", [fToStr(fAdd(ansF, F(1, 2)))]));
    if (!opts) return null;
    return {
      sig: `fas08-${fToStr(f1)}-${fToStr(f2)}-${fToStr(f3)}`,
      fractionHelper: {
        lcmLock: {
          prompt: `找出分母 ${p.m1[2]}、${p.m2[2]}、${p.m3[2]} 的最小公倍數：`,
          choices: [Math.max(4, L - 2), L, L * 2].sort((a, b) => a - b),
          correctLcm: L,
          expansionText: `通分母為 ${L}，記得「由左至右」計算，先計 ${fToStr(f1)} - ${fToStr(f2)} ！`
        }
      },
      question: `計算 ${fToStr(f1)} - ${fToStr(f2)} + ${fToStr(f3)} （答案約至最簡）：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `加減同級運算必須「由左至右」計！唔可以先計後面加法，正確係 ${ans} 。`,
      hintSteps: [
        `步驟 1：先算左邊減法：${fToStr(f1)} - ${fToStr(f2)} = ${fToStr(fSub(f1, f2))} 。`,
        `步驟 2：再加上 ${fToStr(f3)} ，得 ${ans} 。`
      ]
    };
  };

  GENERATORS.fas_09 = function () {
    const pools = [
      { tot: 5, am: [1, 3, 4], extra: [0, 2, 5] },
      { tot: 6, am: [1, 2, 5], extra: [0, 3, 4] },
      { tot: 7, am: [2, 1, 4], extra: [0, 1, 2] },
      { tot: 8, am: [2, 1, 2], extra: [0, 2, 5] }
    ];
    const p = pick(pools);
    const amF = fFromMixed(...p.am);
    const exF = fFromMixed(...p.extra);
    const pmF = fAdd(amF, exF);
    const soldF = fAdd(amF, pmF);
    const ansF = fSub(F(p.tot, 1), soldF);
    if (ansF.n <= 0) return null;
    const ans = fUnit(ansF, "公斤");
    const cm = fUnit(pmF, "公斤");
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "公斤", [fUnit(soldF, "公斤")]));
    if (!opts) return null;
    const L = lcm(p.am[2], p.extra[2]);
    return {
      sig: `fas09-${p.tot}-${fToStr(amF)}-${fToStr(exF)}`,
      fractionHelper: {
        lcmLock: {
          prompt: `找出分母 ${p.am[2]} 和 ${p.extra[2]} 的最小公倍數：`,
          choices: [Math.max(4, L - 5), L, L * 2].sort((a, b) => a - b),
          correctLcm: L,
          expansionText: `下午賣出 ${fToStr(amF)} + ${fToStr(exF)} = ${fToStr(pmF)} 公斤，全日共賣出 ${fToStr(soldF)} 公斤！`
        }
      },
      question: `有機農莊收割了 ${p.tot} 公斤士多啤梨，上午賣出 ${fToStr(amF)} 公斤，下午比上午多賣出 ${fToStr(exF)} 公斤，還餘下多少公斤？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `${cm} 係下午賣出嘅重量！必須計埋上午同下午總共賣出 ${fToStr(soldF)} 公斤，再用 ${p.tot} 減去，得 ${ans} 。`,
      hintSteps: [
        `步驟 1：下午賣出 ${fToStr(amF)} + ${fToStr(exF)} = ${fToStr(pmF)} 公斤。`,
        `步驟 2：餘下 ${p.tot} - (${fToStr(amF)} + ${fToStr(pmF)}) = ${ans} 。`
      ]
    };
  };

  GENERATORS.fas_10 = function () {
    const pools = [
      { m1: [4, 3, 10], m2: [1, 4, 5], m3: [2, 7, 15] },
      { m1: [3, 1, 2], m2: [2, 2, 3], m3: [1, 5, 6] },
      { m1: [2, 3, 4], m2: [1, 5, 6], m3: [1, 1, 3] },
      { m1: [3, 2, 5], m2: [2, 1, 4], m3: [1, 7, 20] }
    ];
    const p = pick(pools);
    const L = lcm3(p.m1[2], p.m2[2], p.m3[2]);
    const f1 = fFromMixed(...p.m1);
    const f2 = fFromMixed(...p.m2);
    const f3 = fFromMixed(...p.m3);
    const ansF = fSub(fAdd(f1, f2), f3);
    const ans = fToStr(ansF);
    const cm = fToStr(fAdd(ansF, F(1, L)));
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "", [fToStr(fSub(ansF, F(1, 2)))]));
    if (!opts) return null;
    return {
      sig: `fas10-${fToStr(f1)}-${fToStr(f2)}-${fToStr(f3)}`,
      fractionHelper: {
        lcmLock: {
          prompt: `找出分母 ${p.m1[2]}、${p.m2[2]}、${p.m3[2]} 的最小公倍數：`,
          choices: [Math.max(6, L / 2), L, L * 2].sort((a, b) => a - b),
          correctLcm: L,
          expansionText: `通分母為 ${L}，再逐項加減並約至最簡！`
        }
      },
      question: `計算 ${fToStr(f1)} + ${fToStr(f2)} - ${fToStr(f3)} （答案約至最簡）：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `通分母成 ${L} 後要核對擴分分子有冇乘準，最後結果係 ${ans} 。`,
      hintSteps: [
        `步驟 1：三個分母最小公倍數係 ${L} 。`,
        `步驟 2：先加後減並約至最簡，得 ${ans} 。`
      ]
    };
  };

  // ======================== 5M1 多邊形面積 (pa_01–pa_10) ========================
  GENERATORS.pa_01 = function () {
    const b = randInt(8, 18);
    const h = randInt(5, 12);
    const s = h + randInt(2, 5);
    const area = b * h;
    const ans = `${area} cm²`;
    const cm = `${b * s} cm²`;
    const opts = makeOptions(ans, cm, [`${Math.round((b * h) / 2)} cm²`, `${2 * (b + s)} cm²`]);
    if (!opts) return null;
    return {
      sig: `par-${b}-${h}-${s}`,
      visual: { type: "geometry_svg", shape: "parallelogram", baseText: `底 ${b} cm`, heightText: `高 ${h} cm`, slantText: `斜邊 ${s} cm` },
      question: `一個平行四邊形的底是 ${b} cm，斜邊長 ${s} cm，對應的垂直高是 ${h} cm，它的面積是多少？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `平行四邊形面積 ＝ 底 × 垂直高！斜邊 ${s} cm 係干擾數字，答案係 ${b} × ${h} = ${ans} 。`,
      hintSteps: [
        `步驟 1：搵垂直符號所指的高（${h} cm），忽視斜邊（${s} cm）。`,
        `步驟 2：計算 ${b} × ${h} = ${ans} 。`
      ]
    };
  };

  GENERATORS.pa_02 = function () {
    const b = randInt(4, 10) * 2;
    const h = randInt(5, 13);
    const area = (b * h) / 2;
    const ans = `${area} cm²`;
    const cm = `${b * h} cm²`;
    const opts = makeOptions(ans, cm, [`${area + b} cm²`, `${Math.max(1, area - h)} cm²`]);
    if (!opts) return null;
    return {
      sig: `tri-${b}-${h}`,
      visual: { type: "geometry_svg", shape: "triangle", baseText: `底 ${b} cm`, heightText: `高 ${h} cm` },
      question: `一個三角形交通標誌牌的底是 ${b} cm，高是 ${h} cm，這個標誌牌的面積是多少？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `千祈唔好唔記得「÷ 2」！三角形面積 ＝ 底 × 高 ÷ 2 ＝ ${b} × ${h} ÷ 2 = ${ans} 。`,
      hintSteps: [
        `步驟 1：套用公式：三角形面積 ＝ 底 × 高 ÷ 2。`,
        `步驟 2：${b} × ${h} ÷ 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.pa_03 = function () {
    const b = randInt(4, 9) * 2;
    const h = randInt(4, 10);
    const s = h + randInt(4, 8);
    const area = (b * h) / 2;
    const ans = `${area} m²`;
    const cm = `${(b * s) / 2} m²`;
    const opts = makeOptions(ans, cm, [`${b * h} m²`, `${area + h} m²`]);
    if (!opts) return null;
    return {
      sig: `otri-${b}-${h}-${s}`,
      visual: { type: "geometry_svg", shape: "obtuse_triangle", baseText: `底 ${b} m`, heightText: `高 ${h} m`, slantText: `斜邊 ${s} m` },
      question: `觀察右圖鈍角三角形，底邊長 ${b} m，向底邊延長線所作的垂直高為 ${h} m，另一條斜邊長 ${s} m，求面積：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `鈍角三角形的高喺圖形外面，但依然只乘垂直高 ${h} m（唔好乘斜邊 ${s} m）！${b} × ${h} ÷ 2 = ${ans} 。`,
      hintSteps: [
        `步驟 1：找出底邊延長線上的垂直高 ${h} m。`,
        `步驟 2：${b} × ${h} ÷ 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.pa_04 = function () {
    const top = randInt(4, 10);
    const bot = top + randInt(2, 5) * 2;
    const h = randInt(4, 10);
    const area = ((top + bot) * h) / 2;
    const ans = `${area} m²`;
    const cm = `${(top + bot) * h} m²`;
    const opts = makeOptions(ans, cm, [`${(bot * h) / 2} m²`, `${area + h} m²`]);
    if (!opts) return null;
    return {
      sig: `trap-${top}-${bot}-${h}`,
      visual: { type: "geometry_svg", shape: "trapezoid", topText: `上底 ${top} m`, bottomText: `下底 ${bot} m`, heightText: `高 ${h} m` },
      question: `一個梯形花圃的上底是 ${top} m，下底是 ${bot} m，高是 ${h} m，花圃的面積是多少？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `梯形面積口訣：「（上底＋下底）× 高 ÷ 2」，記得最後要 ÷ 2！所以係 ${ans} 。`,
      hintSteps: [
        `步驟 1：先加兩底：${top} + ${bot} = ${top + bot} m。`,
        `步驟 2：乘高再除 2：${top + bot} × ${h} ÷ 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.pa_05 = function () {
    const top = randInt(5, 10);
    const bot = top + randInt(2, 4) * 2;
    const h = randInt(4, 9);
    const s = h + randInt(2, 4);
    const area = ((top + bot) * h) / 2;
    const ans = `${area} cm²`;
    const cm = `${((top + bot) * s) / 2} cm²`;
    const opts = makeOptions(ans, cm, [`${(top + bot) * h} cm²`, `${area + s} cm²`]);
    if (!opts) return null;
    return {
      sig: `rtrap-${top}-${bot}-${h}-${s}`,
      visual: { type: "geometry_svg", shape: "right_trapezoid", topText: `上底 ${top} cm`, bottomText: `下底 ${bot} cm`, heightText: `高 ${h} cm`, slantText: `斜腰 ${s} cm` },
      question: `一個直角梯形的上底是 ${top} cm，下底是 ${bot} cm，垂直的一腰長 ${h} cm，另一條斜腰長 ${s} cm，求面積：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `直角梯形垂直嗰條腰先係「高（${h} cm）」，唔好乘斜腰 ${s} cm！所以係 ${ans} 。`,
      hintSteps: [
        `步驟 1：確認高係垂直腰 ${h} cm，忽視斜腰 ${s} cm。`,
        `步驟 2：(${top} + ${bot}) × ${h} ÷ 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.pa_06 = function () {
    const b = randInt(7, 16);
    const h = randInt(5, 12);
    const area = b * h;
    const ans = `${b} cm`;
    const cm = `${area - h} cm`;
    const opts = makeOptions(ans, cm, [`${b * 2} cm`, `${b + 3} cm`]);
    if (!opts) return null;
    return {
      sig: `rpar-${b}-${h}`,
      visual: { type: "geometry_svg", shape: "parallelogram", baseText: "底 ? cm", heightText: `高 ${h} cm`, areaText: `面積 ${area} cm²` },
      question: `一塊平行四邊形木板的面積是 ${area} cm²，已知它的高是 ${h} cm，對應的底長多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `已知面積求底，要用除法「面積 ÷ 高」，唔係減法！${area} ÷ ${h} = ${ans} 。`,
      hintSteps: [
        `步驟 1：反求公式：底 ＝ 面積 ÷ 高。`,
        `步驟 2：${area} ÷ ${h} = ${ans} 。`
      ]
    };
  };

  GENERATORS.pa_07 = function () {
    const b = randInt(4, 10) * 2;
    const h = randInt(6, 14);
    const area = (b * h) / 2;
    const ans = `${h} cm`;
    const cm = `${area / b} cm`;
    const opts = makeOptions(ans, cm, [`${h + 2} cm`, `${h - 2} cm`]);
    if (!opts) return null;
    return {
      sig: `rtri-${b}-${h}`,
      visual: { type: "geometry_svg", shape: "triangle", baseText: `底 ${b} cm`, heightText: "高 ? cm", areaText: `面積 ${area} cm²` },
      question: `一面三角形錦旗的面積是 ${area} cm²，底邊長 ${b} cm，這面錦旗的高是多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `三角形反求高必先「面積 × 2」！${area} × 2 ÷ ${b} = ${area * 2} ÷ ${b} = ${ans} 。`,
      hintSteps: [
        `步驟 1：先將面積乘 2：${area} × 2 = ${area * 2} 。`,
        `步驟 2：再除以底 ${b}：${area * 2} ÷ ${b} = ${ans} 。`
      ]
    };
  };

  GENERATORS.pa_08 = function () {
    const top = randInt(3, 8);
    const h = randInt(2, 5) * 2;
    const bot = top + randInt(3, 9);
    const area = ((top + bot) * h) / 2;
    const ans = `${bot} cm`;
    const cm = `${top + bot} cm`;
    const opts = makeOptions(ans, cm, [`${bot - 2} cm`, `${bot + 3} cm`]);
    if (!opts) return null;
    return {
      sig: `rtrapb-${top}-${bot}-${h}`,
      visual: { type: "geometry_svg", shape: "trapezoid", topText: `上底 ${top} cm`, bottomText: "下底 ? cm", heightText: `高 ${h} cm`, areaText: `面積 ${area} cm²` },
      question: `一個梯形的面積是 ${area} cm²，上底是 ${top} cm，高是 ${h} cm，它的下底長多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `${cm} 係「上底＋下底」嘅總和！記得最後減返上底 ${top} cm，得出下底係 ${ans} 。`,
      hintSteps: [
        `步驟 1：先算上底＋下底 ＝ ${area} × 2 ÷ ${h} = ${top + bot} cm。`,
        `步驟 2：減去上底 ${top} cm：${top + bot} - ${top} = ${ans} 。`
      ]
    };
  };

  GENERATORS.pa_09 = function () {
    const outerW = randInt(10, 16);
    const outerH = randInt(9, 14);
    const cutW = randInt(4, outerW - 3);
    const cutH = randInt(3, outerH - 3);
    const ansNum = outerW * outerH - cutW * cutH;
    const cmNum = outerW * outerH;
    const ans = `${ansNum} cm²`;
    const cm = `${cmNum} cm²`;
    const opts = makeOptions(ans, cm, [`${ansNum + cutW} cm²`, `${ansNum - cutH} cm²`]);
    if (!opts) return null;
    return {
      sig: `lshape-${outerW}-${outerH}-${cutW}-${cutH}`,
      visual: { type: "geometry_svg", shape: "l_shape", outerH, outerW, cutW, cutH },
      question: `觀察右圖 L 形多邊形，外圍左邊總高 ${outerH} cm、底邊總長 ${outerW} cm，右上角缺口寬 ${cutW} cm、高 ${cutH} cm。求面積：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `填補法要記得減去右上角缺口面積（${cutW} × ${cutH} = ${cutW * cutH} cm²）！所以係 ${cmNum} - ${cutW * cutH} = ${ans} 。`,
      hintSteps: [
        `步驟 1：大長方形面積：${outerW} × ${outerH} = ${cmNum} cm²。`,
        `步驟 2：減去右上角缺口 ${cutW} × ${cutH} = ${cutW * cutH} cm²，得 ${ans} 。`
      ]
    };
  };

  GENERATORS.pa_10 = function () {
    const rectW = randInt(12, 20);
    const rectH = randInt(8, 14);
    const triBase = randInt(2, Math.floor((rectW - 4) / 2)) * 2;
    const triHeight = randInt(3, rectH - 3);
    const rectArea = rectW * rectH;
    const triArea = (triBase * triHeight) / 2;
    const ansNum = rectArea - triArea;
    const cmNum = rectArea - triBase * triHeight;
    const ans = `${ansNum} m²`;
    const cm = `${cmNum} m²`;
    const opts = makeOptions(ans, cm, [`${rectArea} m²`, `${rectArea + triArea} m²`]);
    if (!opts) return null;
    return {
      sig: `rmt-${rectW}-${rectH}-${triBase}-${triHeight}`,
      visual: { type: "geometry_svg", shape: "rect_minus_tri", rectW, rectH, triBase, triHeight },
      question: `在一個長 ${rectW} m、闊 ${rectH} m 的長方形草地中間，開闢了一個底 ${triBase} m、高 ${triHeight} m 的三角形水池，餘下草地面積是多少 m²？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `水池係三角形，面積要記得「÷ 2」！三角形面積 ＝ ${triBase} × ${triHeight} ÷ 2 = ${triArea} m²，餘下 ${ans} 。`,
      hintSteps: [
        `步驟 1：長方形面積：${rectW} × ${rectH} = ${rectArea} m²。`,
        `步驟 2：減去三角形水池 ${triArea} m²，餘下 ${ans} 。`
      ]
    };
  };

  // ======================== 5S1 圓 (c_01–c_10) ========================
  function circlePt(deg, r) {
    const rad = (deg * Math.PI) / 180;
    return {
      x: Math.round((150 + r * Math.cos(rad)) * 10) / 10,
      y: Math.round((100 + r * Math.sin(rad)) * 10) / 10
    };
  }

  GENERATORS.c_01 = function () {
    const labels = pick([
      { r: "OA", c1: "BC", s: "OD", c2: "EF" },
      { r: "OP", c1: "MN", s: "OQ", c2: "RS" },
      { r: "OR", c1: "AB", s: "OT", c2: "KL" },
      { r: "OM", c1: "PQ", s: "ON", c2: "UV" }
    ]);
    const ang = pick([0, 30, 60, 120, 150, 210, 240, 300, 330]);
    const rEnd = circlePt(ang, 75);
    const sEnd = circlePt(ang + 135, 48);
    const ch1A = circlePt(ang + 55, 75);
    const ch1B = circlePt(ang + 125, 75);
    const ch2A = circlePt(ang + 235, 75);
    const ch2B = circlePt(ang + 305, 75);
    const opts = makeOptions(labels.r, labels.c1, [labels.s, labels.c2]);
    if (!opts) return null;
    return {
      sig: `crad-${labels.r}-${ang}`,
      circlePartsConfig: {
        instruction: "請點擊圖中代表「半徑」的線段（由圓心 O 連至圓周）！",
        targetId: "r1",
        showCenter: true,
        segments: [
          { id: "r1", label: labels.r, x1: 150, y1: 100, x2: rEnd.x, y2: rEnd.y, role: "radius", wrongHint: "" },
          { id: "c1", label: labels.c1, x1: ch1A.x, y1: ch1A.y, x2: ch1B.x, y2: ch1B.y, role: "chord", wrongHint: `${labels.c1} 兩端在圓周上，但沒有經過圓心 O，它只是弦！` },
          { id: "s1", label: labels.s, x1: 150, y1: 100, x2: sEnd.x, y2: sEnd.y, role: "incomplete", wrongHint: `${labels.s} 未去到圓周就停低咗，唔係半徑！` },
          { id: "c2", label: labels.c2, x1: ch2A.x, y1: ch2A.y, x2: ch2B.x, y2: ch2B.y, role: "chord", wrongHint: `${labels.c2} 沒有由圓心 O 出發，只是一條弦！` }
        ]
      },
      question: "觀察上方圓形（O 是圓心），哪一條線段是這個圓的「半徑」？先在圖上點擊該線段，再發射答案！",
      options: opts,
      answer: labels.r,
      commonMistake: labels.c1,
      mistakeFeedback: `${labels.c1} 無經過圓心 O，佢只係弦！半徑必須由「圓心 O」連到「圓周」，所以係 ${labels.r} 。`,
      hintSteps: [
        "步驟 1：半徑必須一端在圓心 O，另一端剛好在圓周上。",
        `步驟 2：只有線段 ${labels.r} 符合這兩個條件。`
      ]
    };
  };

  GENERATORS.c_02 = function () {
    const labels = pick([
      { d: "PQ", c: "MN", r: "OR", s: "ST" },
      { d: "AB", c: "CD", r: "OE", s: "FG" },
      { d: "XY", c: "UV", r: "OZ", s: "HK" }
    ]);
    const ang = pick([0, 30, 150, 20, 160]);
    const d1 = circlePt(ang, 75);
    const d2 = circlePt(ang + 180, 75);
    const rEnd = circlePt(ang + 90, 75);
    const chA = circlePt(ang + 45, 75);
    const chB = circlePt(ang + 135, 75);
    const sA = circlePt(ang + 230, 44);
    const sB = circlePt(ang + 310, 44);
    const opts = makeOptions(labels.d, labels.c, [labels.r, labels.s]);
    if (!opts) return null;
    return {
      sig: `cdia-${labels.d}-${ang}`,
      circlePartsConfig: {
        instruction: "請點擊圖中代表「直徑」的線段（經過圓心 O 且兩端在圓周上）！",
        targetId: "d1",
        showCenter: true,
        segments: [
          { id: "d1", label: labels.d, x1: d1.x, y1: d1.y, x2: d2.x, y2: d2.y, role: "diameter", wrongHint: "" },
          { id: "c1", label: labels.c, x1: chA.x, y1: chA.y, x2: chB.x, y2: chB.y, role: "chord", wrongHint: `${labels.c} 無經過圓心 O，只係弦，唔係直徑！` },
          { id: "r1", label: labels.r, x1: 150, y1: 100, x2: rEnd.x, y2: rEnd.y, role: "radius", wrongHint: `${labels.r} 只係由圓心到圓周，佢係半徑！` },
          { id: "s1", label: labels.s, x1: sA.x, y1: sA.y, x2: sB.x, y2: sB.y, role: "incomplete", wrongHint: `${labels.s} 兩端未掂到圓周，唔係直徑！` }
        ]
      },
      question: "觀察上方圓形（O 是圓心），哪一條線段是這個圓的「直徑」？先點擊圖中線段再選答案！",
      options: opts,
      answer: labels.d,
      commonMistake: labels.c,
      mistakeFeedback: `直徑必須同時「兩端在圓周」同「經過圓心 O」！只有 ${labels.d} 符合條件。`,
      hintSteps: [
        "步驟 1：直徑兩端都要掂到圓周。",
        `步驟 2：而且一定要穿過圓心 O，所以答案係 ${labels.d} 。`
      ]
    };
  };

  GENERATORS.c_03 = function () {
    const r = randInt(3, 15);
    const ans = `${r} cm`;
    const cm = `${r * 2} cm`;
    const opts = makeOptions(ans, cm, [`${r + 2} cm`, `${Math.max(1, r - 1)} cm`]);
    if (!opts) return null;
    return {
      sig: `radii-${r}`,
      visual: { type: "geometry_svg", shape: "circle_radii", radiusA: `OA = ${r} cm`, radiusB: "OB = ? cm" },
      question: `在同一個圓中（O 是圓心），已知半徑 OA 長 ${r} cm，另一條半徑 OB 長多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `OA 同 OB 都係「同一個圓」嘅半徑，長度一定相等！唔使乘 2，答案係 ${ans} 。`,
      hintSteps: [
        "步驟 1：圓心 O 到圓周上任何一點的距離都相同。",
        `步驟 2：OA = ${r} cm，所以 OB = ${ans} 。`
      ]
    };
  };

  GENERATORS.c_04 = function () {
    const r = randInt(4, 18);
    const item = pick(["圓形時鐘", "圓形餐碟", "圓形茶杯墊", "圓形硬幣", "圓形按鈕"]);
    const ans = `${r * 2} cm`;
    const cm = `${r} cm`;
    const opts = makeOptions(ans, cm, [`${r * 2 + 2} cm`, `${r + 2} cm`]);
    if (!opts) return null;
    return {
      sig: `r2d-${r}-${item}`,
      question: `一個${item}的半徑是 ${r} cm，它的直徑是多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `直徑 ＝ 半徑 × 2！${r} × 2 = ${ans} 。`,
      hintSteps: [
        "步驟 1：同一個圓內，直徑永遠係半徑的 2 倍。",
        `步驟 2：${r} × 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.c_05 = function () {
    const r = randInt(4, 16);
    const d = r * 2;
    const item = pick(["圓形碟子", "圓形薄餅", "圓形鏡子", "圓形時鐘", "圓形杯蓋"]);
    const ans = `${r} cm`;
    const cm = `${d * 2} cm`;
    const opts = makeOptions(ans, cm, [`${r + 2} cm`, `${Math.max(1, r - 2)} cm`]);
    if (!opts) return null;
    return {
      sig: `d2r-${d}-${item}`,
      question: `一個${item}的直徑是 ${d} cm，它的半徑是多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `已知直徑求半徑要「÷ 2」，唔係乘 2！${d} ÷ 2 = ${ans} 。`,
      hintSteps: [
        "步驟 1：半徑 ＝ 直徑 ÷ 2。",
        `步驟 2：${d} ÷ 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.c_06 = function () {
    const r = randInt(2, 7);
    const initR = r === 2 ? 4 : r - 1;
    const ans = `${r * 2} cm`;
    const cm = `${r} cm`;
    const opts = makeOptions(ans, cm, [`${r + 2} cm`, `${r * 2 + 2} cm`]);
    if (!opts) return null;
    return {
      sig: `comp1-${r}`,
      compassConfig: {
        instruction: `把圓規兩腳張開至 ${r} cm，點擊「🧭 旋轉畫圓」完成畫圓並解鎖炮台！`,
        targetRadius: r,
        minRadius: 1,
        maxRadius: 8,
        initialRadius: initR,
        promptSpec: `目標：畫出一個「半徑 ${r} cm」的圓`,
        wrongRadiusHint: `題目要求畫「半徑 ${r} cm」的圓，請將圓規兩腳距離調到 ${r} cm 再畫圓！`
      },
      question: `用圓規把兩腳張開 ${r} cm 畫出一個圓，這個圓的「直徑」是多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `圓規兩腳張開距離係「半徑（${r} cm）」，所以直徑要 × 2 變 ${ans} ！`,
      hintSteps: [
        `步驟 1：圓規張開 ${r} cm，即半徑 = ${r} cm。`,
        `步驟 2：直徑 = ${r} × 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.c_07 = function () {
    const r = randInt(2, 7);
    const d = r * 2;
    const initR = r === 3 ? 5 : 3;
    const ans = `${r} cm`;
    const cm = `${d} cm`;
    const opts = makeOptions(ans, cm, [`${d * 2} cm`, `${r + 1} cm`]);
    if (!opts) return null;
    return {
      sig: `comp2-${d}`,
      compassConfig: {
        instruction: `題目要求畫「直徑 ${d} cm」的圓！調校圓規兩腳張開距離（半徑），再點擊畫圓！`,
        targetRadius: r,
        minRadius: 1,
        maxRadius: 8,
        initialRadius: initR,
        promptSpec: `目標：畫出一個「直徑 ${d} cm」的圓`,
        wrongRadiusHint: `題目要求直徑 ${d} cm，圓規兩腳張開距離係「半徑」（${d} ÷ 2 = ${r} cm）呀！`
      },
      question: `如果想用圓規畫出一個「直徑是 ${d} cm」的圓，圓規兩腳之間應張開多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `圓規張開嘅係「半徑」唔係直徑！張開 ${d} cm 會畫成直徑 ${d * 2} cm。正確係 ${d} ÷ 2 = ${ans} 。`,
      hintSteps: [
        "步驟 1：圓規兩腳距離 ＝ 圓的半徑。",
        `步驟 2：${d} ÷ 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.c_08 = function () {
    // engine.js circles_row SVG 固定畫 3 個並列圓形
    const r = randInt(2, 9);
    const d = r * 2;
    const total = d * 3;
    const ans = `${r} cm`;
    const cm = `${d} cm`;
    const opts = makeOptions(ans, cm, [`${r + 2} cm`, `${total / 2} cm`]);
    if (!opts) return null;
    return {
      sig: `crow-${total}`,
      visual: { type: "geometry_svg", shape: "circles_row", count: 3, totalText: `總長 ${total} cm` },
      question: `三個大小相同的圓緊貼排成一列，總長度是 ${total} cm。每個圓的「半徑」是多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `${cm} 係每個圓嘅「直徑」（${total} ÷ 3）！求半徑仲要再除以 2，答案係 ${ans} 。`,
      hintSteps: [
        `步驟 1：每個圓直徑 ＝ ${total} ÷ 3 = ${d} cm。`,
        `步驟 2：每個圓半徑 ＝ ${d} ÷ 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.c_09 = function () {
    const h = randInt(3, 9) * 2;
    const w = h + randInt(2, 6);
    const r = h / 2;
    const ans = `${r} cm`;
    const cm = `${w / 2} cm`;
    const opts = makeOptions(ans, cm, [`${h} cm`, `${w} cm`]);
    if (!opts) return null;
    return {
      sig: `cirrect-${w}-${h}`,
      visual: { type: "geometry_svg", shape: "circle_in_rect", rectWText: `長 ${w} cm`, rectHText: `闊 ${h} cm` },
      question: `在一張長 ${w} cm、闊 ${h} cm 的長方形卡紙內剪出一個最大的圓，這個圓的「半徑」是多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `最大圓嘅直徑受較短嗰條邊「闊 ${h} cm」限制，唔係長邊 ${w} cm！所以半徑係 ${h} ÷ 2 = ${ans} 。`,
      hintSteps: [
        `步驟 1：最大圓直徑 ＝ 長方形的闊 ＝ ${h} cm。`,
        `步驟 2：半徑 ＝ ${h} ÷ 2 = ${ans} 。`
      ]
    };
  };

  GENERATORS.c_10 = function () {
    const r1 = randInt(5, 11);
    const r2 = randInt(2, r1 - 1);
    const d2 = r2 * 2;
    const ansNum = r1 + r2;
    const ans = `${ansNum} cm`;
    const cm = `${r1 + d2} cm`;
    const opts = makeOptions(ans, cm, [`${r1 - r2} cm`, `${r1 * 2 + r2} cm`]);
    if (!opts) return null;
    return {
      sig: `tang-${r1}-${d2}`,
      visual: { type: "geometry_svg", shape: "two_circles_tangent", leftText: `大圓半徑 ${r1} cm`, rightText: `小圓直徑 ${d2} cm` },
      question: `大圓的半徑是 ${r1} cm，小圓的直徑是 ${d2} cm，兩個圓如圖緊貼並排（外切），兩圓圓心之間的距離是多少 cm？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `小圓畀嘅係「直徑 ${d2} cm」，要先除 2 變半徑 ${r2} cm！圓心距 ＝ ${r1} + ${r2} = ${ans} 。`,
      hintSteps: [
        `步驟 1：小圓半徑 ＝ ${d2} ÷ 2 = ${r2} cm。`,
        `步驟 2：兩圓圓心距離 ＝ ${r1} + ${r2} = ${ans} 。`
      ]
    };
  };

  // ======================== 5E1 古今數字 (an_01–an_10) ========================
  GENERATORS.an_01 = function () {
    const num = randInt(1, 9) * 1000 + randInt(1, 9) * 100 + randInt(1, 9) * 10;
    const bank = toBankUpper(num);
    const ans = `${num} 元`;
    const cm = `${Math.floor(num / 1000) * 1000 + (num % 100)} 元`;
    const opts = makeOptions(ans, cm === ans ? `${num + 100} 元` : cm, [`${num + 10} 元`, `${num - 10} 元`]);
    if (!opts) return null;
    return {
      sig: `an01-${num}`,
      question: `銀行支票上寫著「${bank}元」，代表阿拉伯數字多少元？`,
      options: opts,
      answer: ans,
      commonMistake: cm === ans ? `${num + 100} 元` : cm,
      mistakeFeedback: `逐位對照：${bank} 對應阿拉伯數字係 ${ans} 。`,
      hintSteps: [
        `步驟 1：壹貳參肆伍陸柒捌玖 分別對應 1–9。`,
        `步驟 2：將仟、佰、拾合起來得出 ${ans} 。`
      ]
    };
  };

  GENERATORS.an_02 = function () {
    const num = randInt(2, 9) * 1000 + randInt(1, 9) * 10 + randInt(1, 9);
    const ans = toBankUpper(num);
    const cm = ans.replace(/零/g, "");
    const d1 = ans.replace("參", "三").replace("伍", "五").replace("肆", "四");
    const opts = makeOptions(ans, cm, [d1 === ans ? toBankUpper(num + 100) : d1, toBankUpper(num + 10)]);
    if (!opts) return null;
    return {
      sig: `an02-${num}`,
      question: `把阿拉伯數字 ${num} 寫成標準中國大寫數字（銀行支票寫法），正確的是哪一個？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `百位係 0，必須補寫「零」字！標準銀行大寫係「${ans}」。`,
      hintSteps: [
        `步驟 1：${num} 的百位是 0，讀寫時要補一個「零」。`,
        `步驟 2：換成銀行防塗改大寫得「${ans}」。`
      ]
    };
  };

  GENERATORS.an_03 = function () {
    const p = pick([
      { s: "L 和 C", a: "50 和 100", cm: "50 和 500", d: ["100 和 500", "50 和 1000"] },
      { s: "D 和 M", a: "500 和 1000", cm: "50 和 100", d: ["100 和 500", "100 和 1000"] },
      { s: "V 和 L", a: "5 和 50", cm: "10 和 50", d: ["5 和 100", "10 和 100"] },
      { s: "X 和 D", a: "10 和 500", cm: "10 和 100", d: ["50 和 500", "10 和 1000"] },
      { s: "C 和 M", a: "100 和 1000", cm: "100 和 500", d: ["50 和 1000", "500 和 1000"] }
    ]);
    const opts = makeOptions(p.a, p.cm, p.d);
    if (!opts) return null;
    return {
      sig: `an03-${p.s}`,
      question: `在羅馬數字中，符號 ${p.s} 分別代表哪兩個數？`,
      options: opts,
      answer: p.a,
      commonMistake: p.cm,
      mistakeFeedback: `記住羅馬數字七大符號：I=1、V=5、X=10、L=50、C=100、D=500、M=1000！所以 ${p.s} 係 ${p.a} 。`,
      hintSteps: [
        "步驟 1：背口訣 I(1)、V(5)、X(10)、L(50)、C(100)、D(500)、M(1000)。",
        `步驟 2：${p.s} 分別代表 ${p.a} 。`
      ]
    };
  };

  GENERATORS.an_04 = function () {
    const num = pick([14, 19, 24, 29, 34, 39, 44, 49]);
    const rom = toRoman(num);
    const blocks = romanToBlocks(num);
    const ans = String(num);
    const cm = String(num + 2);
    const opts = makeOptions(ans, cm, [String(num - 1), String(num + 1)]);
    if (!opts) return null;
    return {
      sig: `an04-${rom}`,
      decodeConfig: {
        instruction: `點擊翻開全部羅馬數字古石板，睇清左減右加再發射答案！`,
        blocks
      },
      question: `先翻開石板拆解羅馬數字 ${rom}，它代表哪個阿拉伯數字？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `小心「左減右加」！左邊較細嘅符號要用減法。${rom} 拆解後合計係 ${ans} 。`,
      hintSteps: [
        `步驟 1：逐塊翻開古石板：${blocks.map((b) => `${b.symbol}=${b.value}`).join("、")} 。`,
        `步驟 2：將全部數值相加得出 ${ans} 。`
      ]
    };
  };

  GENERATORS.an_05 = function () {
    const hr = randInt(1, 11);
    const rom = toRoman(hr);
    const ans = `${hr} 時正`;
    const wrong = hr === 9 ? 11 : hr === 4 ? 6 : hr + 1;
    const cm = `${wrong} 時正`;
    const opts = makeOptions(ans, cm, [`${hr === 1 ? 12 : hr - 1} 時正`, `${((hr + 2) % 11) + 1} 時正`]);
    if (!opts) return null;
    return {
      sig: `rclk-${hr}`,
      visual: { type: "geometry_svg", shape: "roman_clock", hour: hr, minute: 0, caption: `古董鐘面：時針指著 ${rom}、分針指著 XII` },
      question: `觀察上圖羅馬數字古董鐘，時針指著 ${rom}、分針指著 XII，現在是幾時正？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `符號 ${rom} 代表數字 ${hr}，分針指著 XII（12）即「正點」，所以係 ${ans} 。`,
      hintSteps: [
        `步驟 1：時針指著羅馬數字 ${rom} ＝ ${hr} 。`,
        `步驟 2：分針指著 XII 代表 00 分，即 ${ans} 。`
      ]
    };
  };

  GENERATORS.an_06 = function () {
    const pool = [
      { n: 49, a: "XLIX", cm: "IL", d: ["XLXI", "XXXXIX"] },
      { n: 44, a: "XLIV", cm: "XXXXIV", d: ["XLVII", "LXIV"] },
      { n: 94, a: "XCIV", cm: "LXXXXIV", d: ["CXIV", "XCVI"] },
      { n: 99, a: "XCIX", cm: "IC", d: ["LXXXXIX", "CXIX"] },
      { n: 40, a: "XL", cm: "XXXX", d: ["LX", "XLI"] },
      { n: 90, a: "XC", cm: "LXXXX", d: ["CX", "IC"] }
    ];
    const p = pick(pool);
    const opts = makeOptions(p.a, p.cm, p.d);
    if (!opts) return null;
    return {
      sig: `an06-${p.n}`,
      question: `把阿拉伯數字 ${p.n} 寫成標準羅馬數字，哪一個才是正確寫法？`,
      options: opts,
      answer: p.a,
      commonMistake: p.cm,
      mistakeFeedback: `羅馬數字要分十位、個位寫，而且同一符號最多連續寫 3 次！${p.n} 正確寫作 ${p.a} 。`,
      hintSteps: [
        `步驟 1：先寫十位 ${Math.floor(p.n / 10) * 10} = ${toRoman(Math.floor(p.n / 10) * 10)} 。`,
        `步驟 2：再接上個位，合併得 ${p.a} 。`
      ]
    };
  };

  GENERATORS.an_07 = function () {
    const wan = randInt(2, 8);
    const shi = randInt(2, 9);
    const ge = randInt(1, 9);
    const num = wan * 10000 + shi * 10 + ge;
    const ans = toBankUpper(num);
    const cm = ans.replace("零", "");
    const opts = makeOptions(ans, cm, [toBankUpper(num + 100), toBankUpper(num + 1000)]);
    if (!opts) return null;
    return {
      sig: `an07-${num}`,
      question: `把 ${num} 寫成標準中國大寫數字，正確寫法是：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `連續幾個零（千位、百位）只需讀寫「一個零」！所以正確寫作「${ans}」。`,
      hintSteps: [
        `步驟 1：萬位係 ${BANK_DIGITS[wan]}萬，中間兩個 0 只補一個「零」。`,
        `步驟 2：加上十位同個位，得「${ans}」。`
      ]
    };
  };

  GENERATORS.an_08 = function () {
    const num = pick([64, 69, 74, 79, 84, 89, 144, 194, 249]);
    const rom = toRoman(num);
    const blocks = romanToBlocks(num);
    const ans = String(num);
    const cm = String(num + 2);
    const opts = makeOptions(ans, cm, [String(num - 10), String(num + 10)]);
    if (!opts) return null;
    return {
      sig: `an08-${rom}`,
      decodeConfig: {
        instruction: `逐塊翻開羅馬石板，算出 ${rom} 的總數值：`,
        blocks
      },
      question: `翻開石板拆解羅馬數字 ${rom}，它代表多少？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `翻開全部石板逐段相加：${blocks.map((b) => b.value).join(" + ")} = ${ans} 。`,
      hintSteps: [
        `步驟 1：各石板數值為 ${blocks.map((b) => `${b.symbol}=${b.value}`).join("、")} 。`,
        `步驟 2：總和等於 ${ans} 。`
      ]
    };
  };

  GENERATORS.an_09 = function () {
    const yr = pick([1997, 1994, 1989, 1949, 1974, 1984, 2008, 2024, 1969, 2019]);
    const rom = toRoman(yr);
    const blocks = romanToBlocks(yr);
    const ans = `${yr} 年`;
    const cm = `${yr + 2} 年`;
    const opts = makeOptions(ans, cm, [`${yr - 10} 年`, `${yr + 10} 年`]);
    if (!opts) return null;
    return {
      sig: `an09-${yr}`,
      decodeConfig: {
        instruction: `翻開古碑石板，破解這座古碑上刻著的年份！`,
        blocks
      },
      question: `古碑上刻著年份 ${rom}，它代表西元哪一年？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `逐塊相加：${blocks.map((b) => b.value).join(" + ")} = ${yr}，答案係 ${ans} 。`,
      hintSteps: [
        `步驟 1：分開解碼 ${blocks.map((b) => `${b.symbol}=${b.value}`).join("、")} 。`,
        `步驟 2：全部相加得 ${ans} 。`
      ]
    };
  };

  GENERATORS.an_10 = function () {
    const mid = pick([890, 690, 490, 790]);
    const romNum = mid + 14;
    const araNum = mid + 9;
    const bank = toBankUpper(mid);
    const rom = toRoman(romNum);
    const ans = `乙（${rom} = ${romNum}）`;
    const cm = `甲（${bank} = ${mid}）`;
    const opts = makeOptions(ans, cm, [`丙（${araNum}）`, "三個數一樣大"]);
    if (!opts) return null;
    return {
      sig: `an10-${mid}`,
      question: `比較以下三個數：甲「${bank}」、乙「${rom}」、丙「${araNum}」，哪一個最大？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `全部轉成阿拉伯數字最穩陣！甲 = ${mid}、乙 = ${romNum}、丙 = ${araNum}，所以最大係 ${ans} 。`,
      hintSteps: [
        `步驟 1：甲 = ${mid} ，乙 ${rom} = ${romNum} 。`,
        `步驟 2：${romNum} > ${araNum} > ${mid} ，所以乙最大。`
      ]
    };
  };

  // ======================== 總評估 exam_sem1_a (ea_01–ea_15) ========================
  GENERATORS.ea_01 = GENERATORS.md_01;
  GENERATORS.ea_02 = function () {
    const yi = randInt(2, 8);
    const wan = pick([60, 40, 80, 30, 50]);
    const ge = pick([800, 500, 300, 600, 200]);
    const num = yi * 100000000 + wan * 10000 + ge;
    const readStr = toChineseRead(num, false);
    const ans = String(num);
    const cm = String(num).replace("00", "0");
    const opts = makeOptions(ans, cm, [String(yi * 10000000 + wan * 1000 + ge), String(num + 1000)]);
    if (!opts) return null;
    return {
      sig: `ea02-${num}`,
      radarConfig: { items: [{ label: "億級寫數", digits: "?????????" }] },
      question: `寫出「${readStr}」的阿拉伯數字寫法：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `萬級同個級都要補夠 4 位！正確係 ${ans} 。`,
      hintSteps: [
        `步驟 1：億級是 ${yi}，萬級是 ${String(wan).padStart(4, "0")} 。`,
        `步驟 2：個級是 ${String(ge).padStart(4, "0")} ，連寫為 ${ans} 。`
      ]
    };
  };
  GENERATORS.ea_03 = function () {
    const g = GENERATORS.md_05();
    if (!g) return null;
    return {
      ...g,
      radarConfig: {
        items: g.radarConfig.items.map((it, i) => ({ label: ["P", "Q", "R"][i], digits: it.digits }))
      },
      question: g.question.replace(/A =/g, "P =").replace(/B =/g, "Q =").replace(/C =/g, "R ="),
      answer: g.answer.replace(/A/g, "P").replace(/B/g, "Q").replace(/C/g, "R"),
      commonMistake: g.commonMistake.replace(/A/g, "P").replace(/B/g, "Q").replace(/C/g, "R"),
      options: g.options.map((o) => o.replace(/A/g, "P").replace(/B/g, "Q").replace(/C/g, "R")),
      mistakeFeedback: g.mistakeFeedback.replace(/A/g, "P").replace(/B/g, "Q").replace(/C/g, "R"),
      hintSteps: g.hintSteps.map((h) => h.replace(/A/g, "P").replace(/B/g, "Q").replace(/C/g, "R"))
    };
  };
  GENERATORS.ea_04 = function () {
    const k = randInt(2, 7);
    const wan = randInt(5, 9);
    const num = (k * 10 + 8) * 1000000 + 9 * 100000 + wan * 10000 + randInt(100, 900);
    const rounded = (k * 10 + 9) * 1000000;
    const ans = spaceDigits(rounded);
    const cm = spaceDigits((k * 10 + 8) * 1000000);
    const opts = makeOptions(ans, cm, [spaceDigits((k * 10 + 9) * 1000000 + 100000), spaceDigits((k + 1) * 10000000)]);
    if (!opts) return null;
    return {
      sig: `ea04-${num}`,
      radarConfig: {
        items: [{ label: "取近似值", digits: String(num) }],
        roundTargetPos: 6,
        observePos: 5,
        roundNote: `目標：百萬位（8）｜ 觀察十萬位（9）→ 進 1 變 ${ans}！`
      },
      question: `把 ${spaceDigits(num)} 用四捨五入法取近似值至最接近的「百萬位」：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `十萬位係 9（≥ 5），要向百萬位進 1！答案係 ${ans} 。`,
      hintSteps: [
        "步驟 1：找出百萬位（8），睇右邊十萬位（9）。",
        `步驟 2：9 ≥ 5 要進 1，答案係 ${ans} 。`
      ]
    };
  };
  GENERATORS.ea_05 = GENERATORS.md_10;
  GENERATORS.ea_06 = function () {
    const poolLess = [[5, 11], [4, 9], [3, 7], [5, 12], [6, 13], [3, 8], [4, 10]];
    const poolMore = [[6, 11], [5, 9], [4, 7], [7, 12], [5, 8], [7, 13], [3, 5]];
    const aPair = pick(poolLess);
    const m3 = shuffle(poolMore).slice(0, 3);
    const ans = fToRawStr(...aPair);
    const cm = fToRawStr(...m3[0]);
    const opts = makeOptions(ans, cm, [fToRawStr(...m3[1]), fToRawStr(...m3[2])]);
    if (!opts) return null;
    return {
      sig: `ea06-${ans}-${cm}`,
      question: `不用通分，快速判斷以下哪個分數比 1/2 小？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `分子小過分母一半嘅分數先比 1/2 小！${aPair[1]} 的一半係 ${aPair[1] / 2}，只有 ${ans} 分子較細。`,
      hintSteps: [
        "步驟 1：將每個分母除 2 得出基準。",
        `步驟 2：只有 ${ans} 的分子少過分母一半。`
      ]
    };
  };
  GENERATORS.ea_07 = function () {
    const pools = [
      [[2, 5], [3, 10], [1, 2]],
      [[1, 3], [1, 6], [1, 2]],
      [[3, 4], [1, 8], [1, 2]],
      [[2, 3], [5, 12], [1, 4]],
      [[3, 5], [7, 10], [1, 2]]
    ];
    const [a, b, c] = pick(pools);
    const ansF = fAdd(fAdd(F(...a), F(...b)), F(...c));
    const ans = fToStr(ansF);
    const cm = fToStr(F(a[0] + b[0] + c[0], a[1] + b[1] + c[1]));
    const opts = makeOptions(ans, cm, makeFracDistractors(ansF, "", [fToStr(fAdd(F(...a), F(...b)))]));
    if (!opts) return null;
    return {
      sig: `ea07-${a.join("/")}-${b.join("/")}`,
      question: `計算 ${fToRawStr(...a)} + ${fToRawStr(...b)} + ${fToRawStr(...c)} （答案以最簡帶分數表示）：`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `分數加法必須先通分母，唔可以將分母直接相加！答案係 ${ans} 。`,
      hintSteps: [
        `步驟 1：找出三個分母的最小公倍數並擴分。`,
        `步驟 2：相加後化作最簡帶分數得 ${ans} 。`
      ]
    };
  };
  GENERATORS.ea_08 = function () {
    const g = GENERATORS.fas_05();
    if (!g) return null;
    return {
      ...g,
      fractionHelper: undefined,
      question: g.question.replace(/麵包店/g, "水桶").replace(/麵粉/g, "水").replace(/做蛋糕/g, "淋花").replace(/公斤/g, "升"),
      answer: g.answer.replace(/公斤/g, "升"),
      commonMistake: g.commonMistake.replace(/公斤/g, "升"),
      options: g.options.map((o) => o.replace(/公斤/g, "升")),
      mistakeFeedback: g.mistakeFeedback.replace(/公斤/g, "升"),
      hintSteps: g.hintSteps.map((h) => h.replace(/公斤/g, "升"))
    };
  };
  GENERATORS.ea_09 = function () {
    const g = GENERATORS.fas_06();
    if (!g) return null;
    return { ...g, fractionHelper: undefined };
  };
  GENERATORS.ea_10 = function () {
    const g = GENERATORS.fas_08();
    if (!g) return null;
    return { ...g, fractionHelper: undefined };
  };
  GENERATORS.ea_11 = GENERATORS.pa_01;
  GENERATORS.ea_12 = GENERATORS.pa_03;
  GENERATORS.ea_13 = GENERATORS.pa_04;
  GENERATORS.ea_14 = GENERATORS.pa_07;
  GENERATORS.ea_15 = GENERATORS.pa_10;

  // ======================== 總評估 exam_sem1_b (eb_01–eb_15) ========================
  GENERATORS.eb_01 = function () {
    const g = GENERATORS.fm_02();
    if (!g) return null;
    return { ...g, slashConfig: undefined, question: g.question.replace(/：先點擊可約簡.*$/, "（答案約至最簡）：") };
  };
  GENERATORS.eb_02 = function () {
    const g = GENERATORS.fm_03();
    if (!g) return null;
    return { ...g, slashConfig: undefined, question: g.question.replace(/：先將.*$/, "（答案以最簡帶分數表示）：") };
  };
  GENERATORS.eb_03 = GENERATORS.fm_04;
  GENERATORS.eb_04 = GENERATORS.fm_05;
  GENERATORS.eb_05 = GENERATORS.fm_06;
  GENERATORS.eb_06 = function () {
    const g = GENERATORS.alg_03();
    if (!g) return null;
    return { ...g, algebraConfig: undefined, question: g.question.replace(/：先組合.*$/, "：") };
  };
  GENERATORS.eb_07 = function () {
    const g = GENERATORS.alg_05();
    if (!g) return null;
    return { ...g, algebraConfig: undefined };
  };
  GENERATORS.eb_08 = GENERATORS.alg_07;
  GENERATORS.eb_09 = function () {
    const g = GENERATORS.alg_09();
    if (!g) return null;
    return { ...g, algebraConfig: undefined };
  };
  GENERATORS.eb_10 = function () {
    const v = pick(VARS);
    const add = pick([10, 12, 15, 20, 24]);
    const div = randInt(3, 6);
    const ans = `(${v} + ${add})/${div}`;
    const cm = `${v} + ${add}/${div}`;
    const opts = makeOptions(ans, cm, [`(${v} - ${add})/${div}`, `${div}/(${v} + ${add})`]);
    if (!opts) return null;
    return {
      sig: `eb10-${v}-${add}-${div}`,
      question: `一盒彈珠原有 ${v} 粒，爸爸再放進 ${add} 粒後，把全部彈珠平均分給 ${div} 位小朋友，每位分得多少粒？`,
      options: opts,
      answer: ans,
      commonMistake: cm,
      mistakeFeedback: `先加後除必須將 (${v} + ${add}) 整體放在分子！答案係 ${ans} 。`,
      hintSteps: [
        `步驟 1：合共有 (${v} + ${add}) 粒彈珠。`,
        `步驟 2：平均分給 ${div} 位，寫成 ${ans} 。`
      ]
    };
  };
  GENERATORS.eb_11 = GENERATORS.bc_02;
  GENERATORS.eb_12 = GENERATORS.bc_03;
  GENERATORS.eb_13 = GENERATORS.bc_04;
  GENERATORS.eb_14 = function () {
    const g = GENERATORS.bc_05();
    if (!g) return null;
    return { ...g, visual: undefined };
  };
  GENERATORS.eb_15 = GENERATORS.bc_09;

  // ---------------------------------------------------------------------------
  // 6. 嚴格輸出驗證器
  // ---------------------------------------------------------------------------
  function hasBadToken(str) {
    return typeof str === "string" && /\b(NaN|undefined|null)\b/.test(str);
  }

  function isValidQuestion(q) {
    if (!q || typeof q !== "object") return false;
    if (!q.id || !q.question || typeof q.question !== "string" || hasBadToken(q.question)) return false;
    if (!Array.isArray(q.options) || q.options.length !== 4) return false;
    const uniq = new Set(q.options.map((o) => String(o).trim()));
    if (uniq.size !== 4) return false;
    for (const o of q.options) {
      if (!o || typeof o !== "string" || hasBadToken(o)) return false;
    }
    if (!q.options.includes(q.answer)) return false;
    if (!q.options.includes(q.commonMistake)) return false;
    if (q.answer === q.commonMistake) return false;
    if (!q.mistakeFeedback || typeof q.mistakeFeedback !== "string" || hasBadToken(q.mistakeFeedback)) return false;
    if (!Array.isArray(q.hintSteps) || q.hintSteps.length < 2) return false;
    for (const h of q.hintSteps) {
      if (!h || typeof h !== "string" || hasBadToken(h)) return false;
    }
    if (q.visual && q.visual.type === "geometry_svg" && q.visual.shape === "l_shape") {
      if (!(q.visual.cutW < q.visual.outerW && q.visual.cutH < q.visual.outerH)) return false;
    }
    if (q.visual && q.visual.type === "geometry_svg" && q.visual.shape === "rect_minus_tri") {
      if (!(q.visual.triBase < q.visual.rectW && q.visual.triHeight < q.visual.rectH)) return false;
    }
    if (q.mechanic === "compass_draw" && q.compassConfig) {
      if (q.compassConfig.targetRadius < q.compassConfig.minRadius || q.compassConfig.targetRadius > q.compassConfig.maxRadius) {
        return false;
      }
    }
    if (q.mechanic === "numeral_decode" && q.decodeConfig) {
      if (!Array.isArray(q.decodeConfig.blocks) || q.decodeConfig.blocks.length < 2) return false;
    }
    return true;
  }

  // ---------------------------------------------------------------------------
  // 7. 對外公開 API
  // ---------------------------------------------------------------------------
  function getSupportedIds() {
    return Object.keys(GENERATORS);
  }

  function generateVariant(baseQ) {
    const fallback = deepClone(baseQ);
    if (!baseQ || !baseQ.id || !GENERATORS[baseQ.id]) return fallback;

    const id = baseQ.id;
    const recent = recentSignatures[id] || [];
    const baseText = String(baseQ.question || "");
    let best = null;
    let bestSig = null;

    for (let attempt = 0; attempt < 16; attempt++) {
      let patch = null;
      try {
        patch = GENERATORS[id](baseQ);
      } catch (err) {
        patch = null;
      }
      if (!patch) continue;

      const sig = patch.sig || patch.question;
      const merged = Object.assign(deepClone(baseQ), patch);
      delete merged.sig;
      // 若生成器明確設為 undefined，代表該評估題不附帶原視覺／輔助面板
      Object.keys(patch).forEach((k) => {
        if (patch[k] === undefined) delete merged[k];
      });
      // 強制鎖定原始核心識別碼與評估分類欄位
      merged.id = baseQ.id;
      merged.level = baseQ.level;
      merged.levelLabel = baseQ.levelLabel;
      merged.mechanic = baseQ.mechanic;
      if (baseQ.monster !== undefined) merged.monster = deepClone(baseQ.monster);
      if (baseQ.unitCode !== undefined) merged.unitCode = baseQ.unitCode;
      if (baseQ.unitLabel !== undefined) merged.unitLabel = baseQ.unitLabel;

      if (!isValidQuestion(merged)) continue;

      best = merged;
      bestSig = sig;
      if (!recent.includes(sig) && merged.question !== baseText) {
        break;
      }
    }

    if (!best) return fallback;
    const updated = [bestSig, ...recent].slice(0, RECENT_LIMIT);
    recentSignatures[id] = updated;
    return best;
  }

  function shuffleWithinLevels(questions) {
    const groups = new Map();
    for (const q of questions) {
      const lv = Number(q.level) || 1;
      if (!groups.has(lv)) groups.set(lv, []);
      groups.get(lv).push(q);
    }
    const levels = Array.from(groups.keys()).sort((a, b) => a - b);
    const out = [];
    for (const lv of levels) {
      out.push(...shuffle(groups.get(lv)));
    }
    return out;
  }

  function buildSessionQuestions(questions, opts) {
    const options = opts || {};
    const useVariants = Boolean(options.useVariants);
    const shuffleWithinLevel = Boolean(options.shuffleWithinLevel);
    const list = Array.isArray(questions) ? questions : [];

    let result = list.map((q) => (useVariants ? generateVariant(q) : deepClone(q)));

    if (options.mode === "topic" || shuffleWithinLevel) {
      if (shuffleWithinLevel) {
        result = shuffleWithinLevels(result);
      } else {
        result.sort((a, b) => (Number(a.level) || 1) - (Number(b.level) || 1));
      }
    }
    return result;
  }

  function resetHistory() {
    Object.keys(recentSignatures).forEach((k) => delete recentSignatures[k]);
  }

  global.P5QuestionVariants = {
    getSupportedIds,
    generateVariant,
    buildSessionQuestions,
    isValidQuestion,
    resetHistory,
    _helpers: { gcd, lcm, toChineseRead, toBankUpper, toRoman, romanToBlocks, fToStr }
  };
})(typeof window !== "undefined" ? window : globalThis);
