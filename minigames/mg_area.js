/* =========================================================================
   P5-Math-Quest 小遊戲卡帶：多邊形面積 (p5_polygon_area · 5M1)
   1. pa_height_spotter   — 📐 垂直高光束儀（認準 90° 垂直高，破除斜邊陷阱）
   2. pa_reverse_blueprint — 🔄 面積反求藍圖室（先 × 2 還原雙倍面積再求底高）
   3. pa_lshape_cutter    — ✂️ L 形分割填補工坊（分割法／填補法視圖切換）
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
     小遊戲 1：📐 垂直高光束儀 (pa_height_spotter)
     ========================================================================= */
  const HEIGHT_EXPLORE_LEVELS = [
    { shape: "parallelogram", base: 12, height: 8, slant: 10, unit: "cm", name: "平行四邊形" },
    { shape: "obtuse_triangle", base: 10, height: 6, slant: 9, unit: "m", name: "鈍角三角形" },
    { shape: "right_trapezium", top: 8, base: 12, height: 5, slant: 7, unit: "cm", name: "直角梯形" },
    { shape: "parallelogram", base: 15, height: 7, slant: 11, unit: "cm", name: "平行四邊形" },
    { shape: "obtuse_triangle", base: 14, height: 8, slant: 12, unit: "cm", name: "鈍角三角形" }
  ];

  function calcArea(p) {
    if (p.shape === "parallelogram") return p.base * p.height;
    if (p.shape === "obtuse_triangle") return (p.base * p.height) / 2;
    return ((p.top + p.base) * p.height) / 2;
  }

  function renderHeightSVG(p, locked) {
    const hColor = locked ? "#10B981" : "#64748B";
    const sColor = "#F97316";
    if (p.shape === "parallelogram") {
      return `
        <svg viewBox="0 0 360 190" class="w-full max-w-md mx-auto h-auto block">
          <polygon points="90,38 300,38 250,150 40,150" fill="#ECFDF5" stroke="#0F766E" stroke-width="3" />
          <line x1="90" y1="38" x2="90" y2="150" stroke="${hColor}" stroke-width="${locked ? 4 : 3}" stroke-dasharray="6 4" class="${locked ? "mg-height-beam" : ""}" />
          ${locked ? `<rect x="90" y="136" width="14" height="14" fill="none" stroke="#10B981" stroke-width="2.5" />` : ""}
          <line x1="40" y1="150" x2="90" y2="38" stroke="${sColor}" stroke-width="3.5" />
          <text x="145" y="172" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">底 = ${p.base} ${p.unit}</text>
          <text x="106" y="96" font-size="13" font-weight="900" fill="${locked ? "#047857" : "#334155"}">${p.height} ${p.unit}</text>
          <text x="48" y="88" text-anchor="end" font-size="13" font-weight="900" fill="#C2410C">${p.slant} ${p.unit}</text>
          <line x1="90" y1="38" x2="90" y2="150" stroke="transparent" stroke-width="30" class="cursor-pointer mg-h-seg" data-role="height" />
          <line x1="40" y1="150" x2="90" y2="38" stroke="transparent" stroke-width="30" class="cursor-pointer mg-h-seg" data-role="slant" />
        </svg>`;
    }
    if (p.shape === "obtuse_triangle") {
      return `
        <svg viewBox="0 0 360 190" class="w-full max-w-md mx-auto h-auto block">
          <polygon points="80,150 220,150 295,40" fill="#ECFDF5" stroke="#0F766E" stroke-width="3" />
          <line x1="220" y1="150" x2="295" y2="150" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 5" />
          <line x1="295" y1="40" x2="295" y2="150" stroke="${hColor}" stroke-width="${locked ? 4 : 3}" stroke-dasharray="6 4" class="${locked ? "mg-height-beam" : ""}" />
          ${locked ? `<rect x="281" y="136" width="14" height="14" fill="none" stroke="#10B981" stroke-width="2.5" />` : ""}
          <line x1="220" y1="150" x2="295" y2="40" stroke="${sColor}" stroke-width="3.5" />
          <text x="150" y="172" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">底 = ${p.base} ${p.unit}</text>
          <text x="305" y="100" font-size="13" font-weight="900" fill="${locked ? "#047857" : "#334155"}">${p.height} ${p.unit}</text>
          <text x="236" y="92" text-anchor="end" font-size="13" font-weight="900" fill="#C2410C">${p.slant} ${p.unit}</text>
          <line x1="295" y1="40" x2="295" y2="150" stroke="transparent" stroke-width="32" class="cursor-pointer mg-h-seg" data-role="height" />
          <line x1="220" y1="150" x2="295" y2="40" stroke="transparent" stroke-width="28" class="cursor-pointer mg-h-seg" data-role="slant" />
        </svg>`;
    }
    return `
      <svg viewBox="0 0 360 190" class="w-full max-w-md mx-auto h-auto block">
        <polygon points="80,45 215,45 290,150 80,150" fill="#ECFDF5" stroke="#0F766E" stroke-width="3" />
        <line x1="80" y1="45" x2="80" y2="150" stroke="${hColor}" stroke-width="${locked ? 4.5 : 3.5}" class="${locked ? "mg-height-beam" : ""}" />
        ${locked ? `<rect x="80" y="136" width="14" height="14" fill="none" stroke="#10B981" stroke-width="2.5" />` : ""}
        <line x1="215" y1="45" x2="290" y2="150" stroke="${sColor}" stroke-width="3.5" />
        <text x="148" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">上底 = ${p.top} ${p.unit}</text>
        <text x="185" y="172" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">下底 = ${p.base} ${p.unit}</text>
        <text x="68" y="102" text-anchor="end" font-size="13" font-weight="900" fill="${locked ? "#047857" : "#334155"}">${p.height} ${p.unit}</text>
        <text x="266" y="92" font-size="13" font-weight="900" fill="#C2410C">${p.slant} ${p.unit}</text>
        <line x1="80" y1="45" x2="80" y2="150" stroke="transparent" stroke-width="32" class="cursor-pointer mg-h-seg" data-role="height" />
        <line x1="215" y1="45" x2="290" y2="150" stroke="transparent" stroke-width="32" class="cursor-pointer mg-h-seg" data-role="slant" />
      </svg>`;
  }

  let activeSpotterCleanup = null;

  const heightSpotterGame = {
    gameId: "pa_height_spotter",
    topicId: "p5_polygon_area",
    title: "垂直高光束儀",
    badge: "認準垂直高",
    icon: "📐",
    themeColor: "emerald",
    shortDesc: "喺平行四邊形、鈍角外高三角形同梯形中，親手點出真正 90° 垂直高！",
    conceptTag: "底與垂直對應高",

    mount(container, ctx) {
      if (activeSpotterCleanup) activeSpotterCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeSpotterCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let p = null;
      let area = 0;
      let options = [];
      let locked = false;
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${HEIGHT_EXPLORE_LEVELS.length} 關` : `已解 ${solvedCount} 圖`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= HEIGHT_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 8);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("pa_height_spotter", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "垂直高光束儀 · 通關！" : "60 秒認高挑戰完成！",
          subtitle: `你成功避開斜邊陷阱，計準咗 ${solvedCount} 題面積！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：高一定要同底成 90° 直角，三角形同梯形最後千祈記得「÷ 2」！"
        });
      }

      function loadPuzzle() {
        if (ctx.mode === "explore") {
          p = HEIGHT_EXPLORE_LEVELS[stageIdx];
        } else {
          const base = HEIGHT_EXPLORE_LEVELS[Math.floor(Math.random() * HEIGHT_EXPLORE_LEVELS.length)];
          const b = Math.floor(Math.random() * 5) * 2 + 8;
          const h = Math.floor(Math.random() * 4) * 2 + 4;
          p = Object.assign({}, base, { base: b, height: h, slant: h + 3, top: Math.max(4, b - 4) });
        }
        area = calcArea(p);
        const slantTrap =
          p.shape === "parallelogram" ? p.base * p.slant : p.shape === "obtuse_triangle" ? (p.base * p.slant) / 2 : ((p.top + p.base) * p.slant) / 2;
        const div2Trap = p.shape === "parallelogram" ? area / 2 : area * 2;
        const map = new Map();
        map.set(String(area), { val: area, trap: null });
        if (slantTrap !== area) map.set(String(slantTrap), { val: slantTrap, trap: "slant" });
        if (div2Trap !== area) map.set(String(div2Trap), { val: div2Trap, trap: "div2" });
        let bump = p.base;
        while (map.size < 4) {
          const c = area + bump;
          if (!map.has(String(c))) map.set(String(c), { val: c, trap: "other" });
          bump += 4;
        }
        options = shuffle(Array.from(map.values()).slice(0, 4));
        locked = false;
        answered = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgPaHgtFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const unitSq = `${p.unit}²`;
        const optHtml = options
          .map((o) => {
            const isOk = answered && o.val === area;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : locked
              ? "border-emerald-200 bg-white hover:bg-emerald-50 text-slate-900 btn-3d"
              : "border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed";
            return `
              <button type="button" data-a-val="${o.val}" data-a-trap="${o.trap || ""}" ${!locked || answered ? "disabled" : ""}
                class="mg-area-opt option-btn rounded-2xl border-2 p-3.5 font-black text-base sm:text-lg transition ${cls}">
                <span translate="no" class="notranslate">${o.val} ${unitSq}</span>
              </button>`;
          })
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < HEIGHT_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        const heightLabel = p.shape === "right_trapezium" ? `灰色線段（${p.height} ${p.unit}）` : `虛線線段（${p.height} ${p.unit}）`;
        const segBtnsHtml = !locked
          ? `<div class="grid grid-cols-2 gap-2.5 pt-1">
               ${shuffle([
                 { role: "height", icon: "📏", text: heightLabel },
                 { role: "slant", icon: "📐", text: `橙色線段（${p.slant} ${p.unit}）` }
               ])
                 .map(
                   (b) => `
                 <button type="button" data-role="${b.role}"
                   class="mg-h-btn option-btn rounded-2xl border-2 border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-400 p-3 font-black text-xs sm:text-sm text-slate-900 btn-3d transition">
                   ${b.icon} <span translate="no" class="notranslate">${ctx.escapeHtml(b.text)}</span>
                 </button>`
                 )
                 .join("")}
             </div>`
          : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 space-y-1">
              <div class="text-xs font-black text-emerald-700">📐 垂直高光束儀 · ${p.name}</div>
              <div class="text-sm sm:text-base font-black text-slate-900">先喺圖中點擊真正「垂直對應高」（${p.height} ${p.unit} 定 ${p.slant} ${p.unit}？），再計算面積！</div>
            </div>

            <div class="bg-white rounded-2xl border-2 border-slate-200 p-3 space-y-2">
              ${renderHeightSVG(p, locked)}
              <div class="text-xs sm:text-sm font-black text-center ${locked ? "text-emerald-800" : "text-amber-800"}">
                ${locked ? `✅ 已點亮 90° 垂直高 ＝ ${p.height} ${p.unit}！請算出面積：` : "👆 步驟 1：可點圖中線段或下方按鈕選出真正的「高」"}
              </div>
              ${segBtnsHtml}
            </div>

            <div class="grid grid-cols-2 gap-3">${optHtml}</div>
            <div id="mgPaHgtFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        function handleRolePick(role) {
          if (locked || answered) return;
          if (role === "height") {
            locked = true;
            ctx.playTone("magic");
            if (ctx.vfx) ctx.vfx.floatText(`📐 90° 垂直高：${p.height} ${p.unit}！`, "emerald");
            render();
          } else {
            ctx.playTone("wrong");
            combo = 0;
            syncHud();
            if (ctx.vfx) ctx.vfx.shakeStage();
            setFeedback("warn", `⚠️ 橙色線 ${p.slant} ${p.unit} 係「斜邊」，冇同底邊成 90° 直角，唔可以當高呀！`);
          }
        }

        container.querySelectorAll(".mg-h-seg").forEach((el) => {
          el.addEventListener("click", () => handleRolePick(el.getAttribute("data-role")));
        });
        container.querySelectorAll(".mg-h-btn").forEach((btn) => {
          btn.onclick = () => handleRolePick(btn.getAttribute("data-role"));
        });

        container.querySelectorAll(".mg-area-opt").forEach((btn) => {
          btn.onclick = () => {
            if (!locked || answered) return;
            const val = Number(btn.getAttribute("data-a-val"));
            const trap = btn.getAttribute("data-a-trap");
            if (val === area) {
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
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `✅ 計準面積！＋${gained} 分`, "emerald");
              }
              const formula =
                p.shape === "parallelogram"
                  ? `${p.base} × ${p.height} = ${area} ${unitSq}`
                  : p.shape === "obtuse_triangle"
                  ? `${p.base} × ${p.height} ÷ 2 = ${area} ${unitSq}`
                  : `(${p.top} + ${p.base}) × ${p.height} ÷ 2 = ${area} ${unitSq}`;
              setFeedback("ok", `🎉 完全正確！${formula}！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 680);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = "再檢查一次面積公式！";
              if (trap === "slant") msg = "你用咗斜邊嚟計！要用垂直高呀！";
              else if (trap === "div2") msg = p.shape === "parallelogram" ? "平行四邊形直接底 × 高，唔使除以 2！" : "三角形同梯形最後千祈記得「÷ 2」呀！";
              setFeedback("warn", `⚠️ ${msg}`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < HEIGHT_EXPLORE_LEVELS.length - 1) {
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
      if (activeSpotterCleanup) {
        activeSpotterCleanup();
        activeSpotterCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 2：🔄 面積反求藍圖室 (pa_reverse_blueprint)
     ========================================================================= */
  const REVERSE_EXPLORE_LEVELS = [
    { shape: "triangle", area: 84, knownLabel: "底 = 14 cm", askLabel: "高", needDouble: true, knownVal: 14, answer: 12, unit: "cm" },
    { shape: "parallelogram", area: 108, knownLabel: "高 = 9 cm", askLabel: "底", needDouble: false, knownVal: 9, answer: 12, unit: "cm" },
    { shape: "trapezium", area: 45, knownLabel: "上底 = 4 cm、高 = 6 cm", askLabel: "下底", needDouble: true, knownVal: 6, topVal: 4, answer: 11, unit: "cm" },
    { shape: "triangle", area: 60, knownLabel: "高 = 10 m", askLabel: "底", needDouble: true, knownVal: 10, answer: 12, unit: "m" },
    { shape: "parallelogram", area: 144, knownLabel: "底 = 16 cm", askLabel: "高", needDouble: false, knownVal: 16, answer: 9, unit: "cm" }
  ];

  let activeReverseCleanup = null;

  const reverseBlueprintGame = {
    gameId: "pa_reverse_blueprint",
    topicId: "p5_polygon_area",
    title: "面積反求藍圖室",
    badge: "逆向求底高",
    icon: "🔄",
    themeColor: "amber",
    shortDesc: "已知面積反求底或高！第一步揀啱「先 × 2」定「直接 ÷」，徹底打破忘乘 2 陷阱！",
    conceptTag: "已知面積反求底或高",

    mount(container, ctx) {
      if (activeReverseCleanup) activeReverseCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeReverseCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let p = null;
      let step1Done = false;
      let options = [];
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${REVERSE_EXPLORE_LEVELS.length} 關` : `已解 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= REVERSE_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 8);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("pa_reverse_blueprint", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "面積反求藍圖室 · 通關！" : "60 秒反求挑戰完成！",
          subtitle: `你成功破解咗 ${solvedCount} 張逆向建築藍圖！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：三角形／梯形反求底高第一步必先「× 2」；平行四邊形直接用「面積 ÷ 已知邊」！"
        });
      }

      function loadPuzzle() {
        p = ctx.mode === "explore" ? REVERSE_EXPLORE_LEVELS[stageIdx] : REVERSE_EXPLORE_LEVELS[Math.floor(Math.random() * REVERSE_EXPLORE_LEVELS.length)];
        const forgotDouble =
          p.shape === "triangle" ? p.area / p.knownVal : p.shape === "trapezium" ? p.area / p.knownVal - p.topVal : p.answer * 2;
        const map = new Map();
        map.set(String(p.answer), { val: p.answer, trap: null });
        if (Number.isInteger(forgotDouble) && forgotDouble > 0 && forgotDouble !== p.answer) {
          map.set(String(forgotDouble), { val: forgotDouble, trap: "double" });
        }
        [p.answer + 2, Math.max(1, p.answer - 2), p.answer + 4].forEach((v) => {
          if (map.size < 4 && !map.has(String(v))) map.set(String(v), { val: v, trap: "calc" });
        });
        options = shuffle(Array.from(map.values()).slice(0, 4));
        step1Done = false;
        answered = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgPaRevFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const shapeName = p.shape === "triangle" ? "三角形" : p.shape === "parallelogram" ? "平行四邊形" : "梯形";
        const hintStep =
          p.shape === "triangle"
            ? `${p.area} × 2 = ${p.area * 2} → ${p.area * 2} ÷ ${p.knownVal} = ?`
            : p.shape === "trapezium"
            ? `${p.area} × 2 = ${p.area * 2} → ${p.area * 2} ÷ ${p.knownVal} − ${p.topVal} = ?`
            : `${p.area} ÷ ${p.knownVal} = ?`;

        const optHtml = options
          .map((o) => {
            const isOk = answered && o.val === p.answer;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : step1Done
              ? "border-amber-200 bg-white hover:bg-amber-50 text-slate-900 btn-3d"
              : "border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed";
            return `
              <button type="button" data-r-val="${o.val}" data-r-trap="${o.trap || ""}" ${!step1Done || answered ? "disabled" : ""}
                class="mg-rev-opt option-btn rounded-2xl border-2 p-3.5 font-black text-lg transition ${cls}">
                <span translate="no" class="notranslate">${o.val} ${p.unit}</span>
              </button>`;
          })
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < REVERSE_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 space-y-2 text-center">
              <div class="text-xs font-black text-amber-800">🔄 面積反求藍圖室 · ${shapeName}</div>
              <div class="text-base sm:text-lg font-black text-slate-900">
                面積 ＝ <span translate="no" class="notranslate text-amber-700">${p.area} ${p.unit}²</span>｜已知 ${p.knownLabel}
              </div>
              <div class="text-sm font-black text-indigo-900">求未知的「${p.askLabel}」：</div>
              ${
                step1Done
                  ? `<div class="inline-block px-4 py-2 rounded-2xl bg-white border-2 border-emerald-400 font-black text-sm sm:text-base text-emerald-900" translate="no">${hintStep}</div>`
                  : `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                       <button type="button" id="mgStratDouble" class="px-4 py-3 rounded-2xl bg-white hover:bg-amber-100 border-2 border-amber-400 text-amber-950 font-black text-sm btn-3d">⚡ 先 × 2 還原雙倍面積</button>
                       <button type="button" id="mgStratDirect" class="px-4 py-3 rounded-2xl bg-white hover:bg-indigo-100 border-2 border-indigo-400 text-indigo-950 font-black text-sm btn-3d">📐 直接用面積 ÷ 已知邊</button>
                     </div>`
              }
            </div>

            <div class="grid grid-cols-2 gap-3">${optHtml}</div>
            <div id="mgPaRevFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        const dBtn = container.querySelector("#mgStratDouble");
        const rBtn = container.querySelector("#mgStratDirect");
        if (dBtn) {
          dBtn.onclick = () => {
            if (p.needDouble) {
              step1Done = true;
              ctx.playTone("magic");
              if (ctx.vfx) ctx.vfx.floatText(`⚡ 先 × 2 ＝ ${p.area * 2}！`, "gold");
              render();
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback("warn", "⚠️ 平行四邊形公式冇「÷ 2」，所以反求時唔使乘 2，直接除就可以啦！");
            }
          };
        }
        if (rBtn) {
          rBtn.onclick = () => {
            if (!p.needDouble) {
              step1Done = true;
              ctx.playTone("magic");
              if (ctx.vfx) ctx.vfx.floatText("📐 直接除以已知邊！", "indigo");
              render();
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback("warn", `⚠️ ${shapeName}計面積時曾經「÷ 2」，所以逆向反求第一步一定要先「× 2」！`);
            }
          };
        }

        container.querySelectorAll(".mg-rev-opt").forEach((btn) => {
          btn.onclick = () => {
            if (!step1Done || answered) return;
            const val = Number(btn.getAttribute("data-r-val"));
            const trap = btn.getAttribute("data-r-trap");
            if (val === p.answer) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 110 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 48, ["#F59E0B", "#10B981", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🔄 反求成功！＋${gained} 分`, "gold");
              }
              setFeedback("ok", `🎉 完美解答！${p.askLabel} ＝ ${p.answer} ${p.unit}！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 680);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              setFeedback("warn", trap === "double" ? "⚠️ 記得要同「× 2」後嘅雙倍面積運算呀！" : "⚠️ 再覆核一次除數／減數步驟！");
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < REVERSE_EXPLORE_LEVELS.length - 1) {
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
      if (activeReverseCleanup) {
        activeReverseCleanup();
        activeReverseCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 3：✂️ L 形分割填補工坊 (pa_lshape_cutter)
     ========================================================================= */
  const LSHAPE_EXPLORE_LEVELS = [
    { kind: "lshape", outerW: 12, outerH: 10, cutW: 5, cutH: 4, unit: "cm", answer: 100, trap: 120 },
    { kind: "cutout", outerW: 16, outerH: 10, holeB: 6, holeH: 4, unit: "m", answer: 148, trap: 136 },
    { kind: "lshape", outerW: 10, outerH: 8, cutW: 4, cutH: 3, unit: "cm", answer: 68, trap: 80 },
    { kind: "cutout", outerW: 14, outerH: 9, holeB: 8, holeH: 5, unit: "m", answer: 106, trap: 86 },
    { kind: "lshape", outerW: 15, outerH: 12, cutW: 6, cutH: 5, unit: "cm", answer: 150, trap: 180 }
  ];

  function renderLShapeSVG(p, viewMode) {
    if (p.kind === "cutout") {
      return `
        <svg viewBox="0 0 360 190" class="w-full max-w-md mx-auto h-auto block">
          <rect x="60" y="25" width="240" height="140" rx="4" fill="#D1FAE5" stroke="#047857" stroke-width="3" />
          <polygon points="135,120 225,120 180,60" fill="${viewMode === "fill" ? "#FECACA" : "#FFFFFF"}" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="${viewMode === "fill" ? "5 3" : "none"}" />
          <text x="180" y="182" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">長方形：${p.outerW} ${p.unit} × ${p.outerH} ${p.unit}</text>
          <text x="180" y="138" text-anchor="middle" font-size="12" font-weight="900" fill="#991B1B">挖空三角形：底 ${p.holeB}、高 ${p.holeH}</text>
        </svg>`;
    }
    const leftW = p.outerW - p.cutW;
    const botH = p.outerH - p.cutH;
    const px = 70;
    const py = 25;
    const scX = 220 / p.outerW;
    const scY = 135 / p.outerH;
    const W = p.outerW * scX;
    const H = p.outerH * scY;
    const cW = p.cutW * scX;
    const cH = p.cutH * scY;
    let overlay = "";
    if (viewMode === "horiz") {
      overlay = `
        <rect x="${px}" y="${py}" width="${W - cW}" height="${cH}" fill="#BFDBFE" opacity="0.7" />
        <rect x="${px}" y="${py + cH}" width="${W}" height="${H - cH}" fill="#FDE68A" opacity="0.7" />
        <line x1="${px}" y1="${py + cH}" x2="${px + W - cW}" y2="${py + cH}" stroke="#1D4ED8" stroke-width="3" stroke-dasharray="6 4" />
        <text x="${px + (W - cW) / 2}" y="${py + cH / 2 + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#1E3A8A">${leftW}×${p.cutH}</text>
        <text x="${px + W / 2}" y="${py + cH + (H - cH) / 2 + 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#92400E">${p.outerW}×${botH}</text>`;
    } else if (viewMode === "vert") {
      overlay = `
        <rect x="${px}" y="${py}" width="${W - cW}" height="${H}" fill="#BBF7D0" opacity="0.7" />
        <rect x="${px + W - cW}" y="${py + cH}" width="${cW}" height="${H - cH}" fill="#DDD6FE" opacity="0.7" />
        <line x1="${px + W - cW}" y1="${py + cH}" x2="${px + W - cW}" y2="${py + H}" stroke="#047857" stroke-width="3" stroke-dasharray="6 4" />
        <text x="${px + (W - cW) / 2}" y="${py + H / 2 + 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#065F46">${leftW}×${p.outerH}</text>
        <text x="${px + W - cW / 2}" y="${py + cH + (H - cH) / 2 + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#5B21B6">${p.cutW}×${botH}</text>`;
    } else if (viewMode === "fill") {
      overlay = `
        <rect x="${px + W - cW}" y="${py}" width="${cW}" height="${cH}" fill="#FECACA" opacity="0.85" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="5 3" />
        <text x="${px + W - cW / 2}" y="${py + cH / 2 + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#991B1B">−(${p.cutW}×${p.cutH})</text>`;
    }
    return `
      <svg viewBox="0 0 360 190" class="w-full max-w-md mx-auto h-auto block">
        <polygon points="${px},${py} ${px + W - cW},${py} ${px + W - cW},${py + cH} ${px + W},${py + cH} ${px + W},${py + H} ${px},${py + H}" fill="#EEF2FF" stroke="#4338CA" stroke-width="3" />
        ${overlay}
        <text x="${px - 10}" y="${py + H / 2 + 4}" text-anchor="end" font-size="12" font-weight="900" fill="#1E293B">${p.outerH}${p.unit}</text>
        <text x="${px + W / 2}" y="${py + H + 20}" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">總闊 ${p.outerW}${p.unit}</text>
        <text x="${px + W - cW / 2}" y="${py - 7}" text-anchor="middle" font-size="11" font-weight="900" fill="#DC2626">缺口 ${p.cutW}×${p.cutH}</text>
      </svg>`;
  }

  let activeCutterCleanup = null;

  const lshapeCutterGame = {
    gameId: "pa_lshape_cutter",
    topicId: "p5_polygon_area",
    title: "L 形分割填補工坊",
    badge: "分割與填補",
    icon: "✂️",
    themeColor: "indigo",
    shortDesc: "一鍵切換橫切、豎切同大框填補法視圖，拆解複合多邊形面積毫無難度！",
    conceptTag: "複合多邊形面積",

    mount(container, ctx) {
      if (activeCutterCleanup) activeCutterCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeCutterCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let p = null;
      let viewMode = "fill";
      let options = [];
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${LSHAPE_EXPLORE_LEVELS.length} 關` : `已解 ${solvedCount} 圖`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= LSHAPE_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 35 : Math.min(55, solvedCount * 10);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("pa_lshape_cutter", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "L 形分割填補工坊 · 通關！" : "60 秒工坊挑戰完成！",
          subtitle: `你成功破解咗 ${solvedCount} 道複合圖形面積！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：不規則多邊形兩大絕招——「分割法」加起來，「填補法」大框減缺口！"
        });
      }

      function loadPuzzle() {
        p = ctx.mode === "explore" ? LSHAPE_EXPLORE_LEVELS[stageIdx] : LSHAPE_EXPLORE_LEVELS[Math.floor(Math.random() * LSHAPE_EXPLORE_LEVELS.length)];
        viewMode = "fill";
        const map = new Map();
        map.set(String(p.answer), { val: p.answer, trap: null });
        if (p.trap !== p.answer) map.set(String(p.trap), { val: p.trap, trap: "cut" });
        [p.answer + 10, Math.max(10, p.answer - 10), p.answer + 24].forEach((v) => {
          if (map.size < 4 && !map.has(String(v))) map.set(String(v), { val: v, trap: "calc" });
        });
        options = shuffle(Array.from(map.values()).slice(0, 4));
        answered = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgPaCutFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const unitSq = `${p.unit}²`;
        const togglesHtml =
          p.kind === "lshape"
            ? `<div class="flex items-center justify-center gap-2 flex-wrap">
                 <button type="button" data-vm="fill" class="mg-vm-btn px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-black ${viewMode === "fill" ? "bg-rose-100 border-rose-500 text-rose-900" : "bg-white border-slate-200 text-slate-700"}">🧱 大框填補法</button>
                 <button type="button" data-vm="horiz" class="mg-vm-btn px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-black ${viewMode === "horiz" ? "bg-amber-100 border-amber-500 text-amber-900" : "bg-white border-slate-200 text-slate-700"}">✂️ 橫切分割法</button>
                 <button type="button" data-vm="vert" class="mg-vm-btn px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-black ${viewMode === "vert" ? "bg-emerald-100 border-emerald-500 text-emerald-900" : "bg-white border-slate-200 text-slate-700"}">✂️ 豎切分割法</button>
               </div>`
            : `<div class="text-xs font-black text-emerald-700 text-center">🧱 填補／挖空提示：總面積 ＝ 大長方形 − 白色三角形</div>`;

        const optHtml = options
          .map((o) => {
            const isOk = answered && o.val === p.answer;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : "border-indigo-200 bg-white hover:bg-indigo-50 text-slate-900 btn-3d";
            return `
              <button type="button" data-c-val="${o.val}" data-c-trap="${o.trap || ""}" ${answered ? "disabled" : ""}
                class="mg-cut-opt option-btn rounded-2xl border-2 p-3.5 font-black text-lg transition ${cls}">
                <span translate="no" class="notranslate">${o.val} ${unitSq}</span>
              </button>`;
          })
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < LSHAPE_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 space-y-1">
              <div class="text-xs font-black text-indigo-700">✂️ L 形分割填補工坊 · ${p.kind === "lshape" ? "自由切換視圖" : "挖空草地計算"}</div>
              <div class="text-sm sm:text-base font-black text-slate-900">${p.kind === "lshape" ? "點擊切換切割／填補視圖，找出這個多邊形的總面積：" : "大長方形草地中間挖空一個三角形水池，計算剩餘草地面積："}</div>
            </div>

            <div class="bg-white rounded-2xl border-2 border-slate-200 p-3 space-y-3">
              ${togglesHtml}
              ${renderLShapeSVG(p, viewMode)}
            </div>

            <div class="grid grid-cols-2 gap-3">${optHtml}</div>
            <div id="mgPaCutFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-vm-btn").forEach((btn) => {
          btn.onclick = () => {
            viewMode = btn.getAttribute("data-vm");
            ctx.playTone("pop");
            render();
          };
        });

        container.querySelectorAll(".mg-cut-opt").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const val = Number(btn.getAttribute("data-c-val"));
            const trap = btn.getAttribute("data-c-trap");
            if (val === p.answer) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 120 + (combo >= 2 ? combo * 25 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 48, ["#6366F1", "#10B981", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `✂️ 計算滿分！＋${gained} 分`, "indigo");
              }
              const exp =
                p.kind === "lshape"
                  ? `(${p.outerW} × ${p.outerH}) − (${p.cutW} × ${p.cutH}) = ${p.answer} ${unitSq}`
                  : `(${p.outerW} × ${p.outerH}) − (${p.holeB} × ${p.holeH} ÷ 2) = ${p.answer} ${unitSq}`;
              setFeedback("ok", `🎉 答啱啦！${exp}！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 700);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              setFeedback(
                "warn",
                trap === "cut"
                  ? p.kind === "lshape"
                    ? "⚠️ 唔好忘記減走右上角缺口嘅面積呀！"
                    : "⚠️ 三角形水池面積記得要「÷ 2」先好減！"
                  : "⚠️ 試下切換「大框填補法」再覆核一次算式！"
              );
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < LSHAPE_EXPLORE_LEVELS.length - 1) {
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
      if (activeCutterCleanup) {
        activeCutterCleanup();
        activeCutterCleanup = null;
      }
    }
  };

  window.P5MiniGames.registerTopicGames("p5_polygon_area", [
    heightSpotterGame,
    reverseBlueprintGame,
    lshapeCutterGame
  ]);
})();
