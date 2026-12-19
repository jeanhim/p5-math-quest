/* =========================================================================
   P5-Math-Quest 小遊戲卡帶：分數加減 (p5_fraction_add_sub · 5N2)
   1. fas_lcm_cauldron   — 🧪 通分母魔法鍋（找最小公倍數通分與約簡）
   2. fas_borrow_pizza   — 🍕 借一退位切餅店（具象向整數借 1 切餅減法）
   3. fas_half_benchmark — ⚖️ 二分之一極速估數（1/2 基準、估整數與順序）
   規範：所有分數與帶分數一律經 ctx.formatMathHTML(...) 排版為標準直式分數。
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

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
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

  function fracToStr(num, den) {
    if (num === 0) return "0";
    const sign = num < 0 ? "-" : "";
    const an = Math.abs(num);
    const g = gcd(an, den);
    const sn = an / g;
    const sd = den / g;
    if (sd === 1) return `${sign}${sn}`;
    if (sn > sd) {
      const w = Math.floor(sn / sd);
      const r = sn % sd;
      return r === 0 ? `${sign}${w}` : `${sign}${w} ${r}/${sd}`;
    }
    return `${sign}${sn}/${sd}`;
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
     小遊戲 1：🧪 通分母魔法鍋 (fas_lcm_cauldron)
     ========================================================================= */
  const CAULDRON_EXPLORE_LEVELS = [
    { a: [1, 4], b: [1, 6], op: "+" },
    { a: [1, 2], b: [1, 3], op: "+" },
    { a: [5, 6], b: [1, 4], op: "-" },
    { a: [2, 3], b: [3, 4], op: "+" },
    { a: [7, 8], b: [1, 6], op: "-" }
  ];

  function buildCauldronPuzzle(spec) {
    const [an, ad] = spec.a;
    const [bn, bd] = spec.b;
    const L = lcm(ad, bd);
    const ea = an * (L / ad);
    const eb = bn * (L / bd);
    const resNum = spec.op === "+" ? ea + eb : ea - eb;
    const ansStr = fracToStr(resNum, L);
    const unreducedStr = `${resNum}/${L}`;
    const g = gcd(resNum, L);
    const naiveSumStr =
      spec.op === "+" ? `${an + bn}/${ad + bd}` : `${Math.max(1, Math.abs(an - bn))}/${Math.max(2, ad + bd)}`;
    const wrongNumStr = fracToStr(Math.max(1, spec.op === "+" ? an + bn : Math.abs(an - bn)), L);

    const denSet = new Set([L]);
    [ad * bd, ad + bd, L * 2, Math.max(2, Math.floor(L / 2))].forEach((v) => {
      if (v > 1 && v !== L && denSet.size < 4) denSet.add(v);
    });
    let step = 2;
    while (denSet.size < 4) {
      if (!denSet.has(L + step)) denSet.add(L + step);
      step += 2;
    }
    const denOpts = shuffle(
      Array.from(denSet).map((v) => ({
        val: v,
        trap: v === ad + bd ? "add" : v === ad * bd && v !== L ? "prod" : v === L ? null : "other"
      }))
    );

    const ansMap = new Map();
    ansMap.set(ansStr, { label: ansStr, trap: null });
    if (g > 1 && unreducedStr !== ansStr) {
      ansMap.set(unreducedStr, { label: unreducedStr, trap: "reduce" });
    }
    if (!ansMap.has(naiveSumStr)) ansMap.set(naiveSumStr, { label: naiveSumStr, trap: "naive" });
    if (!ansMap.has(wrongNumStr)) ansMap.set(wrongNumStr, { label: wrongNumStr, trap: "mult" });
    const alt1 = fracToStr(Math.max(1, resNum + 1), L);
    const alt2 = fracToStr(Math.max(1, resNum - 1), L);
    [alt1, alt2, fracToStr(resNum + 2, L)].forEach((s) => {
      if (ansMap.size < 4 && !ansMap.has(s) && s !== "0") ansMap.set(s, { label: s, trap: "calc" });
    });

    return {
      an,
      ad,
      bn,
      bd,
      op: spec.op,
      lcmVal: L,
      ea,
      eb,
      resNum,
      ansStr,
      denOpts,
      ansOpts: shuffle(Array.from(ansMap.values()).slice(0, 4))
    };
  }

  function generateCauldronArcadeSpec() {
    const pairs = [
      [1, 4, 1, 6],
      [1, 2, 1, 3],
      [3, 4, 1, 6],
      [5, 6, 1, 4],
      [2, 3, 1, 4],
      [3, 5, 1, 2],
      [5, 8, 1, 6],
      [7, 10, 1, 4],
      [2, 3, 3, 8]
    ];
    const [an, ad, bn, bd] = pairs[Math.floor(Math.random() * pairs.length)];
    const op = an / ad > bn / bd && Math.random() < 0.5 ? "-" : "+";
    return { a: [an, ad], b: [bn, bd], op };
  }

  let activeCauldronCleanup = null;

  const lcmCauldronGame = {
    gameId: "fas_lcm_cauldron",
    topicId: "p5_fraction_add_sub",
    title: "通分母魔法鍋",
    badge: "LCM 通分",
    icon: "🧪",
    themeColor: "emerald",
    shortDesc: "先搵出兩個異分母嘅最小公倍數通分母，啟動魔法鍋再約至最簡加減！",
    conceptTag: "異分母通分與約簡",

    mount(container, ctx) {
      if (activeCauldronCleanup) activeCauldronCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeCauldronCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let step1Done = false;
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${CAULDRON_EXPLORE_LEVELS.length} 關` : `已調 ${solvedCount} 鍋`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= CAULDRON_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 8);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("fas_lcm_cauldron", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "通分母魔法鍋 · 通關！" : "60 秒通分挑戰完成！",
          subtitle: `你成功調製咗 ${solvedCount} 鍋最簡分數魔藥！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：異分母加減先找最小公倍數（LCM）通分母，分子要同倍擴張，最後約至最簡！"
        });
      }

      function loadPuzzle() {
        const spec = ctx.mode === "explore" ? CAULDRON_EXPLORE_LEVELS[stageIdx] : generateCauldronArcadeSpec();
        puzzle = buildCauldronPuzzle(spec);
        step1Done = false;
        answered = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgFasLcmFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const exprHtml = ctx.formatMathHTML(`${puzzle.an}/${puzzle.ad} ${puzzle.op === "+" ? "+" : "−"} ${puzzle.bn}/${puzzle.bd}`);
        const expandedHtml = ctx.formatMathHTML(`${puzzle.ea}/${puzzle.lcmVal} ${puzzle.op === "+" ? "+" : "−"} ${puzzle.eb}/${puzzle.lcmVal}`);

        const denOptsHtml = puzzle.denOpts
          .map((o) => {
            const isOk = step1Done && o.val === puzzle.lcmVal;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : step1Done
              ? "border-slate-200 bg-slate-100 text-slate-400 opacity-60"
              : "border-emerald-200 bg-white hover:bg-emerald-50 text-slate-900 btn-3d";
            return `
              <button type="button" data-d-val="${o.val}" data-d-trap="${o.trap || ""}" ${step1Done ? "disabled" : ""}
                class="mg-lcm-btn option-btn rounded-2xl border-2 p-3.5 font-black text-lg transition ${cls}">
                <span translate="no" class="notranslate">${o.val}</span>
              </button>`;
          })
          .join("");

        const ansOptsHtml = puzzle.ansOpts
          .map((o) => {
            const isOk = answered && o.label === puzzle.ansStr;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : step1Done
              ? "border-indigo-200 bg-white hover:bg-indigo-50 text-slate-900 btn-3d"
              : "border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed";
            return `
              <button type="button" data-a-lbl="${ctx.escapeHtml(o.label)}" data-a-trap="${o.trap || ""}"
                ${!step1Done || answered ? "disabled" : ""}
                class="mg-ans-btn option-btn rounded-2xl border-2 p-3.5 font-black text-lg transition ${cls}">
                ${ctx.formatMathHTML(o.label)}
              </button>`;
          })
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < CAULDRON_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 space-y-2 text-center">
              <div class="text-xs font-black text-emerald-700">🧪 通分母魔法鍋 · 異分母${puzzle.op === "+" ? "加法" : "減法"}</div>
              <div class="text-2xl sm:text-3xl font-black text-slate-900">${exprHtml}</div>
              ${
                step1Done
                  ? `<div class="inline-block px-4 py-2 rounded-2xl bg-white border-2 border-emerald-400 text-lg sm:text-xl font-black text-emerald-900 mg-potion-bubble">
                       通分展開：${expandedHtml} ＝ ？
                     </div>`
                  : `<div class="text-xs sm:text-sm font-black text-amber-800">👆 步驟 1：先選出分母 ${puzzle.ad} 同 ${puzzle.bd} 嘅「最小公倍數」投入魔法鍋！</div>`
              }
            </div>

            <div class="grid grid-cols-4 gap-2.5">${denOptsHtml}</div>

            <div class="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 space-y-2.5">
              <div class="text-xs font-black text-slate-600 text-center">
                ${step1Done ? "⚗️ 步驟 2：算出最簡答案（帶分數／真分數）：" : "🔒 先通分母解鎖魔藥答案區！"}
              </div>
              <div class="grid grid-cols-2 gap-3">${ansOptsHtml}</div>
            </div>

            <div id="mgFasLcmFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-lcm-btn").forEach((btn) => {
          btn.onclick = () => {
            if (step1Done) return;
            const v = Number(btn.getAttribute("data-d-val"));
            const trap = btn.getAttribute("data-d-trap");
            if (v === puzzle.lcmVal) {
              step1Done = true;
              ctx.playTone("magic");
              if (ctx.vfx) ctx.vfx.floatText(`🫧 通分母：${puzzle.lcmVal}！`, "emerald");
              render();
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = `搵出可以同時被 ${puzzle.ad} 同 ${puzzle.bd} 整除嘅「最細」公倍數！`;
              if (trap === "add") msg = "唔可以把兩個分母直接加埋呀！要搵公倍數！";
              else if (trap === "prod") msg = `${v} 雖然係公倍數，但唔係「最小」公倍數呀，再試一個更細嘅！`;
              setFeedback("warn", `⚠️ ${msg}`);
            }
          };
        });

        container.querySelectorAll(".mg-ans-btn").forEach((btn) => {
          btn.onclick = () => {
            if (!step1Done || answered) return;
            const lbl = btn.getAttribute("data-a-lbl");
            const trap = btn.getAttribute("data-a-trap");
            if (lbl === puzzle.ansStr) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 48, ["#10B981", "#38BDF8", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🧪 調製成功！＋${gained} 分`, "emerald");
              }
              setFeedback("ok", `🎉 完美答案！${expandedHtml} ＝ ${ctx.formatMathHTML(puzzle.ansStr)}！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 680);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = "再檢查下分子加減同約簡！";
              if (trap === "reduce") msg = "數值啱但仲未「約至最簡」或化帶分數呀！";
              else if (trap === "naive") msg = "記住唔可以分母加減分母！通分後只計算分子！";
              else if (trap === "mult") msg = "擴分時分子都要乘同一個倍數呀！";
              setFeedback("warn", `⚠️ ${msg}`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < CAULDRON_EXPLORE_LEVELS.length - 1) {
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
      if (activeCauldronCleanup) {
        activeCauldronCleanup();
        activeCauldronCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 2：🍕 借一退位切餅店 (fas_borrow_pizza)
     ========================================================================= */
  const PIZZA_EXPLORE_LEVELS = [
    { w1: 3, n1: 1, w2: 1, n2: 3, den: 4 },
    { w1: 4, n1: 0, w2: 1, n2: 3, den: 8 },
    { w1: 3, n1: 3, w2: 1, n2: 10, den: 12 }, // 3 1/4 - 1 5/6 已通分
    { w1: 5, n1: 1, w2: 2, n2: 4, den: 6 },
    { w1: 6, n1: 1, w2: 2, n2: 5, den: 8 }
  ];

  function generatePizzaArcadeLevel() {
    const dens = [4, 6, 8, 10, 12];
    const den = dens[Math.floor(Math.random() * dens.length)];
    const w1 = Math.floor(Math.random() * 3) + 3; // 3..5
    const w2 = Math.floor(Math.random() * (w1 - 2)) + 1;
    const n1 = Math.random() < 0.25 ? 0 : Math.floor(Math.random() * (den - 3)) + 1;
    const n2 = Math.floor(Math.random() * (den - n1 - 1)) + n1 + 1;
    return { w1, n1, w2, n2, den };
  }

  function renderPizzaSVG(wholeCount, num, den, borrowed) {
    const shownWhole = Math.min(wholeCount, 4);
    let parts = "";
    const drawCircle = (cx, cy, r, filled, slices, highlight) => {
      let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FEF3C7" stroke="#92400E" stroke-width="2.5" />`;
      if (filled >= slices) {
        s += `<circle cx="${cx}" cy="${cy}" r="${r - 2}" fill="${highlight ? "#FB923C" : "#F59E0B"}" opacity="0.92" />`;
        for (let i = 0; i < slices; i++) {
          const ang = (Math.PI * 2 * i) / slices - Math.PI / 2;
          s += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(ang) * r}" y2="${cy + Math.sin(ang) * r}" stroke="#78350F" stroke-width="${highlight ? 2 : 0.8}" opacity="${highlight ? 0.9 : 0.25}" />`;
        }
      } else {
        for (let i = 0; i < filled; i++) {
          const a1 = (Math.PI * 2 * i) / slices - Math.PI / 2;
          const a2 = (Math.PI * 2 * (i + 1)) / slices - Math.PI / 2;
          const x1 = cx + Math.cos(a1) * r;
          const y1 = cy + Math.sin(a1) * r;
          const x2 = cx + Math.cos(a2) * r;
          const y2 = cy + Math.sin(a2) * r;
          s += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z" fill="#F97316" stroke="#78350F" stroke-width="1.2" />`;
        }
      }
      return s;
    };

    const countTotal = borrowed ? shownWhole + 1 + (num > 0 ? 1 : 0) : shownWhole + (num > 0 ? 1 : 0);
    const gap = 74;
    const width = Math.max(240, countTotal * gap + 20);
    let idx = 0;
    for (let i = 0; i < shownWhole; i++) {
      parts += drawCircle(42 + idx * gap, 46, 28, den, den, false);
      idx++;
    }
    if (borrowed) {
      parts += `<g class="mg-pizza-slice">${drawCircle(42 + idx * gap, 46, 28, den, den, true)}</g>`;
      idx++;
    }
    if (num > 0) {
      parts += drawCircle(42 + idx * gap, 46, 28, num, den, true);
    }
    return `<svg viewBox="0 0 ${width} 92" class="w-full max-w-md mx-auto h-auto block">${parts}</svg>`;
  }

  let activePizzaCleanup = null;

  const borrowPizzaGame = {
    gameId: "fas_borrow_pizza",
    topicId: "p5_fraction_add_sub",
    title: "借一退位切餅店",
    badge: "向整數借 1",
    icon: "🍕",
    themeColor: "amber",
    shortDesc: "遇上分數唔夠減？一鍵把完整薄餅切開借 1 退位，一眼睇清帶分數減法！",
    conceptTag: "帶分數退位減法",

    mount(container, ctx) {
      if (activePizzaCleanup) activePizzaCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activePizzaCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let p = null;
      let borrowed = false;
      let options = [];
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${PIZZA_EXPLORE_LEVELS.length} 關` : `已切 ${solvedCount} 餅`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= PIZZA_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 8);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("fas_borrow_pizza", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "借一退位切餅店 · 通關！" : "60 秒切餅挑戰完成！",
          subtitle: `你成功完成咗 ${solvedCount} 道借 1 退位減法！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：分數唔夠減向整數借 1 切餅（整數減 1、分子加分母），最後記得約至最簡！"
        });
      }

      function loadPuzzle() {
        p = ctx.mode === "explore" ? PIZZA_EXPLORE_LEVELS[stageIdx] : generatePizzaArcadeLevel();
        borrowed = false;
        answered = false;
        const totalNum = (p.w1 * p.den + p.n1) - (p.w2 * p.den + p.n2);
        const ansStr = fracToStr(totalNum, p.den);
        const forgotBorrowW = fracToStr(totalNum + p.den, p.den);
        const flipSub = fracToStr((p.w1 - p.w2) * p.den + (p.n2 - p.n1), p.den);
        const unreduced = `${Math.floor(totalNum / p.den)} ${totalNum % p.den}/${p.den}`;

        const map = new Map();
        map.set(ansStr, { label: ansStr, trap: null });
        if (gcd(totalNum % p.den, p.den) > 1 && totalNum % p.den !== 0 && !map.has(unreduced)) {
          map.set(unreduced, { label: unreduced, trap: "reduce" });
        }
        if (!map.has(forgotBorrowW)) map.set(forgotBorrowW, { label: forgotBorrowW, trap: "borrow" });
        if (!map.has(flipSub)) map.set(flipSub, { label: flipSub, trap: "flip" });
        let bump = 1;
        while (map.size < 4) {
          const alt = fracToStr(totalNum + bump, p.den);
          if (!map.has(alt)) map.set(alt, { label: alt, trap: "calc" });
          bump++;
        }
        p.ansStr = ansStr;
        options = shuffle(Array.from(map.values()).slice(0, 4));
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgFasPizFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const leftStr = p.n1 === 0 ? `${p.w1}` : `${p.w1} ${p.n1}/${p.den}`;
        const rightStr = `${p.w2} ${p.n2}/${p.den}`;
        const borrowedStr = `${p.w1 - 1} ${p.n1 + p.den}/${p.den}`;

        const optHtml = options
          .map((o) => {
            const isOk = answered && o.label === p.ansStr;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : borrowed
              ? "border-amber-200 bg-white hover:bg-amber-50 text-slate-900 btn-3d"
              : "border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed";
            return `
              <button type="button" data-p-lbl="${ctx.escapeHtml(o.label)}" data-p-trap="${o.trap || ""}"
                ${!borrowed || answered ? "disabled" : ""}
                class="mg-piz-opt option-btn rounded-2xl border-2 p-3.5 font-black text-lg transition ${cls}">
                ${ctx.formatMathHTML(o.label)}
              </button>`;
          })
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < PIZZA_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 space-y-2 text-center">
              <div class="text-xs font-black text-amber-800">🍕 借一退位切餅店 · 分數唔夠減就要切開 1 個整餅！</div>
              <div class="text-2xl sm:text-3xl font-black text-slate-900">
                ${borrowed ? `${ctx.formatMathHTML(borrowedStr)} − ${ctx.formatMathHTML(rightStr)}` : `${ctx.formatMathHTML(leftStr)} − ${ctx.formatMathHTML(rightStr)}`}
              </div>
              <div class="bg-white rounded-2xl border border-amber-200 p-2.5">
                ${renderPizzaSVG(borrowed ? p.w1 - 1 : p.w1, p.n1, p.den, borrowed)}
                <div class="text-[11px] font-black text-amber-700 mt-1">
                  ${borrowed ? `✅ 已向整數借 1 切開成 ${ctx.formatMathHTML(`${p.den}/${p.den}`)}，現在變成 ${ctx.formatMathHTML(borrowedStr)}！` : `原本有 ${p.w1} 個完整薄餅${p.n1 > 0 ? ` ＋ ${ctx.formatMathHTML(`${p.n1}/${p.den}`)}` : ""}`}
                </div>
              </div>
              ${
                borrowed
                  ? ""
                  : `<button type="button" id="mgBorrowBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm sm:text-base btn-3d">
                       🔪 向整數借 1 切餅！
                     </button>`
              }
            </div>

            <div class="grid grid-cols-2 gap-3">${optHtml}</div>
            <div id="mgFasPizFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        const bBtn = container.querySelector("#mgBorrowBtn");
        if (bBtn) {
          bBtn.onclick = () => {
            borrowed = true;
            ctx.playTone("slash");
            if (ctx.vfx) ctx.vfx.floatText(`🔪 借 1 切開 ${p.den} 份！`, "gold");
            render();
          };
        }

        container.querySelectorAll(".mg-piz-opt").forEach((btn) => {
          btn.onclick = () => {
            if (!borrowed || answered) return;
            const lbl = btn.getAttribute("data-p-lbl");
            const trap = btn.getAttribute("data-p-trap");
            if (lbl === p.ansStr) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 48, ["#F59E0B", "#10B981", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🍕 切餅滿分！＋${gained} 分`, "gold");
              }
              setFeedback("ok", `🎉 答啱啦！${ctx.formatMathHTML(borrowedStr)} − ${ctx.formatMathHTML(rightStr)} ＝ ${ctx.formatMathHTML(p.ansStr)}！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 680);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = "再計一次：整數減整數、分子減分子，記得約至最簡！";
              if (trap === "borrow") msg = "唔好忘記借咗 1 個整餅出去，整數部分要減 1 呀！";
              else if (trap === "flip") msg = "千祈唔好調轉分子嚟減！用借 1 後嘅大分子減後面分子！";
              else if (trap === "reduce") msg = "數值啱但未「約至最簡」呀！";
              setFeedback("warn", `⚠️ ${msg}`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < PIZZA_EXPLORE_LEVELS.length - 1) {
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
      if (activePizzaCleanup) {
        activePizzaCleanup();
        activePizzaCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 3：⚖️ 二分之一極速估數 (fas_half_benchmark)
     ========================================================================= */
  const BENCH_EXPLORE_LEVELS = [
    {
      taskType: "gtHalf",
      prompt: "唔使通分！以下邊一個分數比 1/2 大？",
      options: ["5/8", "3/7", "4/9", "2/5"],
      answer: "5/8",
      explain: "分母 8 嘅一半係 4，分子 5 大過 4，所以 5/8 比 1/2 大！"
    },
    {
      taskType: "estimate",
      prompt: "估算 4 7/8 + 2 1/9 − 1 5/6 最接近邊個整數？",
      options: ["5", "6", "4", "7"],
      answer: "5",
      explain: "4 7/8 ≈ 5、2 1/9 ≈ 2、1 5/6 ≈ 2，所以 5 + 2 − 2 = 5！"
    },
    {
      taskType: "order",
      prompt: "加減混合要「由左至右」計！計算 5 1/3 − 2 1/2 + 1 1/6 ：",
      options: ["4", "1 2/3", "3 5/6", "4 1/3"],
      answer: "4",
      explain: "先通分成 6：5 2/6 − 2 3/6 + 1 1/6 ＝ 2 5/6 + 1 1/6 ＝ 4！（咪先計後面加法呀！）"
    },
    {
      taskType: "gtHalf",
      prompt: "邊一個分數最接近「整數 1」？",
      options: ["7/8", "3/5", "4/9", "5/12"],
      answer: "7/8",
      explain: "7/8 只差 1/8 就滿 1，係四個分數中最接近整數 1！"
    },
    {
      taskType: "estimate",
      prompt: "估算 6 1/7 − 2 8/9 + 1 6/7 最接近邊個整數？",
      options: ["5", "4", "6", "3"],
      answer: "5",
      explain: "6 1/7 ≈ 6、2 8/9 ≈ 3、1 6/7 ≈ 2，所以 6 − 3 + 2 = 5！"
    }
  ];

  function generateBenchArcadePuzzle() {
    if (Math.random() < 0.5) {
      const gtPool = [
        [5, 8],
        [4, 7],
        [7, 12],
        [5, 9],
        [6, 11]
      ];
      const ltPool = [
        [3, 7],
        [4, 9],
        [5, 11],
        [2, 5],
        [3, 8],
        [4, 10]
      ];
      const win = gtPool[Math.floor(Math.random() * gtPool.length)];
      const losers = shuffle(ltPool).slice(0, 3);
      return {
        taskType: "gtHalf",
        prompt: "唔使通分！以下邊一個分數比 1/2 大？",
        options: shuffle([`${win[0]}/${win[1]}`].concat(losers.map((x) => `${x[0]}/${x[1]}`))),
        answer: `${win[0]}/${win[1]}`,
        explain: `${win[0]} 大於分母 ${win[1]} 嘅一半（${win[1] / 2}），所以 ${win[0]}/${win[1]} > 1/2！`
      };
    }
    const sets = BENCH_EXPLORE_LEVELS.filter((x) => x.taskType !== "gtHalf");
    const picked = sets[Math.floor(Math.random() * sets.length)];
    return Object.assign({}, picked, { options: shuffle(picked.options) });
  }

  let activeBenchCleanup = null;

  const halfBenchmarkGame = {
    gameId: "fas_half_benchmark",
    topicId: "p5_fraction_add_sub",
    title: "二分之一極速估數",
    badge: "數感與順序",
    icon: "⚖️",
    themeColor: "indigo",
    shortDesc: "免硬計！用 1/2 基準秒判大小、估算整數，兼打破加減混合順序陷阱！",
    conceptTag: "1/2 基準估數與加減混合",

    mount(container, ctx) {
      if (activeBenchCleanup) activeBenchCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeBenchCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let p = null;
      let opts = [];
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${BENCH_EXPLORE_LEVELS.length} 關` : `已答 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= BENCH_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 35 : Math.min(55, solvedCount * 9);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("fas_half_benchmark", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "二分之一極速估數 · 通關！" : "60 秒估數挑戰完成！",
          subtitle: `你成功展現超強數感，答中 ${solvedCount} 題！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：同 1/2 比只要睇分子有冇大過分母一半；加減混合由左至右計！"
        });
      }

      function loadPuzzle() {
        p = ctx.mode === "explore" ? BENCH_EXPLORE_LEVELS[stageIdx] : generateBenchArcadePuzzle();
        opts = shuffle(p.options);
        answered = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgFasBenFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const optHtml = opts
          .map((lbl) => {
            const isOk = answered && lbl === p.answer;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : "border-indigo-200 bg-white hover:bg-indigo-50 text-slate-900 btn-3d";
            return `
              <button type="button" data-b-lbl="${ctx.escapeHtml(lbl)}" ${answered ? "disabled" : ""}
                class="mg-ben-opt option-btn rounded-2xl border-2 p-4 font-black text-xl transition ${cls}">
                ${ctx.formatMathHTML(lbl)}
              </button>`;
          })
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < BENCH_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 sm:p-5 text-center space-y-2">
              <div class="text-xs font-black text-indigo-700">⚖️ 二分之一極速估數 · ${p.taskType === "gtHalf" ? "基準比較" : p.taskType === "estimate" ? "估算整數" : "由左至右混合"}</div>
              <div class="text-lg sm:text-2xl font-black text-slate-900 leading-relaxed">${ctx.formatMathHTML(p.prompt)}</div>
            </div>

            <div class="grid grid-cols-2 gap-3">${optHtml}</div>
            <div id="mgFasBenFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-ben-opt").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const lbl = btn.getAttribute("data-b-lbl");
            if (lbl === p.answer) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 48, ["#6366F1", "#10B981", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `⚖️ 秒判成功！＋${gained} 分`, "indigo");
              }
              setFeedback("ok", `🎉 答啱啦！${ctx.formatMathHTML(p.explain)}`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 700);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              setFeedback("warn", `⚠️ 再諗下：${p.taskType === "gtHalf" ? "將每個分母除以 2，睇分子有冇大過佢！" : p.taskType === "estimate" ? "先將每個帶分數湊近最近嘅整數再加減！" : "千祈唔好先計後面加法，記住「由左至右」！"}`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < BENCH_EXPLORE_LEVELS.length - 1) {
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
      if (activeBenchCleanup) {
        activeBenchCleanup();
        activeBenchCleanup = null;
      }
    }
  };

  window.P5MiniGames.registerTopicGames("p5_fraction_add_sub", [
    lcmCauldronGame,
    borrowPizzaGame,
    halfBenchmarkGame
  ]);
})();
