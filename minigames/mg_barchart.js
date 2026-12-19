/* =========================================================================
   P5-Math-Quest 小遊戲卡帶：複合棒形圖 (p5_compound_barchart · 5D1)
   1. bc_scale_scanner  — 🔍 刻度雷達神探（縱／橫複合讀圖、半格換算與差值）
   2. bc_round_factory  — 🎯 湊整製圖工場（少一位四捨五入＋互動半格拉棒）
   3. bc_chart_detective — 🕵️ 棒形圖捉錯神探（捉錯棒條、淨利潤比較與平均數）
   ========================================================================= */
(function () {
  if (!window.P5MiniGames) return;

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatGridNum(g) {
    return Number.isInteger(g) ? String(g) : g.toFixed(1);
  }

  function formatVal(n) {
    return String(Math.round(n));
  }

  function scalePlaceMeta(scale) {
    if (scale === 1000) {
      return { placeName: "百位", wrongPlaceName: "千位", decisionPlace: "十位", stepVal: 100, wrongStepVal: 1000 };
    }
    if (scale === 10000) {
      return { placeName: "千位", wrongPlaceName: "萬位", decisionPlace: "百位", stepVal: 1000, wrongStepVal: 10000 };
    }
    return { placeName: "萬位", wrongPlaceName: "十萬位", decisionPlace: "千位", stepVal: 10000, wrongStepVal: 100000 };
  }

  function roundTo(val, step) {
    return Math.round(val / step) * step;
  }

  function nearestHalfGrid(val, scale) {
    return Math.round((val / scale) * 2) / 2;
  }

  function createRuntimeTracker(ctx, onArcadeEnd) {
    const timers = new Set();
    const intervals = new Set();
    let destroyed = false;
    let timeLeft = 60;

    function addTimeout(fn, ms) {
      const id = setTimeout(() => {
        timers.delete(id);
        if (!destroyed) fn();
      }, ms);
      timers.add(id);
      return id;
    }

    function startTimer(onTick) {
      if (ctx.mode !== "arcade") return;
      timeLeft = 60;
      const id = setInterval(() => {
        if (destroyed) {
          clearInterval(id);
          return;
        }
        timeLeft = Math.max(0, timeLeft - 1);
        if (onTick) onTick(timeLeft);
        if (timeLeft <= 0) {
          clearInterval(id);
          intervals.delete(id);
          if (onArcadeEnd) onArcadeEnd();
        }
      }, 1000);
      intervals.add(id);
    }

    function dispose() {
      destroyed = true;
      timers.forEach((id) => clearTimeout(id));
      intervals.forEach((id) => clearInterval(id));
      timers.clear();
      intervals.clear();
    }

    return {
      isDestroyed: () => destroyed,
      getTimeLeft: () => timeLeft,
      addTimeout,
      startTimer,
      dispose
    };
  }

  /* -------------------------------------------------------------------------
     共用複合棒形圖互動 SVG 繪製器
     - 支援 vertical / horizontal
     - 支援點擊棒條（含大尺寸透明觸控熱區，方便 iPad）
     - 支援雷達虛線對齊、錯誤標記脈動框、平均數水平線
     ------------------------------------------------------------------------- */
  function renderInteractiveChartSVG(cfg, opts, escapeHtml) {
    const orientation = cfg.orientation || "vertical";
    const scale = cfg.scalePerGrid;
    const maxGrids = cfg.maxGrids || 6;
    const series = cfg.series || [];
    const categories = cfg.categories || [];
    const selectedKeys = (opts && opts.selectedKeys) || [];
    const lockedKeys = (opts && opts.lockedKeys) || [];
    const bugKey = (opts && opts.bugKey) || null;
    const avgGrids = opts && typeof opts.avgGrids === "number" ? opts.avgGrids : null;
    const clickable = !(opts && opts.clickable === false);

    const legendHtml = series
      .map(
        (s) =>
          `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-black text-slate-700">
            <span class="inline-block" style="width:12px;height:12px;border-radius:3px;background:${s.color};flex-shrink:0;"></span>
            ${escapeHtml(s.label)}
          </span>`
      )
      .join("");

    let svgInner = "";
    const viewW = 460;
    const viewH = orientation === "vertical" ? 250 : Math.max(195, 76 + categories.length * 76);

    if (orientation === "vertical") {
      const padL = 62;
      const padR = 20;
      const padT = 22;
      const padB = 42;
      const plotW = viewW - padL - padR;
      const plotH = viewH - padT - padB;

      // 格線與半格虛線
      for (let g = 0; g <= maxGrids; g++) {
        const y = padT + plotH - (g / maxGrids) * plotH;
        const val = g * scale;
        svgInner += `<line x1="${padL}" y1="${y}" x2="${viewW - padR}" y2="${y}" stroke="${g === 0 ? "#475569" : "#CBD5E1"}" stroke-width="${g === 0 ? 2 : 1}" />`;
        svgInner += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="800" fill="#334155">${val}</text>`;
        if (g < maxGrids) {
          const hy = padT + plotH - ((g + 0.5) / maxGrids) * plotH;
          svgInner += `<line x1="${padL}" y1="${hy}" x2="${viewW - padR}" y2="${hy}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="4 4" />`;
        }
      }

      svgInner += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#475569" stroke-width="2" />`;

      // 分組與棒條
      const catW = plotW / categories.length;
      const sCount = series.length;
      const barGap = 8;
      const innerW = Math.min(catW * 0.72, sCount * 48 + (sCount - 1) * barGap);
      const barW = Math.min(44, (innerW - (sCount - 1) * barGap) / sCount);
      const totalGroupW = sCount * barW + (sCount - 1) * barGap;

      categories.forEach((cat, ci) => {
        const groupLeft = padL + ci * catW + (catW - totalGroupW) / 2;
        const cx = padL + ci * catW + catW / 2;
        svgInner += `<text x="${cx}" y="${viewH - 15}" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">${escapeHtml(cat.name)}</text>`;

        series.forEach((ser, si) => {
          const v = cat.values[si];
          const key = `${ci}-${si}`;
          const bh = (v / maxGrids) * plotH;
          const bx = groupLeft + si * (barW + barGap);
          const by = padT + plotH - bh;
          const isSelected = selectedKeys.includes(key);
          const isLocked = lockedKeys.includes(key);
          const isBug = bugKey === key;

          const strokeCol = isBug ? "#E11D48" : isSelected || isLocked ? "#0F172A" : "none";
          const strokeW = isBug || isSelected || isLocked ? 3 : 0;

          svgInner += `<g class="${clickable ? "cursor-pointer" : ""} mg-chart-bar" data-bar-key="${key}" data-ci="${ci}" data-si="${si}">`;
          svgInner += `<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="5" fill="${ser.color}" stroke="${strokeCol}" stroke-width="${strokeW}" class="mg-bar-grow ${isBug ? "mg-bug-spot" : ""}" />`;
          if (clickable) {
            svgInner += `<rect x="${bx - 5}" y="${padT}" width="${barW + 10}" height="${plotH}" fill="transparent" />`;
          }
          if (isSelected || isLocked) {
            svgInner += `<line x1="${padL}" y1="${by}" x2="${bx + barW}" y2="${by}" stroke="#0F172A" stroke-width="2" stroke-dasharray="5 3" class="mg-radar-sweep" />`;
            svgInner += `<circle cx="${padL}" cy="${by}" r="4.5" fill="#F59E0B" stroke="#0F172A" stroke-width="1.5" />`;
            svgInner += `<rect x="${bx - 2}" y="${Math.max(2, by - 21)}" width="${barW + 4}" height="17" rx="5" fill="#0F172A" />`;
            svgInner += `<text x="${bx + barW / 2}" y="${Math.max(14, by - 9)}" text-anchor="middle" font-size="10" font-weight="900" fill="#FEF08A">${formatGridNum(v)}格</text>`;
          }
          if (isBug) {
            svgInner += `<text x="${bx + barW / 2}" y="${Math.max(15, by - 6)}" text-anchor="middle" font-size="14">⚠️</text>`;
          }
          svgInner += `</g>`;
        });
      });

      if (avgGrids !== null) {
        const ay = padT + plotH - (avgGrids / maxGrids) * plotH;
        svgInner += `<line x1="${padL}" y1="${ay}" x2="${viewW - padR}" y2="${ay}" stroke="#7C3AED" stroke-width="2.5" stroke-dasharray="7 4" class="mg-radar-sweep" />`;
        svgInner += `<rect x="${viewW - padR - 92}" y="${Math.max(4, ay - 22)}" width="90" height="18" rx="6" fill="#7C3AED" />`;
        svgInner += `<text x="${viewW - padR - 47}" y="${Math.max(16, ay - 9)}" text-anchor="middle" font-size="10" font-weight="900" fill="#FFFFFF">平均 ${formatGridNum(avgGrids)} 格</text>`;
      }
    } else {
      // horizontal
      const padL = 78;
      const padR = 26;
      const padT = 18;
      const padB = 34;
      const plotW = viewW - padL - padR;
      const plotH = viewH - padT - padB;

      for (let g = 0; g <= maxGrids; g++) {
        const x = padL + (g / maxGrids) * plotW;
        const val = g * scale;
        svgInner += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + plotH}" stroke="${g === 0 ? "#475569" : "#CBD5E1"}" stroke-width="${g === 0 ? 2 : 1}" />`;
        svgInner += `<text x="${x}" y="${viewH - 12}" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">${val}</text>`;
        if (g < maxGrids) {
          const hx = padL + ((g + 0.5) / maxGrids) * plotW;
          svgInner += `<line x1="${hx}" y1="${padT}" x2="${hx}" y2="${padT + plotH}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="4 4" />`;
        }
      }

      svgInner += `<line x1="${padL}" y1="${padT + plotH}" x2="${viewW - padR}" y2="${padT + plotH}" stroke="#475569" stroke-width="2" />`;

      const catH = plotH / categories.length;
      const sCount = series.length;
      const barGap = 6;
      const barH = Math.min(26, (catH * 0.72 - (sCount - 1) * barGap) / sCount);
      const totalGroupH = sCount * barH + (sCount - 1) * barGap;

      categories.forEach((cat, ci) => {
        const groupTop = padT + ci * catH + (catH - totalGroupH) / 2;
        const cy = padT + ci * catH + catH / 2;
        svgInner += `<text x="${padL - 8}" y="${cy + 4}" text-anchor="end" font-size="12" font-weight="900" fill="#1E293B">${escapeHtml(cat.name)}</text>`;

        series.forEach((ser, si) => {
          const v = cat.values[si];
          const key = `${ci}-${si}`;
          const bw = (v / maxGrids) * plotW;
          const by = groupTop + si * (barH + barGap);
          const isSelected = selectedKeys.includes(key);
          const isLocked = lockedKeys.includes(key);
          const strokeCol = isSelected || isLocked ? "#0F172A" : "none";
          const strokeW = isSelected || isLocked ? 3 : 0;

          svgInner += `<g class="${clickable ? "cursor-pointer" : ""} mg-chart-bar" data-bar-key="${key}" data-ci="${ci}" data-si="${si}">`;
          svgInner += `<rect x="${padL}" y="${by}" width="${bw}" height="${barH}" rx="5" fill="${ser.color}" stroke="${strokeCol}" stroke-width="${strokeW}" class="mg-bar-grow" />`;
          if (clickable) {
            svgInner += `<rect x="${padL}" y="${by - 5}" width="${plotW}" height="${barH + 10}" fill="transparent" />`;
          }
          if (isSelected || isLocked) {
            svgInner += `<line x1="${padL + bw}" y1="${by}" x2="${padL + bw}" y2="${padT + plotH}" stroke="#0F172A" stroke-width="2" stroke-dasharray="5 3" class="mg-radar-sweep" />`;
            svgInner += `<circle cx="${padL + bw}" cy="${padT + plotH}" r="4.5" fill="#F59E0B" stroke="#0F172A" stroke-width="1.5" />`;
            const pillX = Math.min(viewW - padR - 42, padL + bw + 6);
            svgInner += `<rect x="${pillX}" y="${by + barH / 2 - 9}" width="40" height="18" rx="5" fill="#0F172A" />`;
            svgInner += `<text x="${pillX + 20}" y="${by + barH / 2 + 4}" text-anchor="middle" font-size="10" font-weight="900" fill="#FEF08A">${formatGridNum(v)}格</text>`;
          }
          svgInner += `</g>`;
        });
      });
    }

    return `
      <div class="bg-slate-50 rounded-2xl border-2 border-slate-200 p-3 sm:p-4 space-y-2.5">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-sm sm:text-base font-black text-slate-900">📊 ${escapeHtml(cfg.title)}</div>
          <span translate="no" class="notranslate px-2.5 py-1 rounded-xl bg-teal-100 border border-teal-300 text-teal-900 text-xs font-black">
            1 格 ＝ ${scale} ${escapeHtml(cfg.unit)}
          </span>
        </div>
        <div class="flex items-center gap-2 flex-wrap">${legendHtml}</div>
        <div class="bg-white rounded-xl border border-slate-200 p-2 overflow-hidden">
          <svg viewBox="0 0 ${viewW} ${viewH}" class="w-full h-auto block" style="user-select:none" role="img" aria-label="${escapeHtml(cfg.title)}">
            ${svgInner}
          </svg>
        </div>
      </div>
    `;
  }

  /* =========================================================================
     小遊戲 1：🔍 刻度雷達神探 (bc_scale_scanner)
     ========================================================================= */
  const SCANNER_EXPLORE_LEVELS = [
    {
      taskType: "single",
      title: "嘉年華會首兩星期載客人次",
      orientation: "vertical",
      scalePerGrid: 1000,
      unit: "人次",
      maxGrids: 7,
      series: [
        { label: "第一星期", color: "#3B82F6" },
        { label: "第二星期", color: "#F97316" }
      ],
      categories: [
        { name: "海盜船", values: [4.5, 6] },
        { name: "過山車", values: [5.5, 5] }
      ],
      targets: [{ ci: 0, si: 1 }],
      prompt: "先點按「海盜船 · 第二星期（橙色）」棒條鎖定雷達刻度，再選出載客人次！",
      answer: 6000,
      distractors: [
        { val: 6, trap: "scale" },
        { val: 4500, trap: "series" },
        { val: 600, trap: "zero" }
      ]
    },
    {
      taskType: "single",
      title: "嘉年華會首兩星期載客人次",
      orientation: "vertical",
      scalePerGrid: 1000,
      unit: "人次",
      maxGrids: 7,
      series: [
        { label: "第一星期", color: "#3B82F6" },
        { label: "第二星期", color: "#F97316" }
      ],
      categories: [
        { name: "海盜船", values: [4.5, 6] },
        { name: "過山車", values: [5.5, 5] }
      ],
      targets: [{ ci: 1, si: 0 }],
      prompt: "挑戰半格！點按「過山車 · 第一星期（藍色）」棒條，計算準確人次：",
      answer: 5500,
      distractors: [
        { val: 5050, trap: "half" },
        { val: 5000, trap: "dropHalf" },
        { val: 550, trap: "zero" }
      ]
    },
    {
      taskType: "single",
      title: "都市固體廢物每日棄置量",
      orientation: "horizontal",
      scalePerGrid: 10000,
      unit: "公噸",
      maxGrids: 5,
      series: [
        { label: "廚餘", color: "#10B981" },
        { label: "廢紙", color: "#F59E0B" }
      ],
      categories: [
        { name: "2024 年", values: [3.5, 2] },
        { name: "2025 年", values: [2.5, 4] }
      ],
      targets: [{ ci: 0, si: 0 }],
      prompt: "橫向雷達！點按「2024 年 · 廚餘（綠色）」棒條，讀出公噸數：",
      answer: 35000,
      distractors: [
        { val: 3500, trap: "zero" },
        { val: 30500, trap: "half" },
        { val: 20000, trap: "series" }
      ]
    },
    {
      taskType: "diff",
      title: "涼茶分店上月收入與支出",
      orientation: "vertical",
      scalePerGrid: 100000,
      unit: "元",
      maxGrids: 6,
      series: [
        { label: "收入", color: "#3B82F6" },
        { label: "支出", color: "#EF4444" }
      ],
      categories: [
        { name: "旺角店", values: [4, 2.5] },
        { name: "銅鑼灣店", values: [5, 3] }
      ],
      targets: [
        { ci: 0, si: 0 },
        { ci: 0, si: 1 }
      ],
      prompt: "差值任務！點按「旺角店」的收入同支出兩條棒，計算兩者相差多少元（即淨賺）：",
      answer: 150000,
      distractors: [
        { val: 15000, trap: "zero" },
        { val: 650000, trap: "sum" },
        { val: 105000, trap: "half" }
      ]
    },
    {
      taskType: "diff",
      title: "港鐵兩站平日繁忙時段客量",
      orientation: "horizontal",
      scalePerGrid: 10000,
      unit: "人",
      maxGrids: 6,
      series: [
        { label: "早上", color: "#06B6D4" },
        { label: "黃昏", color: "#8B5CF6" }
      ],
      categories: [
        { name: "九龍塘站", values: [5.5, 4] },
        { name: "金鐘站", values: [4.5, 5] }
      ],
      targets: [
        { ci: 0, si: 0 },
        { ci: 0, si: 1 }
      ],
      prompt: "終極掃描！點按「九龍塘站」早上同黃昏兩條棒，計算相差多少人：",
      answer: 15000,
      distractors: [
        { val: 1500, trap: "zero" },
        { val: 95000, trap: "sum" },
        { val: 10500, trap: "half" }
      ]
    }
  ];

  function generateScannerArcadePuzzle() {
    const themes = [
      { title: "圖書館借閱量統計", unit: "本", scales: [1000, 10000], cats: ["文學類", "科學類"], s: ["甲班", "乙班"], colors: ["#3B82F6", "#F97316"] },
      { title: "環保回收箱收集量", unit: "公斤", scales: [1000, 10000], cats: ["屋苑A", "屋苑B"], s: ["膠樽", "鋁罐"], colors: ["#10B981", "#8B5CF6"] },
      { title: "社區中心活動參加人數", unit: "人次", scales: [1000, 10000], cats: ["星期六", "星期日"], s: ["上午", "下午"], colors: ["#06B6D4", "#EC4899"] },
      { title: "涼茶分店營業額統計", unit: "元", scales: [10000, 100000], cats: ["旺角店", "沙田店"], s: ["上月", "本月"], colors: ["#3B82F6", "#F59E0B"] }
    ];
    const th = themes[Math.floor(Math.random() * themes.length)];
    const sc = { scale: th.scales[Math.floor(Math.random() * th.scales.length)], unit: th.unit };
    const orient = Math.random() < 0.5 ? "vertical" : "horizontal";
    const pool = [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5];
    const pickV = () => pool[Math.floor(Math.random() * pool.length)];
    const categories = th.cats.map((name) => ({ name, values: [pickV(), pickV()] }));
    const ci = Math.floor(Math.random() * 2);
    const si = Math.floor(Math.random() * 2);
    const useDiff = Math.random() < 0.4 && categories[ci].values[0] !== categories[ci].values[1];

    if (useDiff) {
      const a = categories[ci].values[0];
      const b = categories[ci].values[1];
      const dg = Math.abs(a - b);
      const ans = Math.round(dg * sc.scale);
      const sumAns = Math.round((a + b) * sc.scale);
      return {
        taskType: "diff",
        title: th.title,
        orientation: orient,
        scalePerGrid: sc.scale,
        unit: sc.unit,
        maxGrids: 6,
        series: [
          { label: th.s[0], color: th.colors[0] },
          { label: th.s[1], color: th.colors[1] }
        ],
        categories,
        targets: [
          { ci, si: 0 },
          { ci, si: 1 }
        ],
        prompt: `點按「${th.cats[ci]}」的兩條棒，計算兩者相差多少${sc.unit}！`,
        answer: ans,
        distractors: [
          { val: Math.max(1, Math.round(ans / 10)), trap: "zero" },
          { val: sumAns, trap: "sum" },
          { val: Math.round(dg * 10) / 10, trap: "scale" }
        ]
      };
    }

    const gv = categories[ci].values[si];
    const otherV = categories[ci].values[1 - si];
    const ans = Math.round(gv * sc.scale);
    const halfTrap = !Number.isInteger(gv)
      ? Math.floor(gv) * sc.scale + Math.round(sc.scale / 20)
      : Math.round((gv + 0.5) * sc.scale);
    const altSeries = otherV !== gv ? Math.round(otherV * sc.scale) : Math.round((gv - 0.5) * sc.scale);

    return {
      taskType: "single",
      title: th.title,
      orientation: orient,
      scalePerGrid: sc.scale,
      unit: sc.unit,
      maxGrids: 6,
      series: [
        { label: th.s[0], color: th.colors[0] },
        { label: th.s[1], color: th.colors[1] }
      ],
      categories,
      targets: [{ ci, si }],
      prompt: `點按「${th.cats[ci]} · ${th.s[si]}」棒條鎖定刻度，選出正確${sc.unit}數！`,
      answer: ans,
      distractors: [
        { val: gv, trap: "scale" },
        { val: halfTrap, trap: "half" },
        { val: altSeries, trap: "series" }
      ]
    };
  }

  function makeUniqueOptions(answer, distractors, unit) {
    const map = new Map();
    map.set(String(answer), { val: answer, trap: null, label: `${formatVal(answer)} ${unit}` });
    distractors.forEach((d) => {
      const k = String(d.val);
      if (!map.has(k) && d.val > 0) {
        map.set(k, { val: d.val, trap: d.trap, label: `${formatVal(d.val)} ${unit}` });
      }
    });
    let step = 500;
    while (map.size < 4) {
      const candidate = answer + step;
      if (!map.has(String(candidate))) {
        map.set(String(candidate), { val: candidate, trap: "other", label: `${formatVal(candidate)} ${unit}` });
      }
      step += 500;
    }
    return shuffle(Array.from(map.values()).slice(0, 4));
  }

  let activeScannerCleanup = null;

  const scaleScannerGame = {
    gameId: "bc_scale_scanner",
    topicId: "p5_compound_barchart",
    title: "刻度雷達神探",
    badge: "讀圖＋半格",
    icon: "🔍",
    themeColor: "emerald",
    shortDesc: "點按縱／橫複合棒條拉出雷達虛線對齊刻度，破解半格除二同差值陷阱！",
    conceptTag: "刻度換算與半格數值",

    mount(container, ctx) {
      if (activeScannerCleanup) activeScannerCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeScannerCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let options = [];
      let lockedKeys = [];
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${SCANNER_EXPLORE_LEVELS.length} 關` : `已解 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= SCANNER_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 8);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("bc_scale_scanner", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "刻度雷達神探 · 通關！" : "60 秒掃描挑戰完成！",
          subtitle: `你成功讀準咗 ${solvedCount} 題複合棒形圖！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: `最高連擊與半格換算訓練已完成，記得睇圖永遠先睇「1 格代表幾多」！`
        });
      }

      function loadPuzzle() {
        puzzle = ctx.mode === "explore" ? SCANNER_EXPLORE_LEVELS[stageIdx] : generateScannerArcadePuzzle();
        options = makeUniqueOptions(puzzle.answer, puzzle.distractors, puzzle.unit);
        lockedKeys = [];
        answered = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgBcScanFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const targetKeys = puzzle.targets.map((t) => `${t.ci}-${t.si}`);
        const allLocked = targetKeys.every((k) => lockedKeys.includes(k));
        const lockedHint =
          puzzle.taskType === "single"
            ? allLocked
              ? `✅ 已鎖定：${formatGridNum(puzzle.categories[puzzle.targets[0].ci].values[puzzle.targets[0].si])} 格 → 請選出正確數值！`
              : "👆 步驟 1：先喺圖表點擊目標棒條，啟動雷達對齊虛線！"
            : allLocked
            ? `✅ 已鎖定兩條棒（${formatGridNum(puzzle.categories[puzzle.targets[0].ci].values[puzzle.targets[0].si])} 格 與 ${formatGridNum(puzzle.categories[puzzle.targets[1].ci].values[puzzle.targets[1].si])} 格）→ 請算出差值！`
            : `👆 步驟 1：請點擊目標兩條棒條（已鎖定 ${lockedKeys.length} / ${targetKeys.length}）`;

        const chartHtml = renderInteractiveChartSVG(
          puzzle,
          { lockedKeys, clickable: !allLocked },
          ctx.escapeHtml
        );

        const optHtml = options
          .map((opt) => {
            const isCorrectShown = answered && opt.val === puzzle.answer;
            const cls = isCorrectShown
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : allLocked
              ? "border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-400 text-slate-900 btn-3d"
              : "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-60";
            return `
              <button type="button" data-opt-val="${opt.val}" data-opt-trap="${opt.trap || ""}"
                ${!allLocked || answered ? "disabled" : ""}
                class="mg-scan-opt option-btn rounded-2xl border-2 p-3.5 sm:p-4 font-black text-base sm:text-lg transition ${cls}">
                <span translate="no" class="notranslate">${ctx.escapeHtml(opt.label)}</span>
              </button>
            `;
          })
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < SCANNER_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3.5 sm:p-4 space-y-1">
              <div class="text-xs font-black text-emerald-700">🔍 刻度雷達神探 · ${puzzle.taskType === "diff" ? "兩棒差值掃描" : "單棒刻度讀數"}</div>
              <div class="text-sm sm:text-base font-black text-slate-900">${ctx.escapeHtml(puzzle.prompt)}</div>
            </div>

            ${chartHtml}

            <div class="px-3.5 py-2.5 rounded-xl ${allLocked ? "bg-emerald-100 border border-emerald-300 text-emerald-900" : "bg-amber-50 border border-amber-300 text-amber-900"} text-xs sm:text-sm font-black text-center">
              ${ctx.escapeHtml(lockedHint)}
            </div>

            <div class="grid grid-cols-2 gap-3">${optHtml}</div>
            <div id="mgBcScanFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-chart-bar").forEach((el) => {
          el.addEventListener("click", () => {
            if (allLocked || answered) return;
            const key = el.getAttribute("data-bar-key");
            const ci = Number(el.getAttribute("data-ci"));
            const si = Number(el.getAttribute("data-si"));
            if (targetKeys.includes(key)) {
              if (!lockedKeys.includes(key)) {
                lockedKeys.push(key);
                ctx.playTone("pop");
                if (ctx.vfx) ctx.vfx.floatText(`📡 鎖定 ${formatGridNum(puzzle.categories[ci].values[si])} 格`, "emerald");
                render();
              }
            } else {
              ctx.playTone("wrong");
              if (ctx.vfx) ctx.vfx.shakeStage();
              const clickedCat = puzzle.categories[ci].name;
              const clickedSer = puzzle.series[si].label;
              setFeedback("warn", `唔係「${ctx.escapeHtml(clickedCat)} · ${ctx.escapeHtml(clickedSer)}」嗰條喎！睇真題目指定邊組顏色同類別啦！`);
            }
          });
        });

        container.querySelectorAll(".mg-scan-opt").forEach((btn) => {
          btn.onclick = () => {
            if (!allLocked || answered) return;
            const val = Number(btn.getAttribute("data-opt-val"));
            const trap = btn.getAttribute("data-opt-trap");
            if (val === puzzle.answer) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 50, ["#10B981", "#34D399", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `✅ 掃描成功！＋${gained} 分`, "emerald");
              }
              const detail =
                puzzle.taskType === "diff"
                  ? `相差 ${formatGridNum(Math.abs(puzzle.categories[puzzle.targets[0].ci].values[puzzle.targets[0].si] - puzzle.categories[puzzle.targets[1].ci].values[puzzle.targets[1].si]))} 格 × ${puzzle.scalePerGrid} ＝ ${puzzle.answer} ${puzzle.unit}！`
                  : `${formatGridNum(puzzle.categories[puzzle.targets[0].ci].values[puzzle.targets[0].si])} 格 × ${puzzle.scalePerGrid} ＝ ${puzzle.answer} ${puzzle.unit}！`;
              setFeedback("ok", `🎉 完全正確！${ctx.escapeHtml(detail)}`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 620);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = "再檢查下格數乘每格代表嘅數值呀！";
              if (trap === "scale") msg = `唔好淨係寫格數！左邊／下邊寫明「1 格代表 ${puzzle.scalePerGrid} ${puzzle.unit}」，記得乘返！`;
              else if (trap === "half") msg = `半格陷阱！1 格係 ${puzzle.scalePerGrid}，半格係 ${puzzle.scalePerGrid / 2}（唔好當成小數點拼數字呀）！`;
              else if (trap === "zero") msg = `數少咗一個 0 呀！睇真題目係 1 格代表 ${puzzle.scalePerGrid}！`;
              else if (trap === "sum") msg = `題目問「相差」，係用大數減細數，唔係加埋呀！`;
              else if (trap === "series") msg = `嗰個係另一組顏色嘅棒條數值呀，睇真鎖定虛線嗰條！`;
              setFeedback("warn", `⚠️ ${ctx.escapeHtml(msg)}`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < SCANNER_EXPLORE_LEVELS.length - 1) {
              stageIdx++;
              loadPuzzle();
            } else {
              finishGame();
            }
          };
        }
      }

      runtime.startTimer(() => syncHud());
      loadPuzzle();
    },

    unmount() {
      if (activeScannerCleanup) {
        activeScannerCleanup();
        activeScannerCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 2：🎯 湊整製圖工場 (bc_round_factory)
     ========================================================================= */
  const FACTORY_EXPLORE_LEVELS = [
    { label: "小五甲班做家務", rawValue: 3460, scalePerGrid: 1000, unit: "次", maxGrids: 5 },
    { label: "上半年外出旅遊", rawValue: 26490, scalePerGrid: 10000, unit: "人", maxGrids: 5 },
    { label: "某月訪港旅客", rawValue: 47380, scalePerGrid: 10000, unit: "人", maxGrids: 6 },
    { label: "新界東選民人數", rawValue: 684200, scalePerGrid: 100000, unit: "名", maxGrids: 8 },
    { label: "圖書館本月借閱量", rawValue: 52410, scalePerGrid: 10000, unit: "本", maxGrids: 7 }
  ];

  function buildFactoryPuzzle(base) {
    const meta = scalePlaceMeta(base.scalePerGrid);
    const rounded = roundTo(base.rawValue, meta.stepVal);
    const wrongPlace = roundTo(base.rawValue, meta.wrongStepVal);
    const wrongDir = rounded > base.rawValue ? rounded - meta.stepVal : rounded + meta.stepVal;
    const oneMore = Math.round(base.rawValue / (meta.stepVal / 10)) * (meta.stepVal / 10);
    const targetGrids = nearestHalfGrid(rounded, base.scalePerGrid);

    const optMap = new Map();
    const addOpt = (place, val, trap) => {
      const k = `${place}-${val}`;
      if (!optMap.has(k) && val > 0) {
        optMap.set(k, { label: `${place}，${val}`, val, trap, place });
      }
    };
    addOpt(meta.placeName, rounded, null);
    addOpt(meta.wrongPlaceName, wrongPlace, "wrongPlace");
    addOpt(meta.placeName, wrongDir, "wrongDir");
    addOpt(meta.decisionPlace, oneMore !== rounded ? oneMore : base.rawValue, "tooPrecise");
    let bump = meta.stepVal;
    while (optMap.size < 4) {
      addOpt(meta.placeName, rounded + bump, "other");
      bump += meta.stepVal;
    }

    const decisionDigit = Math.floor((base.rawValue % meta.stepVal) / (meta.stepVal / 10));
    const targetDigit = Math.floor((base.rawValue % (meta.stepVal * 10)) / meta.stepVal);

    return Object.assign({}, base, {
      meta,
      rounded,
      targetGrids,
      decisionDigit,
      targetDigit,
      roundOptions: shuffle(Array.from(optMap.values()).slice(0, 4))
    });
  }

  function generateFactoryArcadeBase() {
    const configs = [
      { scalePerGrid: 1000, unit: "本", maxGrids: 6, labels: ["圖書館借書", "繪本外借量", "校內圖書借閱"] },
      { scalePerGrid: 10000, unit: "人", maxGrids: 6, labels: ["嘉年華入場", "訪港旅客", "海洋公園客量"] },
      { scalePerGrid: 100000, unit: "元", maxGrids: 8, labels: ["分店營業額", "慈善籌款額", "學校預算"] }
    ];
    const c = configs[Math.floor(Math.random() * configs.length)];
    const meta = scalePlaceMeta(c.scalePerGrid);
    const label = c.labels[Math.floor(Math.random() * c.labels.length)];

    // 確保湊整後明確靠近某個半格或整格（無尷尬中間值）
    let rawValue = 0;
    for (let tries = 0; tries < 20; tries++) {
      const targetG = (Math.floor(Math.random() * (c.maxGrids * 2 - 3)) + 3) / 2; // 1.5 .. max-0.5
      const offsetSteps = [-2, -1, 0, 1, 2][Math.floor(Math.random() * 5)];
      const centerRound = Math.round(targetG * c.scalePerGrid) + offsetSteps * meta.stepVal;
      const tail = Math.floor(Math.random() * 8 + 1) * (meta.stepVal / 10);
      const sign = Math.random() < 0.5 ? 1 : -1;
      const candidate = centerRound + sign * Math.floor(tail * 0.45);
      if (candidate > c.scalePerGrid && candidate < (c.maxGrids - 0.1) * c.scalePerGrid) {
        const rd = roundTo(candidate, meta.stepVal);
        const frac = (rd % c.scalePerGrid) / c.scalePerGrid;
        if (Math.abs(frac - 0.25) > 0.05 && Math.abs(frac - 0.75) > 0.05) {
          rawValue = candidate;
          break;
        }
      }
    }
    if (!rawValue) rawValue = 3460;
    return {
      label,
      rawValue: rawValue === 3460 && c.scalePerGrid !== 1000 ? 3460 * (c.scalePerGrid / 1000) : rawValue,
      scalePerGrid: c.scalePerGrid,
      unit: c.unit,
      maxGrids: c.maxGrids
    };
  }

  let activeFactoryCleanup = null;

  const roundFactoryGame = {
    gameId: "bc_round_factory",
    topicId: "p5_compound_barchart",
    title: "湊整製圖工場",
    badge: "四捨五入",
    icon: "🎯",
    themeColor: "amber",
    shortDesc: "先用「少一位」口訣做四捨五入湊整，再親手用半格按鈕拉出標準棒條蓋章！",
    conceptTag: "大數據湊整製圖",

    mount(container, ctx) {
      if (activeFactoryCleanup) activeFactoryCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeFactoryCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let step1Done = false;
      let builtGrids = 1;
      let verified = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${FACTORY_EXPLORE_LEVELS.length} 關` : `已製 ${solvedCount} 圖`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= FACTORY_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 10);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("bc_round_factory", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "湊整製圖工場 · 通關！" : "60 秒製圖挑戰完成！",
          subtitle: `你成功完成咗 ${solvedCount} 張標準湊整棒條！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "記住口訣：1 格 1000 湊整至百位；1 格 10000 湊整至千位；1 格 100000 湊整至萬位！"
        });
      }

      function loadPuzzle() {
        const base = ctx.mode === "explore" ? FACTORY_EXPLORE_LEVELS[stageIdx] : generateFactoryArcadeBase();
        puzzle = buildFactoryPuzzle(base);
        step1Done = false;
        builtGrids = 1;
        verified = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgBcFactFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function renderDigitCapsules() {
        const str = String(puzzle.rawValue);
        const len = str.length;
        const targetIdx = len - Math.round(Math.log10(puzzle.meta.stepVal)) - 1;
        const decideIdx = targetIdx + 1;
        return str
          .split("")
          .map((ch, idx) => {
            let cls = "bg-white border-slate-200 text-slate-700";
            let tag = "";
            if (idx === targetIdx) {
              cls = "bg-amber-100 border-amber-500 text-amber-950 shadow-md";
              tag = puzzle.meta.placeName;
            } else if (idx === decideIdx) {
              cls = "bg-rose-50 border-rose-400 text-rose-700";
              tag = "睇佢";
            }
            return `
              <div class="flex flex-col items-center gap-1">
                <div translate="no" class="notranslate w-10 h-11 sm:w-11 sm:h-12 rounded-xl border-2 ${cls} flex items-center justify-center font-black text-lg sm:text-xl">${ch}</div>
                <span class="text-[10px] font-black ${idx === targetIdx ? "text-amber-700" : idx === decideIdx ? "text-rose-600" : "text-transparent"}">${tag || "."}</span>
              </div>
            `;
          })
          .join("");
      }

      function renderBuilderSVG() {
        const viewW = 340;
        const viewH = 200;
        const padL = 66;
        const padR = 24;
        const padT = 20;
        const padB = 34;
        const plotW = viewW - padL - padR;
        const plotH = viewH - padT - padB;
        const maxG = puzzle.maxGrids;
        let inner = "";

        for (let g = 0; g <= maxG; g++) {
          const y = padT + plotH - (g / maxG) * plotH;
          inner += `<line x1="${padL}" y1="${y}" x2="${viewW - padR}" y2="${y}" stroke="${g === 0 ? "#475569" : "#CBD5E1"}" stroke-width="${g === 0 ? 2 : 1}" />`;
          inner += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="800" fill="#334155">${g * puzzle.scalePerGrid}</text>`;
          if (g < maxG) {
            const hy = padT + plotH - ((g + 0.5) / maxG) * plotH;
            inner += `<line x1="${padL}" y1="${hy}" x2="${viewW - padR}" y2="${hy}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="4 4" />`;
          }
        }

        // 可直接點選的刻度熱區（每個 0.5 格）
        for (let hg = 1; hg <= maxG * 2; hg++) {
          const gVal = hg / 2;
          const yTop = padT + plotH - (gVal / maxG) * plotH;
          const bandH = plotH / (maxG * 2);
          inner += `<rect x="${padL}" y="${yTop}" width="${plotW}" height="${bandH}" fill="transparent" class="cursor-pointer mg-slot-tap" data-grid-val="${gVal}" />`;
        }

        const barW = 86;
        const bx = padL + (plotW - barW) / 2;
        const bh = (builtGrids / maxG) * plotH;
        const by = padT + plotH - bh;
        const fill = verified ? "#10B981" : "#F59E0B";
        inner += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#475569" stroke-width="2" />`;
        inner += `<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="6" fill="${fill}" stroke="#0F172A" stroke-width="2" class="mg-bar-grow pointer-events-none" />`;
        inner += `<line x1="${padL}" y1="${by}" x2="${bx + barW}" y2="${by}" stroke="#0F172A" stroke-width="2" stroke-dasharray="4 3" class="pointer-events-none" />`;
        inner += `<text x="${bx + barW / 2}" y="${viewH - 12}" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">${ctx.escapeHtml(puzzle.label)}</text>`;
        return `<svg viewBox="0 0 ${viewW} ${viewH}" class="w-full max-w-sm mx-auto h-auto block" style="user-select:none">${inner}</svg>`;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const step1OptsHtml = puzzle.roundOptions
          .map((opt) => {
            const isPickedOk = step1Done && opt.val === puzzle.rounded && opt.place === puzzle.meta.placeName;
            const cls = isPickedOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : step1Done
              ? "border-slate-200 bg-slate-100 text-slate-400 opacity-60"
              : "border-amber-200 bg-white hover:bg-amber-50 hover:border-amber-400 text-slate-900 btn-3d";
            return `
              <button type="button" data-r-val="${opt.val}" data-r-trap="${opt.trap || ""}"
                ${step1Done ? "disabled" : ""}
                class="mg-round-opt option-btn rounded-2xl border-2 p-3 sm:p-3.5 font-black text-sm sm:text-base transition ${cls}">
                <span translate="no" class="notranslate">${ctx.escapeHtml(opt.label)}</span>
              </button>
            `;
          })
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && verified
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < FACTORY_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        const step2Html = step1Done
          ? `
            <div class="bg-white rounded-2xl p-4 border-2 ${verified ? "border-emerald-400" : "border-amber-300"} space-y-3 relative overflow-hidden">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="text-sm font-black text-slate-900">🧱 步驟 2：把湊整數 <span translate="no" class="notranslate text-amber-700">${puzzle.rounded}</span> 畫成棒條（可點格或按 ±0.5 格）</div>
                ${verified ? `<span class="mg-stamp-slam px-3 py-1 rounded-xl border-2 border-rose-600 text-rose-600 bg-rose-50/95 font-black text-xs">✅ 已蓋章製圖</span>` : ""}
              </div>
              <div class="bg-slate-50 rounded-xl border border-slate-200 p-2">
                ${renderBuilderSVG()}
              </div>
              <div class="flex items-center justify-center gap-3 flex-wrap">
                <button type="button" id="mgBarMinus" ${verified ? "disabled" : ""}
                  class="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-black text-base btn-3d disabled:opacity-50">
                  − 0.5 格
                </button>
                <div class="px-4 py-2.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-center min-w-[160px]">
                  <div class="text-lg font-black text-amber-950" translate="no">${formatGridNum(builtGrids)} 格</div>
                  <div class="text-[11px] font-bold text-amber-700" translate="no">約 ${Math.round(builtGrids * puzzle.scalePerGrid)} ${ctx.escapeHtml(puzzle.unit)}</div>
                </div>
                <button type="button" id="mgBarPlus" ${verified ? "disabled" : ""}
                  class="px-5 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-400 text-amber-950 font-black text-base btn-3d disabled:opacity-50">
                  + 0.5 格
                </button>
              </div>
              <div class="text-center">
                <button type="button" id="mgBarStamp" ${verified ? "disabled" : ""}
                  class="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm sm:text-base btn-3d disabled:opacity-50">
                  ✅ 蓋章製圖
                </button>
              </div>
            </div>
          `
          : `<div class="p-3.5 rounded-2xl bg-slate-100 border border-dashed border-slate-300 text-slate-500 text-xs sm:text-sm font-black text-center">🔒 先完成步驟 1「湊整至${ctx.escapeHtml(puzzle.meta.placeName)}」，即可解鎖拉棒製圖台！</div>`;

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 space-y-3">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <span class="text-xs font-black text-amber-800">🎯 湊整製圖工場 · ${ctx.escapeHtml(puzzle.label)}</span>
                <span translate="no" class="notranslate px-2.5 py-1 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-black">1 格代表 ${puzzle.scalePerGrid} ${ctx.escapeHtml(puzzle.unit)}</span>
              </div>
              <div class="flex items-center justify-center gap-1.5 flex-wrap pt-1">${renderDigitCapsules()}</div>
              <div class="text-center text-xs sm:text-sm font-black text-slate-700">
                步驟 1：製圖前應將 <span translate="no" class="notranslate text-amber-900">${puzzle.rawValue}</span> 湊整至邊個數位？（口訣：少一位！）
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">${step1OptsHtml}</div>
            ${step2Html}
            <div id="mgBcFactFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-round-opt").forEach((btn) => {
          btn.onclick = () => {
            if (step1Done) return;
            const val = Number(btn.getAttribute("data-r-val"));
            const trap = btn.getAttribute("data-r-trap");
            if (val === puzzle.rounded && !trap) {
              step1Done = true;
              ctx.playTone("magic");
              if (ctx.vfx) ctx.vfx.floatText(`✨ 湊整對咗：${puzzle.rounded}！`, "gold");
              render();
              setFeedback("ok", `✅ 好叻！1 格代表 ${puzzle.scalePerGrid}，湊整至「${puzzle.meta.placeName}」得出 ${puzzle.rounded}！現在拉出最接近的半格或整格吧！`);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = "記住口訣：睇目標位右邊第一個數字決定四捨定五入！";
              if (trap === "wrongPlace") msg = `1 格代表 ${puzzle.scalePerGrid} 時，半格係 ${puzzle.scalePerGrid / 2}，要湊整至「少一位」即${puzzle.meta.placeName}，唔係${puzzle.meta.wrongPlaceName}呀！`;
              else if (trap === "wrongDir") msg = `睇清楚${puzzle.meta.decisionPlace}數字係 ${puzzle.decisionDigit}：${puzzle.decisionDigit >= 5 ? "滿 5 要五入進 1" : "未滿 5 要四捨捨去"}！`;
              else if (trap === "tooPrecise") msg = `湊整太細啦！1 格代表 ${puzzle.scalePerGrid} 只需湊整至「${puzzle.meta.placeName}」！`;
              setFeedback("warn", `⚠️ ${ctx.escapeHtml(msg)}`);
            }
          };
        });

        const minusBtn = container.querySelector("#mgBarMinus");
        const plusBtn = container.querySelector("#mgBarPlus");
        const stampBtn = container.querySelector("#mgBarStamp");

        if (minusBtn) {
          minusBtn.onclick = () => {
            if (verified) return;
            builtGrids = Math.max(0.5, builtGrids - 0.5);
            ctx.playTone("pop");
            render();
          };
        }
        if (plusBtn) {
          plusBtn.onclick = () => {
            if (verified) return;
            builtGrids = Math.min(puzzle.maxGrids, builtGrids + 0.5);
            ctx.playTone("pop");
            render();
          };
        }
        container.querySelectorAll(".mg-slot-tap").forEach((slot) => {
          slot.addEventListener("click", () => {
            if (verified) return;
            builtGrids = Number(slot.getAttribute("data-grid-val"));
            ctx.playTone("pop");
            render();
          });
        });
        if (stampBtn) {
          stampBtn.onclick = () => {
            if (verified) return;
            if (builtGrids === puzzle.targetGrids) {
              verified = true;
              solvedCount++;
              combo++;
              const gained = 120 + (combo >= 2 ? combo * 25 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 56, ["#F59E0B", "#10B981", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `✅ 製圖完成！＋${gained} 分`, "gold");
              }
              setFeedback("ok", `🎉 完美製圖！${puzzle.rounded} 最接近 ${formatGridNum(puzzle.targetGrids)} 格（${Math.round(puzzle.targetGrids * puzzle.scalePerGrid)} ${puzzle.unit}）！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 700);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              const diff = Math.abs(builtGrids * puzzle.scalePerGrid - puzzle.rounded);
              const targetDiff = Math.abs(puzzle.targetGrids * puzzle.scalePerGrid - puzzle.rounded);
              setFeedback("warn", `⚠️ ${formatGridNum(builtGrids)} 格代表 ${Math.round(builtGrids * puzzle.scalePerGrid)}，距離 ${puzzle.rounded} 差 ${Math.round(diff)}；再比較下邊條格線距離只差 ${Math.round(targetDiff)}！`);
            }
          };
        }

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < FACTORY_EXPLORE_LEVELS.length - 1) {
              stageIdx++;
              loadPuzzle();
            } else {
              finishGame();
            }
          };
        }
      }

      runtime.startTimer(() => syncHud());
      loadPuzzle();
    },

    unmount() {
      if (activeFactoryCleanup) {
        activeFactoryCleanup();
        activeFactoryCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 3：🕵️ 棒形圖捉錯神探 (bc_chart_detective)
     ========================================================================= */
  const DETECTIVE_EXPLORE_LEVELS = [
    {
      taskType: "bug",
      title: "圖書館借閱量統計（1 格代表 1000 本）",
      orientation: "vertical",
      scalePerGrid: 1000,
      unit: "本",
      maxGrids: 5,
      series: [{ label: "本月借閱量", color: "#3B82F6" }],
      categories: [
        { name: "故事書", values: [3.5] },
        { name: "漫畫書", values: [2] },
        { name: "百科書", values: [4] }
      ],
      tableRows: [
        { cat: "故事書", raw: 3480, expected: 3.5 },
        { cat: "漫畫書", raw: 2480, expected: 2.5 },
        { cat: "百科書", raw: 4020, expected: 4 }
      ],
      bugKey: "1-0",
      prompt: "捉錯行動！對照下方數據表，圖中有一條棒畫錯咗！請直接點擊畫錯嗰條棒！",
      fixPrompt: "好眼力！你成功捉出「漫畫書」！請問原本 2480 本錯在邊度？",
      fixOptions: [
        { text: "錯誤湊整至千位（2000），應湊整至百位（2500）畫 2.5 格", correct: true },
        { text: "應該畫 3 格才對", correct: false },
        { text: "應該湊整至十位畫 2.4 格", correct: false }
      ]
    },
    {
      taskType: "profit",
      title: "涼茶分店上月收入與支出",
      orientation: "vertical",
      scalePerGrid: 100000,
      unit: "元",
      maxGrids: 6,
      series: [
        { label: "收入", color: "#3B82F6" },
        { label: "支出", color: "#EF4444" }
      ],
      categories: [
        { name: "旺角店", values: [4, 2.5] },
        { name: "銅鑼灣店", values: [5, 4] },
        { name: "沙田店", values: [4.5, 2] }
      ],
      winnerIdx: 2,
      prompt: "利潤陷阱！邊間分店上月「真正賺得最多」（收入 − 支出）？唔好只睇最高嗰條收入棒呀！"
    },
    {
      taskType: "avg",
      title: "三間分店本月營業額",
      orientation: "vertical",
      scalePerGrid: 10000,
      unit: "元",
      maxGrids: 6,
      series: [{ label: "營業額", color: "#14B8A6" }],
      categories: [
        { name: "甲店", values: [3] },
        { name: "乙店", values: [4.5] },
        { name: "丙店", values: [4.5] }
      ],
      avgGrids: 4,
      answer: 40000,
      distractors: [
        { val: 4, trap: "scale" },
        { val: 120000, trap: "total" },
        { val: 45000, trap: "median" }
      ],
      prompt: "平均數配平！計算甲、乙、丙三間分店「平均每間」本月營業額是多少元？"
    },
    {
      taskType: "bug",
      title: "屋苑環保回收量（1 格代表 10000 公斤）",
      orientation: "vertical",
      scalePerGrid: 10000,
      unit: "公斤",
      maxGrids: 6,
      series: [{ label: "上月回收量", color: "#10B981" }],
      categories: [
        { name: "廢紙", values: [4.5] },
        { name: "膠樽", values: [3.5] },
        { name: "玻璃", values: [3] }
      ],
      tableRows: [
        { cat: "廢紙", raw: 46200, expected: 4.5 },
        { cat: "膠樽", raw: 36100, expected: 3.5 },
        { cat: "玻璃", raw: 25400, expected: 2.5 }
      ],
      bugKey: "2-0",
      prompt: "再捉一條！對照數據表，找出畫錯咗嘅回收類別棒條：",
      fixPrompt: "捕捉成功！「玻璃」實際 25400 公斤，錯在哪裡？",
      fixOptions: [
        { text: "錯誤湊整至萬位（30000）畫 3 格，應湊整至千位（25000）畫 2.5 格", correct: true },
        { text: "應該畫 2 格", correct: false },
        { text: "數據表寫錯，應該係 30400 公斤", correct: false }
      ]
    },
    {
      taskType: "profit",
      title: "書展攤位收入與成本對決",
      orientation: "vertical",
      scalePerGrid: 10000,
      unit: "元",
      maxGrids: 6,
      series: [
        { label: "收入", color: "#3B82F6" },
        { label: "支出", color: "#EF4444" }
      ],
      categories: [
        { name: "A 攤位", values: [5.5, 4] },
        { name: "B 攤位", values: [4.5, 2] },
        { name: "C 攤位", values: [5, 3.5] }
      ],
      winnerIdx: 1,
      prompt: "最後一案！邊個攤位淨利潤（收入 − 支出）先係全場冠軍？"
    }
  ];

  function generateDetectiveArcadePuzzle() {
    const r = Math.random();
    if (r < 0.34) {
      // Profit
      const presets = [
        [
          { name: "甲店", values: [5.5, 4] },
          { name: "乙店", values: [4.5, 2] },
          { name: "丙店", values: [5, 3] }
        ],
        [
          { name: "東區", values: [4, 1.5] },
          { name: "南區", values: [5, 3.5] },
          { name: "西區", values: [4.5, 2.5] }
        ]
      ];
      const cats = presets[Math.floor(Math.random() * presets.length)];
      let bestIdx = 0;
      let bestDiff = -1;
      cats.forEach((c, i) => {
        const d = c.values[0] - c.values[1];
        if (d > bestDiff) {
          bestDiff = d;
          bestIdx = i;
        }
      });
      return {
        taskType: "profit",
        title: "分店收支淨利潤對決",
        orientation: "vertical",
        scalePerGrid: 10000,
        unit: "元",
        maxGrids: 6,
        series: [
          { label: "收入", color: "#3B82F6" },
          { label: "支出", color: "#EF4444" }
        ],
        categories: cats,
        winnerIdx: bestIdx,
        prompt: "邊間分店淨賺最多（收入 − 支出）？"
      };
    }
    if (r < 0.67) {
      // Avg
      const sets = [
        { vals: [3, 4.5, 4.5], avg: 4, scale: 10000 },
        { vals: [2, 3, 4], avg: 3, scale: 1000 },
        { vals: [3.5, 4, 4.5], avg: 4, scale: 100000 },
        { vals: [1.5, 2.5, 3.5], avg: 2.5, scale: 10000 }
      ];
      const s = sets[Math.floor(Math.random() * sets.length)];
      const total = Math.round(s.vals.reduce((a, b) => a + b, 0) * s.scale);
      const ans = Math.round(s.avg * s.scale);
      return {
        taskType: "avg",
        title: "三組數據平均數挑戰",
        orientation: "vertical",
        scalePerGrid: s.scale,
        unit: "元",
        maxGrids: 6,
        series: [{ label: "營業額", color: "#14B8A6" }],
        categories: [
          { name: "甲組", values: [s.vals[0]] },
          { name: "乙組", values: [s.vals[1]] },
          { name: "丙組", values: [s.vals[2]] }
        ],
        avgGrids: s.avg,
        answer: ans,
        distractors: [
          { val: s.avg, trap: "scale" },
          { val: total, trap: "total" },
          { val: Math.round((s.avg + 0.5) * s.scale), trap: "median" }
        ],
        prompt: "計算三組「平均每組」是多少元？"
      };
    }
    // Bug
    const bugIdx = Math.floor(Math.random() * 3);
    const scale = Math.random() < 0.5 ? 1000 : 10000;
    const names = ["自然", "語文", "數學"];
    const baseGrids = [2.5, 3.5, 4];
    const rows = names.map((cat, i) => {
      const exp = baseGrids[i];
      const raw = Math.round(exp * scale) - Math.round(scale * 0.02);
      return { cat, raw, expected: exp };
    });
    const wrongVal = rows[bugIdx].expected === 4 ? 3.5 : rows[bugIdx].expected - 0.5;
    const cats = names.map((name, i) => ({ name, values: [i === bugIdx ? wrongVal : rows[i].expected] }));
    const meta = scalePlaceMeta(scale);
    return {
      taskType: "bug",
      title: `學科活動人數（1 格代表 ${scale} 人）`,
      orientation: "vertical",
      scalePerGrid: scale,
      unit: "人",
      maxGrids: 5,
      series: [{ label: "參加人數", color: "#6366F1" }],
      categories: cats,
      tableRows: rows,
      bugKey: `${bugIdx}-0`,
      prompt: "對照數據表，點擊畫錯咗嘅一條棒條！",
      fixPrompt: `捉出「${names[bugIdx]}」！正確應該點畫？`,
      fixOptions: [
        { text: `應湊整至${meta.placeName}，畫 ${formatGridNum(rows[bugIdx].expected)} 格`, correct: true },
        { text: `應該畫 ${formatGridNum(wrongVal + 1)} 格`, correct: false },
        { text: `不用修改，${formatGridNum(wrongVal)} 格正確`, correct: false }
      ]
    };
  }

  let activeDetectiveCleanup = null;

  const chartDetectiveGame = {
    gameId: "bc_chart_detective",
    topicId: "p5_compound_barchart",
    title: "棒形圖捉錯神探",
    badge: "綜合比較",
    icon: "🕵️",
    themeColor: "indigo",
    shortDesc: "化身數據神探捉出畫錯棒條、破除收入高假象計淨利潤，再秒殺平均數配平！",
    conceptTag: "收支、平均與糾錯",

    mount(container, ctx) {
      if (activeDetectiveCleanup) activeDetectiveCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeDetectiveCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let bugFound = false;
      let answered = false;
      let shuffledFix = [];
      let avgOptions = [];

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${DETECTIVE_EXPLORE_LEVELS.length} 關` : `已破 ${solvedCount} 案`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= DETECTIVE_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 35 : Math.min(55, solvedCount * 10);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("bc_chart_detective", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "棒形圖捉錯神探 · 通關！" : "60 秒破案挑戰完成！",
          subtitle: `你成功破解咗 ${solvedCount} 宗圖表難題！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "收入高唔代表賺得多，計平均數亦記得乘返每格代表嘅數值！"
        });
      }

      function loadPuzzle() {
        puzzle = ctx.mode === "explore" ? DETECTIVE_EXPLORE_LEVELS[stageIdx] : generateDetectiveArcadePuzzle();
        bugFound = false;
        answered = false;
        shuffledFix = puzzle.taskType === "bug" ? shuffle(puzzle.fixOptions) : [];
        avgOptions = puzzle.taskType === "avg" ? makeUniqueOptions(puzzle.answer, puzzle.distractors, puzzle.unit) : [];
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgBcDetFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function markSolved(msg) {
        answered = true;
        solvedCount++;
        combo++;
        const gained = 120 + (combo >= 2 ? combo * 25 : 0);
        score += gained;
        ctx.playTone(combo >= 2 ? "crit" : "win");
        syncHud();
        render();
        if (ctx.vfx) {
          ctx.vfx.burst(50, 50, ["#6366F1", "#10B981", "#FACC15"], combo >= 2 ? 14 : 10);
          ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🕵️ 破案成功！＋${gained} 分`, "indigo");
        }
        setFeedback("ok", msg);
        if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 750);
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const chartHtml = renderInteractiveChartSVG(
          puzzle,
          {
            clickable: puzzle.taskType === "bug" && !bugFound,
            bugKey: puzzle.taskType === "bug" && bugFound ? puzzle.bugKey : null,
            avgGrids: puzzle.taskType === "avg" && answered ? puzzle.avgGrids : null
          },
          ctx.escapeHtml
        );

        let bodyHtml = "";
        if (puzzle.taskType === "bug") {
          const rowsHtml = puzzle.tableRows
            .map(
              (r) => `
              <div class="bg-white rounded-xl border border-indigo-200 px-3 py-2 text-center">
                <div class="text-xs font-black text-slate-600">${ctx.escapeHtml(r.cat)}</div>
                <div translate="no" class="notranslate text-sm sm:text-base font-black text-indigo-900">${r.raw} ${ctx.escapeHtml(puzzle.unit)}</div>
              </div>`
            )
            .join("");
          const fixHtml = bugFound
            ? `
              <div class="bg-indigo-50 rounded-2xl p-3.5 border-2 border-indigo-200 space-y-2.5">
                <div class="text-xs sm:text-sm font-black text-indigo-950">🔎 ${ctx.escapeHtml(puzzle.fixPrompt)}</div>
                <div class="grid grid-cols-1 gap-2.5">
                  ${shuffledFix
                    .map(
                      (o, i) => `
                    <button type="button" data-fix-idx="${i}" ${answered ? "disabled" : ""}
                      class="mg-fix-btn option-btn rounded-2xl border-2 p-3 text-left font-black text-xs sm:text-sm transition ${
                        answered && o.correct
                          ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                          : "border-indigo-200 bg-white hover:bg-indigo-100 text-slate-900 btn-3d"
                      }">
                      ${ctx.escapeHtml(o.text)}
                    </button>`
                    )
                    .join("")}
                </div>
              </div>`
            : `<div class="px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-black text-center">👆 請直接點擊上面圖表中畫錯嗰條棒！</div>`;
          bodyHtml = `<div class="grid grid-cols-3 gap-2">${rowsHtml}</div>${fixHtml}`;
        } else if (puzzle.taskType === "profit") {
          bodyHtml = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              ${puzzle.categories
                .map((c, idx) => {
                  const profitGrids = c.values[0] - c.values[1];
                  const profitVal = Math.round(profitGrids * puzzle.scalePerGrid);
                  const isWin = answered && idx === puzzle.winnerIdx;
                  return `
                    <button type="button" data-shop-idx="${idx}" ${answered ? "disabled" : ""}
                      class="mg-shop-btn option-btn rounded-2xl border-2 p-3.5 text-center transition ${
                        isWin
                          ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                          : "border-indigo-200 bg-white hover:bg-indigo-50 text-slate-900 btn-3d"
                      }">
                      <div class="text-base font-black">${isWin ? "🏆 " : "🏪 "}${ctx.escapeHtml(c.name)}</div>
                      <div class="text-xs font-bold mt-1 ${answered ? "mg-card-flip text-emerald-800" : "text-slate-400"}" translate="no">
                        ${answered ? `淨賺 ${formatGridNum(profitGrids)} 格 ＝ ${profitVal} ${ctx.escapeHtml(puzzle.unit)}` : "點擊選擇冠軍"}
                      </div>
                    </button>`;
                })
                .join("")}
            </div>
          `;
        } else {
          bodyHtml = `
            <div class="grid grid-cols-2 gap-3">
              ${avgOptions
                .map(
                  (opt) => `
                <button type="button" data-avg-val="${opt.val}" data-avg-trap="${opt.trap || ""}" ${answered ? "disabled" : ""}
                  class="mg-avg-opt option-btn rounded-2xl border-2 p-3.5 font-black text-base sm:text-lg transition ${
                    answered && opt.val === puzzle.answer
                      ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                      : "border-indigo-200 bg-white hover:bg-indigo-50 text-slate-900 btn-3d"
                  }">
                  <span translate="no" class="notranslate">${ctx.escapeHtml(opt.label)}</span>
                </button>`
                )
                .join("")}
            </div>
          `;
        }

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < DETECTIVE_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        const tagLabel = puzzle.taskType === "bug" ? "捉錯棒條" : puzzle.taskType === "profit" ? "淨利潤比較" : "平均數配平";
        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3.5 sm:p-4 space-y-1">
              <div class="text-xs font-black text-indigo-700">🕵️ 棒形圖捉錯神探 · ${tagLabel}</div>
              <div class="text-sm sm:text-base font-black text-slate-900">${ctx.escapeHtml(puzzle.prompt)}</div>
            </div>
            ${chartHtml}
            ${bodyHtml}
            <div id="mgBcDetFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        if (puzzle.taskType === "bug" && !bugFound) {
          container.querySelectorAll(".mg-chart-bar").forEach((el) => {
            el.addEventListener("click", () => {
              const key = el.getAttribute("data-bar-key");
              if (key === puzzle.bugKey) {
                bugFound = true;
                ctx.playTone("magic");
                if (ctx.vfx) ctx.vfx.floatText("🎯 捉到畫錯嗰條啦！", "indigo");
                render();
              } else {
                ctx.playTone("wrong");
                if (ctx.vfx) ctx.vfx.shakeStage();
                const ci = Number(el.getAttribute("data-ci"));
                setFeedback("warn", `「${ctx.escapeHtml(puzzle.categories[ci].name)}」嗰條其實畫啱咗！對照返數據表再搵下另一條啦！`);
              }
            });
          });
        }

        container.querySelectorAll(".mg-fix-btn").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const o = shuffledFix[Number(btn.getAttribute("data-fix-idx"))];
            if (o.correct) {
              markSolved(`🎉 破案成功！1 格代表 ${puzzle.scalePerGrid} 時一定要湊整至「少一位」再畫半格！`);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              setFeedback("warn", `⚠️ 唔係呢個原因呀！再睇清楚原本數據同「1 格代表 ${puzzle.scalePerGrid}」嘅關係！`);
            }
          };
        });

        container.querySelectorAll(".mg-shop-btn").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const idx = Number(btn.getAttribute("data-shop-idx"));
            if (idx === puzzle.winnerIdx) {
              const c = puzzle.categories[idx];
              const pGrids = c.values[0] - c.values[1];
              markSolved(`🎉 好眼力！「${ctx.escapeHtml(c.name)}」淨賺 ${formatGridNum(pGrids)} 格（${Math.round(pGrids * puzzle.scalePerGrid)} ${puzzle.unit}），係真正冠軍！`);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              const c = puzzle.categories[idx];
              btn.disabled = true;
              btn.classList.add("opacity-40");
              setFeedback("warn", `⚠️ 「${ctx.escapeHtml(c.name)}」淨賺得 ${formatGridNum(c.values[0] - c.values[1])} 格（收入 − 支出）咋，再睇下邊間差距最大！`);
            }
          };
        });

        container.querySelectorAll(".mg-avg-opt").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const val = Number(btn.getAttribute("data-avg-val"));
            const trap = btn.getAttribute("data-avg-trap");
            if (val === puzzle.answer) {
              const sumG = puzzle.categories.reduce((acc, c) => acc + c.values[0], 0);
              markSolved(`🎉 答啱啦！總共 ${formatGridNum(sumG)} 格 ÷ 3 ＝ 平均 ${formatGridNum(puzzle.avgGrids)} 格（${puzzle.answer} ${puzzle.unit}）！`);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = "先把 3 條棒格數加埋除以 3，再乘返每格數值！";
              if (trap === "scale") msg = `平均格數啱咗，但唔好漏咗乘每格 ${puzzle.scalePerGrid} ${puzzle.unit} 呀！`;
              else if (trap === "total") msg = `嗰個係三組「總數」，題目問「平均每組」，記得除以 3！`;
              setFeedback("warn", `⚠️ ${ctx.escapeHtml(msg)}`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < DETECTIVE_EXPLORE_LEVELS.length - 1) {
              stageIdx++;
              loadPuzzle();
            } else {
              finishGame();
            }
          };
        }
      }

      runtime.startTimer(() => syncHud());
      loadPuzzle();
    },

    unmount() {
      if (activeDetectiveCleanup) {
        activeDetectiveCleanup();
        activeDetectiveCleanup = null;
      }
    }
  };

  window.P5MiniGames.registerTopicGames("p5_compound_barchart", [
    scaleScannerGame,
    roundFactoryGame,
    chartDetectiveGame
  ]);
})();
