/* =========================================================================
   P5-Math-Quest 小遊戲卡帶：多位數 (p5_multi_digit · 5N1)
   1. md_grade_slicer   — 📡 億萬分級切片器（4 位分級線與大數讀寫防漏零）
   2. md_rounding_radar — 🎯 四捨五入雷達鏡（判斷位鎖定與連續進位）
   3. md_card_architect — 🧩 數字卡排數大師（奇偶最值排數＋分格估計）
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

  function formatGrouped(numStr) {
    const s = String(numStr).replace(/\s+/g, "");
    const parts = [];
    for (let i = s.length; i > 0; i -= 4) {
      parts.unshift(s.slice(Math.max(0, i - 4), i));
    }
    return parts.join(" ");
  }

  function numberToHKChinese(numStr) {
    const s = String(numStr).replace(/\s+/g, "");
    const digits = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    const units = ["", "十", "百", "千"];
    function read4(seg) {
      let n = seg.padStart(4, "0");
      let out = "";
      let zeroFlag = false;
      for (let i = 0; i < 4; i++) {
        const d = Number(n[i]);
        if (d === 0) {
          zeroFlag = out.length > 0;
        } else {
          if (zeroFlag) {
            out += "零";
            zeroFlag = false;
          }
          out += digits[d] + units[3 - i];
        }
      }
      return out;
    }
    const len = s.length;
    const yi = len > 8 ? s.slice(0, len - 8) : "";
    const wan = len > 4 ? s.slice(Math.max(0, len - 8), len - 4) : "";
    const ge = s.slice(Math.max(0, len - 4));
    let res = "";
    if (yi && Number(yi) > 0) res += read4(yi) + "億";
    if (wan && Number(wan) > 0) {
      if (res && wan.startsWith("0")) res += "零";
      res += read4(wan) + "萬";
    }
    if (Number(ge) > 0) {
      if (res && ge.startsWith("0")) res += "零";
      res += read4(ge);
    }
    return res || "零";
  }

  function gradeBoundaries(numStr) {
    const len = numStr.length;
    const out = [];
    for (let g = len - 4; g > 0; g -= 4) {
      out.push(g);
    }
    return out.sort((a, b) => a - b);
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

  /* =========================================================================
     小遊戲 1：📡 億萬分級切片器 (md_grade_slicer)
     ========================================================================= */
  const SLICER_EXPLORE_LEVELS = [
    {
      raw: "48625910",
      mode: "read",
      prompt: "從右邊數起每 4 位切開分級線，再選出正確中文讀法：",
      answer: "四千八百六十二萬五千九百一十",
      distractors: [
        { text: "四億八千六百二十五萬九百一十", trap: "grade" },
        { text: "四千八百六十二萬五千九百一", trap: "zero" },
        { text: "四百八十六萬二千五百九十一", trap: "grade" }
      ]
    },
    {
      raw: "70040090",
      mode: "read",
      prompt: "小心中間多個零！先畫分級線再選出正確中文讀法：",
      answer: "七千零四萬零九十",
      distractors: [
        { text: "七千四萬九十", trap: "zero" },
        { text: "七千萬四萬零九十", trap: "zero" },
        { text: "七千零四十萬零九百", trap: "place" }
      ]
    },
    {
      raw: "305804200",
      mode: "read",
      prompt: "九位數登場！切開億｜萬｜個三級後讀出來：",
      answer: "三億零五百八十萬四千二百",
      distractors: [
        { text: "三億五百八十萬四千二百", trap: "zero" },
        { text: "三千零五十八萬零四千二百", trap: "grade" },
        { text: "三億零五百八萬四千二百", trap: "place" }
      ]
    },
    {
      raw: "60090500",
      mode: "read",
      prompt: "睇實萬級同個級開頭嘅零！選出正確讀法：",
      answer: "六千零九萬零五百",
      distractors: [
        { text: "六千九萬五百", trap: "zero" },
        { text: "六億零九萬零五百", trap: "grade" },
        { text: "六千零九十萬零五百", trap: "place" }
      ]
    },
    {
      raw: "208003040",
      mode: "read",
      prompt: "終極挑戰！先切出「億｜萬｜個」分級線，再揀出正確讀法：",
      answer: "二億零八百萬三千零四十",
      distractors: [
        { text: "二億八百萬三千四十", trap: "zero" },
        { text: "二億零八十萬三千零四十", trap: "place" },
        { text: "二千零八十萬三千零四十", trap: "grade" }
      ]
    }
  ];

  function generateSlicerArcadePuzzle() {
    const use9 = Math.random() < 0.45;
    const digits = use9 ? 9 : Math.random() < 0.5 ? 8 : 7;
    const arr = [];
    arr.push(String(Math.floor(Math.random() * 8) + 1));
    for (let i = 1; i < digits; i++) {
      arr.push(Math.random() < 0.36 ? "0" : String(Math.floor(Math.random() * 9) + 1));
    }
    const raw = arr.join("");
    const ans = numberToHKChinese(raw);
    const noZero = ans.replace(/零/g, "");
    const shiftAlt = numberToHKChinese(raw.slice(0, -1));
    const lastAlt = raw.endsWith("0") ? raw.slice(0, -1) + "5" : raw.slice(0, -1) + "0";
    const alt3 = numberToHKChinese(lastAlt);
    const map = new Map();
    map.set(ans, { text: ans, trap: null });
    if (noZero !== ans) map.set(noZero, { text: noZero, trap: "zero" });
    if (shiftAlt !== ans) map.set(shiftAlt, { text: shiftAlt, trap: "grade" });
    if (alt3 !== ans) map.set(alt3, { text: alt3, trap: "place" });
    let bump = 1;
    while (map.size < 4) {
      const f = numberToHKChinese(String(Number(raw) + bump * 100));
      if (!map.has(f)) map.set(f, { text: f, trap: "place" });
      bump++;
    }
    return {
      raw,
      mode: "read",
      prompt: "先切分級線（億｜萬｜個），再選出正確中文讀法：",
      answer: ans,
      distractors: Array.from(map.values()).filter((x) => x.text !== ans).slice(0, 3)
    };
  }

  let activeSlicerCleanup = null;

  const gradeSlicerGame = {
    gameId: "md_grade_slicer",
    topicId: "p5_multi_digit",
    title: "億萬分級切片器",
    badge: "讀寫大數",
    icon: "📡",
    themeColor: "emerald",
    shortDesc: "從右邊數起每 4 位點按切出「億｜萬｜個」分級線，徹底防範吞零漏零！",
    conceptTag: "億萬個分級與防漏零",

    mount(container, ctx) {
      if (activeSlicerCleanup) activeSlicerCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeSlicerCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let options = [];
      let cuts = [];
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${SLICER_EXPLORE_LEVELS.length} 關` : `已解 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= SLICER_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 8);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("md_grade_slicer", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "億萬分級切片器 · 通關！" : "60 秒分級挑戰完成！",
          subtitle: `你成功讀準咗 ${solvedCount} 個億級／萬級多位數！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：從右邊數起每 4 個數位畫一條分級線（億｜萬｜個），中間連續多個零只讀一個零！"
        });
      }

      function loadPuzzle() {
        puzzle = ctx.mode === "explore" ? SLICER_EXPLORE_LEVELS[stageIdx] : generateSlicerArcadePuzzle();
        options = shuffle([{ text: puzzle.answer, trap: null }].concat(puzzle.distractors.slice(0, 3)));
        cuts = [];
        answered = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgMdSliceFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const need = gradeBoundaries(puzzle.raw);
        const allCut = need.every((pos) => cuts.includes(pos));

        let stripHtml = "";
        for (let i = 0; i < puzzle.raw.length; i++) {
          const gradeName = puzzle.raw.length - i > 8 ? "億" : puzzle.raw.length - i > 4 ? "萬" : "個";
          const bg =
            !allCut
              ? "bg-white border-slate-300 text-slate-900"
              : gradeName === "億"
              ? "bg-purple-100 border-purple-400 text-purple-950"
              : gradeName === "萬"
              ? "bg-amber-100 border-amber-400 text-amber-950"
              : "bg-emerald-100 border-emerald-400 text-emerald-950";
          stripHtml += `<div translate="no" class="notranslate w-9 h-12 sm:w-11 sm:h-14 rounded-xl border-2 ${bg} flex items-center justify-center font-black text-xl sm:text-2xl shadow-xs">${puzzle.raw[i]}</div>`;
          if (i < puzzle.raw.length - 1) {
            const gapPos = i + 1;
            const isCut = cuts.includes(gapPos);
            stripHtml += `
              <button type="button" data-gap="${gapPos}" ${allCut ? "disabled" : ""}
                aria-label="在第 ${gapPos} 位切分級線"
                class="mg-gap-btn flex items-center justify-center transition ${isCut ? "mg-grade-line" : "hover:bg-emerald-100 rounded-lg"}"
                style="min-width:28px;height:56px;padding:0 2px;">
                <span class="inline-block" style="width:${isCut ? "4px" : "2px"};height:${isCut ? "52px" : "30px"};border-radius:99px;background:${isCut ? "#10B981" : "#CBD5E1"};"></span>
              </button>`;
          }
        }

        const optHtml = options
          .map((o) => {
            const isOk = answered && o.text === puzzle.answer;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : allCut
              ? "border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-400 text-slate-900 btn-3d"
              : "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-60";
            return `
              <button type="button" data-opt-text="${ctx.escapeHtml(o.text)}" data-opt-trap="${o.trap || ""}"
                ${!allCut || answered ? "disabled" : ""}
                class="mg-slice-opt option-btn rounded-2xl border-2 p-3.5 sm:p-4 font-black text-sm sm:text-base transition ${cls}">
                ${ctx.escapeHtml(o.text)}
              </button>`;
          })
          .join("");

        const gradeSummary = allCut
          ? (() => {
              const s = puzzle.raw;
              const len = s.length;
              const parts = [];
              if (len > 8) parts.push(`<span class="px-2.5 py-1 rounded-xl bg-purple-100 border border-purple-300 text-purple-900 text-xs font-black">億級：${s.slice(0, len - 8)}</span>`);
              parts.push(`<span class="px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black">萬級：${s.slice(Math.max(0, len - 8), len - 4)}</span>`);
              parts.push(`<span class="px-2.5 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black">個級：${s.slice(len - 4)}</span>`);
              return `<div class="flex items-center justify-center gap-2 flex-wrap">${parts.join("")}</div>`;
            })()
          : `<div class="text-xs font-black text-amber-800 text-center">👆 步驟 1：點擊數字之間的空隙畫出分級線（已切 ${cuts.length} / ${need.length} 條）</div>`;

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < SLICER_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 space-y-1">
              <div class="text-xs font-black text-emerald-700">📡 億萬分級切片器 · ${puzzle.raw.length} 位數挑戰</div>
              <div class="text-sm sm:text-base font-black text-slate-900">${ctx.escapeHtml(puzzle.prompt)}</div>
            </div>

            <div class="bg-slate-50 rounded-2xl border-2 border-slate-200 p-3 sm:p-5 space-y-3">
              <div class="flex items-center justify-center flex-wrap gap-0.5">${stripHtml}</div>
              ${gradeSummary}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${optHtml}</div>
            <div id="mgMdSliceFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-gap-btn").forEach((btn) => {
          btn.onclick = () => {
            if (allCut || answered) return;
            const pos = Number(btn.getAttribute("data-gap"));
            if (need.includes(pos)) {
              if (!cuts.includes(pos)) {
                cuts.push(pos);
                ctx.playTone("slash");
                if (ctx.vfx) ctx.vfx.floatText("✂️ 分級線切啱啦！", "emerald");
                render();
              }
            } else {
              ctx.playTone("wrong");
              if (ctx.vfx) ctx.vfx.shakeStage();
              const fromRight = puzzle.raw.length - pos;
              setFeedback("warn", `⚠️ 呢度距離右邊係 ${fromRight} 位！記住口訣：「從右邊數起每 4 個數位」畫一條分級線！`);
            }
          };
        });

        container.querySelectorAll(".mg-slice-opt").forEach((btn) => {
          btn.onclick = () => {
            if (!allCut || answered) return;
            const text = btn.getAttribute("data-opt-text");
            const trap = btn.getAttribute("data-opt-trap");
            if (text === puzzle.answer) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 48, ["#10B981", "#A78BFA", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `✅ 讀數滿分！＋${gained} 分`, "emerald");
              }
              setFeedback("ok", `🎉 完全正確！<span translate="no" class="notranslate">${formatGrouped(puzzle.raw)}</span> 讀作「${ctx.escapeHtml(puzzle.answer)}」！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 650);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = "再逐級讀一次：億級、萬級、個級！";
              if (trap === "zero") msg = "吞零陷阱！每一級開頭或中間有 0（而且後面有非零數字）一定要補讀一個「零」！";
              else if (trap === "grade") msg = "睇清楚你切開嘅分級線！分級錯咗成個讀法就會差十倍或十倍以上！";
              setFeedback("warn", `⚠️ ${msg}`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < SLICER_EXPLORE_LEVELS.length - 1) {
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
      if (activeSlicerCleanup) {
        activeSlicerCleanup();
        activeSlicerCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 2：🎯 四捨五入雷達鏡 (md_rounding_radar)
     ========================================================================= */
  const ROUNDING_EXPLORE_LEVELS = [
    { raw: 4365290, placePow: 4, placeName: "萬位" },
    { raw: 29964100, placePow: 5, placeName: "十萬位" },
    { raw: 849500000, placePow: 8, placeName: "億位" },
    { raw: 6748300, placePow: 5, placeName: "十萬位" },
    { raw: 19952000, placePow: 6, placeName: "百萬位" }
  ];

  function buildRoundingPuzzle(base) {
    const step = Math.pow(10, base.placePow);
    const decidePow = base.placePow - 1;
    const rawStr = String(base.raw);
    const targetIdx = rawStr.length - base.placePow - 1;
    const decideIdx = targetIdx + 1;
    const decideDigit = Number(rawStr[decideIdx]);
    const isRoundUp = decideDigit >= 5;
    const rounded = Math.round(base.raw / step) * step;
    const wrongDir = isRoundUp ? Math.floor(base.raw / step) * step : (Math.floor(base.raw / step) + 1) * step;
    const noTrailZero = Math.floor(rounded / step);
    const wrongPlaceStep = step * 10;
    const wrongPlace = Math.round(base.raw / wrongPlaceStep) * wrongPlaceStep;

    const map = new Map();
    map.set(String(rounded), { val: rounded, label: formatGrouped(rounded), trap: null });
    if (wrongDir !== rounded && wrongDir > 0) map.set(String(wrongDir), { val: wrongDir, label: formatGrouped(wrongDir), trap: "dir" });
    if (noTrailZero !== rounded && noTrailZero > 0) map.set(String(noTrailZero), { val: noTrailZero, label: formatGrouped(noTrailZero), trap: "zero" });
    if (wrongPlace !== rounded && wrongPlace > 0) map.set(String(wrongPlace), { val: wrongPlace, label: formatGrouped(wrongPlace), trap: "place" });
    let bump = 1;
    while (map.size < 4) {
      const c = rounded + bump * step;
      if (!map.has(String(c))) map.set(String(c), { val: c, label: formatGrouped(c), trap: "other" });
      bump++;
    }
    return Object.assign({}, base, {
      rawStr,
      targetIdx,
      decideIdx,
      decideDigit,
      isRoundUp,
      rounded,
      decidePow,
      options: shuffle(Array.from(map.values()).slice(0, 4))
    });
  }

  function generateRoundingArcadeBase() {
    const places = [
      { placePow: 4, placeName: "萬位", min: 120000, max: 9800000 },
      { placePow: 5, placeName: "十萬位", min: 1500000, max: 49900000 },
      { placePow: 6, placeName: "百萬位", min: 12000000, max: 98000000 },
      { placePow: 8, placeName: "億位", min: 150000000, max: 890000000 }
    ];
    const p = places[Math.floor(Math.random() * places.length)];
    const raw = Math.floor(Math.random() * (p.max - p.min) + p.min);
    return { raw, placePow: p.placePow, placeName: p.placeName };
  }

  let activeRoundingCleanup = null;

  const roundingRadarGame = {
    gameId: "md_rounding_radar",
    topicId: "p5_multi_digit",
    title: "四捨五入雷達鏡",
    badge: "取近似值",
    icon: "🎯",
    themeColor: "amber",
    shortDesc: "親手點擊目標位右邊第一個「判斷位」鎖定雷達，再攻克連續進位大數近似值！",
    conceptTag: "四捨五入與連續進位",

    mount(container, ctx) {
      if (activeRoundingCleanup) activeRoundingCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeRoundingCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let radarLocked = false;
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${ROUNDING_EXPLORE_LEVELS.length} 關` : `已解 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= ROUNDING_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 8);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("md_rounding_radar", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "四捨五入雷達鏡 · 通關！" : "60 秒雷達挑戰完成！",
          subtitle: `你成功鎖定並取準咗 ${solvedCount} 個大數近似值！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：四捨五入永遠只睇目標位「右邊第一位」，0–4 捨去、5–9 進 1，後面全部補 0！"
        });
      }

      function loadPuzzle() {
        const base = ctx.mode === "explore" ? ROUNDING_EXPLORE_LEVELS[stageIdx] : generateRoundingArcadeBase();
        puzzle = buildRoundingPuzzle(base);
        radarLocked = false;
        answered = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgMdRoundFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const capsHtml = puzzle.rawStr
          .split("")
          .map((ch, idx) => {
            const isTarget = idx === puzzle.targetIdx;
            const isDecide = idx === puzzle.decideIdx;
            let cls = "bg-white border-slate-300 text-slate-800 hover:bg-amber-50";
            let tag = "";
            if (isTarget) {
              cls = "bg-indigo-100 border-indigo-500 text-indigo-950 shadow-sm";
              tag = puzzle.placeName;
            }
            if (radarLocked && isDecide) {
              cls = "bg-rose-100 border-rose-500 text-rose-800 shadow-md";
              tag = puzzle.isRoundUp ? "五入!" : "四捨!";
            }
            const spacer = (puzzle.rawStr.length - idx) % 4 === 0 && idx > 0 ? "ml-2" : "";
            return `
              <div class="flex flex-col items-center gap-1 ${spacer}">
                <button type="button" data-d-idx="${idx}" ${radarLocked ? "disabled" : ""}
                  class="mg-digit-cap rounded-xl border-2 font-black text-xl sm:text-2xl transition flex items-center justify-center ${cls}"
                  style="width:42px;height:52px;" translate="no">${ch}</button>
                <span class="text-[10px] font-black ${isTarget ? "text-indigo-700" : radarLocked && isDecide ? "text-rose-600" : "text-transparent"}">${tag || "."}</span>
              </div>`;
          })
          .join("");

        const optHtml = puzzle.options
          .map((o) => {
            const isOk = answered && o.val === puzzle.rounded;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : radarLocked
              ? "border-amber-200 bg-white hover:bg-amber-50 hover:border-amber-400 text-slate-900 btn-3d"
              : "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-60";
            return `
              <button type="button" data-r-val="${o.val}" data-r-trap="${o.trap || ""}"
                ${!radarLocked || answered ? "disabled" : ""}
                class="mg-round-ans option-btn rounded-2xl border-2 p-3.5 sm:p-4 font-black text-base sm:text-lg transition ${cls}">
                <span translate="no" class="notranslate">${ctx.escapeHtml(o.label)}</span>
              </button>`;
          })
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < ROUNDING_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 space-y-1">
              <div class="text-xs font-black text-amber-800">🎯 四捨五入雷達鏡 · 目標數位：<span class="underline">${puzzle.placeName}</span></div>
              <div class="text-sm sm:text-base font-black text-slate-900">
                把 <span translate="no" class="notranslate text-indigo-900">${formatGrouped(puzzle.rawStr)}</span> 取近似值至最接近的「${puzzle.placeName}」：
              </div>
            </div>

            <div class="bg-slate-50 rounded-2xl border-2 border-slate-200 p-3 sm:p-5 space-y-3">
              <div class="flex items-center justify-center flex-wrap gap-1">${capsHtml}</div>
              <div class="text-xs sm:text-sm font-black text-center ${radarLocked ? "text-emerald-800" : "text-amber-800"}">
                ${
                  radarLocked
                    ? `📡 雷達鎖定判斷位「${puzzle.decideDigit}」→ ${puzzle.isRoundUp ? "滿 5 要進 1（注意有冇連續進位！）" : "未滿 5 要捨去"}！`
                    : `👆 步驟 1：點擊「${puzzle.placeName}」右邊第一位（判斷四捨定五入嘅關鍵數字）！`
                }
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">${optHtml}</div>
            <div id="mgMdRoundFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-digit-cap").forEach((btn) => {
          btn.onclick = () => {
            if (radarLocked || answered) return;
            const idx = Number(btn.getAttribute("data-d-idx"));
            if (idx === puzzle.decideIdx) {
              radarLocked = true;
              ctx.playTone("magic");
              if (ctx.vfx) ctx.vfx.floatText(`📡 鎖定判斷位：${puzzle.decideDigit}！`, "gold");
              render();
            } else {
              ctx.playTone("wrong");
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback("warn", `⚠️ 唔係呢位！紫框係目標位「${puzzle.placeName}」，要睇佢「緊接住右邊」嗰一位數字！`);
            }
          };
        });

        container.querySelectorAll(".mg-round-ans").forEach((btn) => {
          btn.onclick = () => {
            if (!radarLocked || answered) return;
            const val = Number(btn.getAttribute("data-r-val"));
            const trap = btn.getAttribute("data-r-trap");
            if (val === puzzle.rounded) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 50, ["#F59E0B", "#10B981", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `✅ 雷達命中！＋${gained} 分`, "gold");
              }
              setFeedback("ok", `🎉 完全正確！判斷位係 ${puzzle.decideDigit}（${puzzle.isRoundUp ? "五入" : "四捨"}），得出 <span translate="no" class="notranslate">${formatGrouped(puzzle.rounded)}</span>！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 650);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = "記住進位後目標位右邊全部要寫成 0！";
              if (trap === "dir") msg = `判斷位係 ${puzzle.decideDigit}，應該「${puzzle.isRoundUp ? "五入進 1" : "四捨捨去"}」呀！`;
              else if (trap === "zero") msg = "漏寫後面啲 0 啦！近似值嘅位數一定要同原本一樣長！";
              else if (trap === "place") msg = `睇清楚目標數位係「${puzzle.placeName}」，唔好四捨五入錯位！`;
              setFeedback("warn", `⚠️ ${msg}`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < ROUNDING_EXPLORE_LEVELS.length - 1) {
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
      if (activeRoundingCleanup) {
        activeRoundingCleanup();
        activeRoundingCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 3：🧩 數字卡排數大師 (md_card_architect)
     ========================================================================= */
  function solveCardPuzzle(cards, goalType, parity) {
    const sorted = cards.slice().sort((a, b) => a - b);
    const wantOdd = parity === "odd";
    const wantMax = goalType === "max";
    const candidates = sorted.filter((d) => (d % 2 === 1) === wantOdd);
    // Pick last digit to optimize the remaining prefix
    let lastDigit;
    if (wantMax) {
      // Minimize last digit so largest digits stay in front
      lastDigit = Math.min.apply(null, candidates);
    } else {
      // Maximize last digit so smallest digits stay in front
      lastDigit = Math.max.apply(null, candidates);
    }
    const rest = sorted.slice();
    rest.splice(rest.indexOf(lastDigit), 1);
    if (wantMax) {
      rest.sort((a, b) => b - a);
    } else {
      rest.sort((a, b) => a - b);
      if (rest[0] === 0) {
        const nz = rest.findIndex((d) => d > 0);
        if (nz > 0) {
          const tmp = rest[0];
          rest[0] = rest[nz];
          rest[nz] = tmp;
        }
      }
    }
    return rest.concat([lastDigit]).join("");
  }

  const ARCHITECT_EXPLORE_LEVELS = [
    { taskType: "cards", cards: [0, 2, 5, 7, 8, 9], goalType: "max", parity: "odd" },
    { taskType: "estimate", cols: 4, rows: 3, sampleCount: 85, item: "粒通心粉" },
    { taskType: "cards", cards: [0, 1, 3, 4, 6, 8], goalType: "min", parity: "even" },
    { taskType: "estimate", cols: 5, rows: 4, sampleCount: 62, item: "粒紅豆" },
    { taskType: "cards", cards: [0, 2, 4, 5, 6, 9], goalType: "max", parity: "even" }
  ];

  function generateArchitectArcadePuzzle() {
    if (Math.random() < 0.45) {
      const cols = [3, 4, 5][Math.floor(Math.random() * 3)];
      const rows = [3, 4][Math.floor(Math.random() * 2)];
      const sampleCount = Math.floor(Math.random() * 60) + 35;
      const items = ["粒通心粉", "粒豆子", "粒米", "粒彩珠"];
      return { taskType: "estimate", cols, rows, sampleCount, item: items[Math.floor(Math.random() * items.length)] };
    }
    const pool = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    let cards = pool.slice(0, 5);
    if (!cards.includes(0)) cards[0] = 0;
    if (!cards.some((d) => d % 2 === 1)) cards[1] = 7;
    if (!cards.some((d) => d % 2 === 0 && d > 0)) cards[2] = 4;
    return {
      taskType: "cards",
      cards: cards.sort((a, b) => a - b),
      goalType: Math.random() < 0.5 ? "max" : "min",
      parity: Math.random() < 0.5 ? "odd" : "even"
    };
  }

  let activeArchitectCleanup = null;

  const cardArchitectGame = {
    gameId: "md_card_architect",
    topicId: "p5_multi_digit",
    title: "數字卡排數大師",
    badge: "奇偶與估計",
    icon: "🧩",
    themeColor: "indigo",
    shortDesc: "點選數字卡組出最大／最小奇偶數，兼挑戰等分方格托盤大數量估計！",
    conceptTag: "數字卡組數與分格估計",

    mount(container, ctx) {
      if (activeArchitectCleanup) activeArchitectCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeArchitectCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let pickedIndices = [];
      let estOptions = [];
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${ARCHITECT_EXPLORE_LEVELS.length} 關` : `已解 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= ARCHITECT_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 35 : Math.min(55, solvedCount * 10);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("md_card_architect", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "數字卡排數大師 · 通關！" : "60 秒排數挑戰完成！",
          subtitle: `你成功完成咗 ${solvedCount} 道奇偶排數同分格估計挑戰！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "秘訣：排最大奇數先鎖最細奇數放個位；排最小數千祈唔可以將 0 放首位！"
        });
      }

      function loadPuzzle() {
        puzzle = ctx.mode === "explore" ? ARCHITECT_EXPLORE_LEVELS[stageIdx] : generateArchitectArcadePuzzle();
        pickedIndices = [];
        answered = false;
        if (puzzle.taskType === "estimate") {
          const total = puzzle.cols * puzzle.rows;
          const exact = puzzle.sampleCount * total;
          const niceAns = Math.round(exact / 100) * 100;
          const set = new Set([niceAns]);
          const cands = [Math.round(niceAns * 0.5 / 100) * 100, Math.round(niceAns * 1.5 / 100) * 100, puzzle.sampleCount * (total - 2), puzzle.sampleCount + total * 10];
          cands.forEach((v) => {
            if (v > 0 && set.size < 4) set.add(Math.round(v / 10) * 10);
          });
          while (set.size < 4) set.add(niceAns + set.size * 200);
          puzzle.estAnswer = niceAns;
          puzzle.exactEst = exact;
          estOptions = shuffle(Array.from(set).slice(0, 4));
        }
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgMdArchFb");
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
          ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🧩 完美！＋${gained} 分`, "indigo");
        }
        setFeedback("ok", msg);
        if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 700);
      }

      function render() {
        if (runtime.isDestroyed()) return;
        let bodyHtml = "";
        let headerText = "";

        if (puzzle.taskType === "cards") {
          const targetStr = solveCardPuzzle(puzzle.cards, puzzle.goalType, puzzle.parity);
          const goalLabel = puzzle.goalType === "max" ? "最大" : "最小";
          const parLabel = puzzle.parity === "odd" ? "奇數（單數）" : "偶數（雙數）";
          headerText = `用齊全部 ${puzzle.cards.length} 張數字卡，排出「${goalLabel}」的 ${puzzle.cards.length} 位${parLabel}：`;

          const slots = Array.from({ length: puzzle.cards.length })
            .map((_, si) => {
              const pi = pickedIndices[si];
              const has = pi !== undefined;
              return `<div translate="no" class="notranslate w-11 h-12 sm:w-12 sm:h-14 rounded-xl border-2 flex items-center justify-center font-black text-xl sm:text-2xl ${
                answered
                  ? "bg-emerald-100 border-emerald-500 text-emerald-950"
                  : has
                  ? "bg-indigo-100 border-indigo-400 text-indigo-950 mg-tile-snap"
                  : "bg-white border-dashed border-slate-300 text-slate-300"
              }">${has ? puzzle.cards[pi] : "?"}</div>`;
            })
            .join("");

          const cardsHtml = puzzle.cards
            .map((d, idx) => {
              const used = pickedIndices.includes(idx);
              return `<button type="button" data-card-idx="${idx}" ${used || answered ? "disabled" : ""}
                class="mg-num-card rounded-2xl border-2 font-black text-xl sm:text-2xl transition ${
                  used
                    ? "bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed"
                    : "bg-white border-indigo-300 hover:bg-indigo-50 text-indigo-950 btn-3d"
                }" style="width:52px;height:56px;" translate="no">${d}</button>`;
            })
            .join("");

          bodyHtml = `
            <div class="bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 space-y-4">
              <div class="flex items-center justify-center gap-1.5 flex-wrap">${slots}</div>
              <div class="flex items-center justify-center gap-2.5 flex-wrap">${cardsHtml}</div>
              <div class="flex items-center justify-center gap-2.5 flex-wrap">
                <button type="button" id="mgCardUndo" ${pickedIndices.length === 0 || answered ? "disabled" : ""}
                  class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-black text-xs sm:text-sm disabled:opacity-50">
                  ↩ 退回一張
                </button>
                <button type="button" id="mgCardClear" ${pickedIndices.length === 0 || answered ? "disabled" : ""}
                  class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-black text-xs sm:text-sm disabled:opacity-50">
                  🗑 清空
                </button>
                <button type="button" id="mgCardCheck" ${pickedIndices.length !== puzzle.cards.length || answered ? "disabled" : ""}
                  class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm btn-3d disabled:opacity-50">
                  ✅ 確認排數
                </button>
              </div>
            </div>
          `;
          puzzle._targetStr = targetStr;
        } else {
          const total = puzzle.cols * puzzle.rows;
          headerText = `托盤平均分成 ${total} 個相等方格，其中 1 格數到有 ${puzzle.sampleCount} ${puzzle.item}，估計整盤大約有多少${puzzle.item}？`;
          let gridCells = "";
          for (let i = 0; i < total; i++) {
            const isSample = i === 0;
            gridCells += `<div class="rounded-lg border-2 flex items-center justify-center font-black text-xs sm:text-sm ${
              isSample ? "bg-amber-200 border-amber-500 text-amber-950" : "bg-white border-indigo-200 text-indigo-300"
            }" style="height:44px;" translate="no">${isSample ? puzzle.sampleCount : "?"}</div>`;
          }
          bodyHtml = `
            <div class="bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 space-y-3">
              <div class="text-xs font-black text-indigo-700 text-center">📐 托盤規格：${puzzle.rows} 行 × ${puzzle.cols} 列 ＝ ${total} 格</div>
              <div class="grid gap-1.5 mx-auto" style="grid-template-columns: repeat(${puzzle.cols}, minmax(0, 1fr)); max-width: 420px;">${gridCells}</div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              ${estOptions
                .map(
                  (v) => `
                <button type="button" data-est-val="${v}" ${answered ? "disabled" : ""}
                  class="mg-est-opt option-btn rounded-2xl border-2 p-3.5 sm:p-4 font-black text-base sm:text-lg transition ${
                    answered && v === puzzle.estAnswer
                      ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                      : "border-indigo-200 bg-white hover:bg-indigo-50 text-slate-900 btn-3d"
                  }">
                  <span translate="no" class="notranslate">約 ${v}</span>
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
                   ${stageIdx < ARCHITECT_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 space-y-1">
              <div class="text-xs font-black text-indigo-700">🧩 數字卡排數大師 · ${puzzle.taskType === "cards" ? "奇偶最值組數" : "分格估計法"}</div>
              <div class="text-sm sm:text-base font-black text-slate-900">${ctx.escapeHtml(headerText)}</div>
            </div>
            ${bodyHtml}
            <div id="mgMdArchFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-num-card").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            pickedIndices.push(Number(btn.getAttribute("data-card-idx")));
            ctx.playTone("pop");
            render();
          };
        });
        const undoBtn = container.querySelector("#mgCardUndo");
        if (undoBtn) {
          undoBtn.onclick = () => {
            pickedIndices.pop();
            ctx.playTone("pop");
            render();
          };
        }
        const clearBtn = container.querySelector("#mgCardClear");
        if (clearBtn) {
          clearBtn.onclick = () => {
            pickedIndices = [];
            ctx.playTone("pop");
            render();
          };
        }
        const checkBtn = container.querySelector("#mgCardCheck");
        if (checkBtn) {
          checkBtn.onclick = () => {
            if (answered || pickedIndices.length !== puzzle.cards.length) return;
            const built = pickedIndices.map((i) => puzzle.cards[i]).join("");
            if (built[0] === "0") {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback("warn", "⚠️ 首位唔可以放「0」呀！否則就唔係正確嘅幾位數啦！");
              return;
            }
            const isOdd = Number(built[built.length - 1]) % 2 === 1;
            const wantOdd = puzzle.parity === "odd";
            if (isOdd !== wantOdd) {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback("warn", `⚠️ 題目要求「${wantOdd ? "奇數（單數）" : "偶數（雙數）"}」，個位數字 ${built[built.length - 1]} 唔啱呀！`);
              return;
            }
            if (built === puzzle._targetStr) {
              markSolved(`🎉 完美排數！正確答案係 <span translate="no" class="notranslate">${formatGrouped(built)}</span>！`);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback(
                "warn",
                `⚠️ 符合奇偶要求，但未係「${puzzle.goalType === "max" ? "最大" : "最小"}」！提示：先把${
                  puzzle.goalType === "max" ? "最細嘅合格個位數" : "最大嘅合格個位數"
                }留喺最後，再排前面數位！`
              );
            }
          };
        }

        container.querySelectorAll(".mg-est-opt").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const v = Number(btn.getAttribute("data-est-val"));
            if (v === puzzle.estAnswer) {
              markSolved(`🎉 估計準確！${puzzle.sampleCount} × ${puzzle.cols * puzzle.rows} ＝ ${puzzle.exactEst}，最接近約 ${puzzle.estAnswer}！`);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              setFeedback("warn", `⚠️ 試下用「每格約 ${Math.round(puzzle.sampleCount / 10) * 10} × 總格數 ${puzzle.cols * puzzle.rows}」估計！`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < ARCHITECT_EXPLORE_LEVELS.length - 1) {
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
      if (activeArchitectCleanup) {
        activeArchitectCleanup();
        activeArchitectCleanup = null;
      }
    }
  };

  window.P5MiniGames.registerTopicGames("p5_multi_digit", [
    gradeSlicerGame,
    roundingRadarGame,
    cardArchitectGame
  ]);
})();
