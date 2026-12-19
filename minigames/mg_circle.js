/* =========================================================================
   P5-Math-Quest 小遊戲卡帶：圓 (p5_circle · 5S1)
   1. cir_parts_scanner  — 🎯 圓心半徑雷達站（圓心、半徑、直徑與弦辨識）
   2. cir_compass_studio — 🧭 魔法圓規畫圓台（圓規張開半徑與直徑 ÷ 2）
   3. cir_chain_puzzle   — 🔗 多圓連鎖推理坊（等圓並排、長方形剪最大圓、外切圓心距）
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
     小遊戲 1：🎯 圓心半徑雷達站 (cir_parts_scanner)
     ========================================================================= */
  const PARTS_EXPLORE_LEVELS = [
    {
      taskType: "pick",
      prompt: "請點選出這個圓的「半徑」（由圓心 O 連去圓周）：",
      targetId: "r1",
      explain: "OA 一端在圓心 O、另一端剛剛好在圓周上，係標準「半徑」！",
      segments: [
        { id: "r1", label: "OA", x1: 160, y1: 105, x2: 236, y2: 105, role: "radius", color: "#2563EB", wrongHint: "" },
        { id: "c1", label: "BC", x1: 99, y1: 59, x2: 221, y2: 59, role: "chord", color: "#F59E0B", wrongHint: "BC 兩端在圓周上，但無經過圓心 O，佢只係弦，唔係半徑！" },
        { id: "s1", label: "OD", x1: 160, y1: 105, x2: 120, y2: 72, role: "incomplete", color: "#8B5CF6", wrongHint: "OD 由圓心 O 出發，但未去到圓周就停咗，唔係半徑！" },
        { id: "c2", label: "EF", x1: 99, y1: 151, x2: 221, y2: 151, role: "chord", color: "#EC4899", wrongHint: "EF 無經過圓心 O，只係圓內一條弦！" }
      ]
    },
    {
      taskType: "pick",
      prompt: "請點選出真正的「直徑」（經過圓心 O 且兩端在圓周上）：",
      targetId: "d1",
      explain: "PQ 兩端都在圓周上而且正正穿過圓心 O，係標準「直徑」！",
      segments: [
        { id: "d1", label: "PQ", x1: 84, y1: 105, x2: 236, y2: 105, role: "diameter", color: "#0D9488", wrongHint: "" },
        { id: "c1", label: "AB", x1: 94, y1: 68, x2: 226, y2: 68, role: "chord", color: "#F59E0B", wrongHint: "AB 雖然睇落好長，但無經過圓心 O，佢只係弦，唔係直徑！" },
        { id: "r1", label: "OC", x1: 160, y1: 105, x2: 160, y2: 181, role: "radius", color: "#2563EB", wrongHint: "OC 只係由圓心連去圓周，佢係「半徑」唔係「直徑」呀！" },
        { id: "s1", label: "DE", x1: 112, y1: 158, x2: 215, y2: 145, role: "incomplete", color: "#8B5CF6", wrongHint: "DE 既無經過圓心，端點亦未齊在圓周上，唔係直徑！" }
      ]
    },
    {
      taskType: "pick",
      prompt: "假直徑陷阱！邊一條先係真正穿過圓心 O 嘅「直徑」？",
      targetId: "d2",
      explain: "MN 斜穿圓心 O 並連接圓周兩點，就算唔係打橫打直一樣係「直徑」！",
      segments: [
        { id: "d2", label: "MN", x1: 106, y1: 51, x2: 214, y2: 159, role: "diameter", color: "#059669", wrongHint: "" },
        { id: "c1", label: "XY", x1: 89, y1: 79, x2: 231, y2: 79, role: "chord", color: "#EF4444", wrongHint: "XY 係假直徑！無穿過圓心 O 就唔可以叫直徑！" },
        { id: "c2", label: "KL", x1: 89, y1: 131, x2: 231, y2: 131, role: "chord", color: "#F59E0B", wrongHint: "KL 只差少少經過 O 點，但只要無經過 O 點都只係弦！" },
        { id: "r1", label: "OR", x1: 160, y1: 105, x2: 160, y2: 29, role: "radius", color: "#2563EB", wrongHint: "OR 只有圓心至圓周，係「半徑」，直徑要穿過圓心連兩邊圓周！" }
      ]
    },
    {
      taskType: "equalRadius",
      knownLabel: "OA = 6 cm",
      askLabel: "另一條半徑 OB 長多少？",
      answer: "6 cm",
      options: ["6 cm", "12 cm", "3 cm", "9 cm"],
      explain: "同一個圓入面，所有半徑嘅長度都完全相等，所以 OB ＝ OA ＝ 6 cm！",
      radiusVal: 6
    },
    {
      taskType: "pick",
      prompt: "最後一關！邊一條既唔係半徑、亦唔係直徑，只係一條「弦」？",
      targetId: "c1",
      explain: "GH 兩端在圓周上但無經過圓心 O，佢只係一條「弦」！",
      segments: [
        { id: "r1", label: "OA", x1: 160, y1: 105, x2: 236, y2: 105, role: "radius", color: "#2563EB", wrongHint: "OA 由圓心 O 連去圓周，係「半徑」呀！" },
        { id: "d1", label: "PQ", x1: 160, y1: 29, x2: 160, y2: 181, role: "diameter", color: "#0D9488", wrongHint: "PQ 穿過圓心 O 連接圓周兩點，係「直徑」呀！" },
        { id: "c1", label: "GH", x1: 104, y1: 54, x2: 216, y2: 54, role: "chord", color: "#D97706", wrongHint: "" },
        { id: "r2", label: "OB", x1: 160, y1: 105, x2: 99, y2: 151, role: "radius", color: "#6366F1", wrongHint: "OB 一端係圓心 O、另一端喺圓周上，一樣係「半徑」！" }
      ]
    }
  ];

  function generatePartsArcadePuzzle() {
    if (Math.random() < 0.35) {
      const r = Math.floor(Math.random() * 8) + 4;
      return {
        taskType: "equalRadius",
        knownLabel: `OA = ${r} cm`,
        askLabel: "同圓內另一條半徑 OB 長多少？",
        answer: `${r} cm`,
        options: shuffle([`${r} cm`, `${r * 2} cm`, `${r + 2} cm`, `${Math.max(1, r - 1)} cm`]),
        explain: `同一個圓內所有半徑都相等，OB ＝ OA ＝ ${r} cm！`,
        radiusVal: r
      };
    }
    const base = PARTS_EXPLORE_LEVELS.filter((x) => x.taskType === "pick");
    return base[Math.floor(Math.random() * base.length)];
  }

  function renderCirclePartsSVG(p, solved, highlightedId) {
    let segsHtml = "";
    if (p.taskType === "equalRadius") {
      segsHtml = `
        <line x1="160" y1="105" x2="236" y2="105" stroke="#2563EB" stroke-width="4" class="${solved ? "mg-circle-trace" : ""}" />
        <line x1="160" y1="105" x2="106" y2="51" stroke="#059669" stroke-width="4" class="${solved ? "mg-circle-trace" : ""}" />
        <circle cx="236" cy="105" r="4.5" fill="#2563EB" />
        <circle cx="106" cy="51" r="4.5" fill="#059669" />
        <text x="198" y="96" text-anchor="middle" font-size="12" font-weight="900" fill="#1D4ED8">OA = ${p.radiusVal} cm</text>
        <text x="116" y="83" text-anchor="end" font-size="12" font-weight="900" fill="#047857">OB = ?</text>
      `;
    } else {
      segsHtml = p.segments
        .map((s) => {
          const isHit = solved && s.id === p.targetId;
          const isHi = highlightedId === s.id;
          const mx = (s.x1 + s.x2) / 2;
          const my = (s.y1 + s.y2) / 2;
          const lblY = s.role === "diameter" && Math.abs(s.y1 - s.y2) < 4 ? my + 18 : my - 8;
          return `
            <g class="cursor-pointer mg-cir-seg" data-seg-id="${s.id}">
              <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${isHit ? "#10B981" : s.color}" stroke-width="${isHit || isHi ? 6 : 4}" stroke-linecap="round" class="${isHit ? "mg-circle-trace" : ""}" />
              <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="transparent" stroke-width="26" />
              <circle cx="${s.x1}" cy="${s.y1}" r="3.5" fill="${s.color}" />
              <circle cx="${s.x2}" cy="${s.y2}" r="3.5" fill="${s.color}" />
              <rect x="${mx - 16}" y="${lblY - 12}" width="32" height="17" rx="5" fill="rgba(255,255,255,0.92)" stroke="${isHit ? "#10B981" : s.color}" stroke-width="1.5" />
              <text x="${mx}" y="${lblY + 1}" text-anchor="middle" font-size="11" font-weight="900" fill="#0F172A">${s.label}</text>
            </g>`;
        })
        .join("");
    }
    return `
      <svg viewBox="0 0 320 210" class="w-full max-w-sm mx-auto h-auto block" style="user-select:none">
        <circle cx="160" cy="105" r="76" fill="#F0FDFA" stroke="#0F766E" stroke-width="3" class="${solved ? "mg-circle-trace" : ""}" />
        ${segsHtml}
        <circle cx="160" cy="105" r="5" fill="#0F172A" />
        <text x="168" y="121" font-size="13" font-weight="900" fill="#0F172A">O</text>
      </svg>`;
  }

  let activePartsCleanup = null;

  const partsScannerGame = {
    gameId: "cir_parts_scanner",
    topicId: "p5_circle",
    title: "圓心半徑雷達站",
    badge: "認清部件",
    icon: "🎯",
    themeColor: "emerald",
    shortDesc: "點選圓心 O、半徑、直徑同非直徑弦，一眼睇穿假直徑陷阱！",
    conceptTag: "圓心、半徑與直徑辨識",

    mount(container, ctx) {
      if (activePartsCleanup) activePartsCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activePartsCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let p = null;
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${PARTS_EXPLORE_LEVELS.length} 關` : `已掃 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= PARTS_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 8);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("cir_parts_scanner", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "圓心半徑雷達站 · 通關！" : "60 秒認圓挑戰完成！",
          subtitle: `你成功辨識咗 ${solvedCount} 道圓形部件挑戰！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：半徑由圓心連去圓周；直徑必須穿過圓心 O 且兩端在圓周上！"
        });
      }

      function loadPuzzle() {
        p = ctx.mode === "explore" ? PARTS_EXPLORE_LEVELS[stageIdx] : generatePartsArcadePuzzle();
        answered = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgCirPartsFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function handleSegPick(segId) {
        if (answered || p.taskType !== "pick") return;
        const seg = p.segments.find((s) => s.id === segId);
        if (!seg) return;
        if (segId === p.targetId) {
          answered = true;
          solvedCount++;
          combo++;
          const gained = 100 + (combo >= 2 ? combo * 20 : 0);
          score += gained;
          ctx.playTone(combo >= 2 ? "crit" : "win");
          syncHud();
          render();
          if (ctx.vfx) {
            ctx.vfx.burst(50, 46, ["#10B981", "#38BDF8", "#FACC15"], combo >= 2 ? 14 : 10);
            ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🎯 鎖定 ${seg.label}！＋${gained} 分`, "emerald");
          }
          setFeedback("ok", `🎉 答啱啦！${ctx.escapeHtml(p.explain)}`);
          if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 650);
        } else {
          ctx.playTone("wrong");
          combo = 0;
          syncHud();
          if (ctx.vfx) ctx.vfx.shakeStage();
          setFeedback("warn", `⚠️ ${ctx.escapeHtml(seg.wrongHint || "再睇清楚條線段有冇經過圓心 O 同連到圓周！")}`);
        }
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const btnHtml =
          p.taskType === "pick"
            ? `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                 ${shuffle(p.segments)
                   .map(
                     (s) => `
                   <button type="button" data-seg-btn="${s.id}" ${answered ? "disabled" : ""}
                     class="mg-cir-btn option-btn rounded-2xl border-2 p-3 font-black text-base transition ${
                       answered && s.id === p.targetId
                         ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                         : "border-emerald-200 bg-white hover:bg-emerald-50 text-slate-900 btn-3d"
                     }">
                     <span class="inline-block mr-1" style="width:10px;height:10px;border-radius:99px;background:${s.color};"></span>
                     線段 ${s.label}
                   </button>`
                   )
                   .join("")}
               </div>`
            : `<div class="grid grid-cols-2 gap-3">
                 ${p.options
                   .map(
                     (opt) => `
                   <button type="button" data-er-opt="${ctx.escapeHtml(opt)}" ${answered ? "disabled" : ""}
                     class="mg-er-btn option-btn rounded-2xl border-2 p-3.5 font-black text-lg transition ${
                       answered && opt === p.answer
                         ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                         : "border-emerald-200 bg-white hover:bg-emerald-50 text-slate-900 btn-3d"
                     }">
                     <span translate="no" class="notranslate">${ctx.escapeHtml(opt)}</span>
                   </button>`
                   )
                   .join("")}
               </div>`;

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < PARTS_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 space-y-1">
              <div class="text-xs font-black text-emerald-700">🎯 圓心半徑雷達站 · ${p.taskType === "pick" ? "可點圖或點下方按鈕" : "同圓半徑性質"}</div>
              <div class="text-sm sm:text-base font-black text-slate-900">${ctx.escapeHtml(p.taskType === "pick" ? p.prompt : `已知同一個圓中 ${p.knownLabel}，${p.askLabel}`)}</div>
            </div>

            <div class="bg-white rounded-2xl border-2 border-slate-200 p-3">
              ${renderCirclePartsSVG(p, answered, null)}
            </div>

            ${btnHtml}
            <div id="mgCirPartsFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-cir-seg").forEach((el) => {
          el.addEventListener("click", () => handleSegPick(el.getAttribute("data-seg-id")));
        });
        container.querySelectorAll(".mg-cir-btn").forEach((btn) => {
          btn.onclick = () => handleSegPick(btn.getAttribute("data-seg-btn"));
        });
        container.querySelectorAll(".mg-er-btn").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const val = btn.getAttribute("data-er-opt");
            if (val === p.answer) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 46, ["#10B981", "#38BDF8", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `✅ 半徑相等！＋${gained} 分`, "emerald");
              }
              setFeedback("ok", `🎉 完全正確！${ctx.escapeHtml(p.explain)}`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 650);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              setFeedback("warn", "⚠️ 同一個圓嘅所有半徑長度都一樣！唔使乘 2 或除 2 呀！");
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < PARTS_EXPLORE_LEVELS.length - 1) {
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
      if (activePartsCleanup) {
        activePartsCleanup();
        activePartsCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 2：🧭 魔法圓規畫圓台 (cir_compass_studio)
     ========================================================================= */
  const COMPASS_EXPLORE_LEVELS = [
    { spec: "畫出一個「直徑 10 cm」的圓", targetR: 5, initR: 3, hint: "圓規張開係半徑，直徑 10 ÷ 2 = 5 cm！" },
    { spec: "畫出一個「半徑 4 cm」的圓", targetR: 4, initR: 6, hint: "題目直接畀半徑 4 cm，圓規就開 4 cm！" },
    { spec: "喺長 14 cm、闊 10 cm 長方形內畫出「最大嘅圓」", targetR: 5, initR: 7, hint: "最大圓直徑＝較短邊 10 cm，所以圓規要開 10 ÷ 2 = 5 cm！" },
    { spec: "畫出一個「直徑 16 cm」的圓", targetR: 8, initR: 4, hint: "直徑 16 cm → 半徑 16 ÷ 2 = 8 cm！" },
    { spec: "畫出一個「直徑 12 cm」的圓", targetR: 6, initR: 2, hint: "直徑 12 cm → 半徑 12 ÷ 2 = 6 cm！" }
  ];

  function generateCompassArcadeLevel() {
    const r = Math.floor(Math.random() * 6) + 2; // 2..7
    const useDiam = Math.random() < 0.7;
    return {
      spec: useDiam ? `畫出一個「直徑 ${r * 2} cm」的圓` : `畫出一個「半徑 ${r} cm」的圓`,
      targetR: r,
      initR: r === 4 ? 6 : 4,
      hint: useDiam ? `直徑 ${r * 2} cm ÷ 2 ＝ 半徑 ${r} cm！` : `半徑直接開 ${r} cm！`
    };
  }

  let activeCompassCleanup = null;

  const compassStudioGame = {
    gameId: "cir_compass_studio",
    topicId: "p5_circle",
    title: "魔法圓規畫圓台",
    badge: "d = 2r",
    icon: "🧭",
    themeColor: "amber",
    shortDesc: "親手調較圓規兩腳距離（半徑）旋轉畫圓，徹底分清 d = 2r 與半徑換算！",
    conceptTag: "圓規張開半徑與直徑換算",

    mount(container, ctx) {
      if (activeCompassCleanup) activeCompassCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeCompassCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let p = null;
      let spread = 3;
      let drawn = false;
      let verified = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${COMPASS_EXPLORE_LEVELS.length} 關` : `已畫 ${solvedCount} 圓`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= COMPASS_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 30 : Math.min(50, solvedCount * 8);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("cir_compass_studio", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "魔法圓規畫圓台 · 通關！" : "60 秒畫圓挑戰完成！",
          subtitle: `你成功畫準咗 ${solvedCount} 個標準圓形！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：圓規兩腳張開嘅距離永遠係「半徑」，見到直徑記得先除以 2！"
        });
      }

      function loadPuzzle() {
        p = ctx.mode === "explore" ? COMPASS_EXPLORE_LEVELS[stageIdx] : generateCompassArcadeLevel();
        spread = p.initR;
        drawn = false;
        verified = false;
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgCirCompFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function renderCompassSVG() {
        const cx = 160;
        const cy = 100;
        const pxPerCm = 9.5;
        const curRpx = spread * pxPerCm;
        const tgtRpx = p.targetR * pxPerCm;
        const circleColor = verified ? "#10B981" : drawn ? "#EF4444" : "#F59E0B";
        return `
          <svg viewBox="0 0 320 205" class="w-full max-w-md mx-auto h-auto block" style="user-select:none">
            <circle cx="${cx}" cy="${cy}" r="${tgtRpx}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 5" />
            ${
              drawn
                ? `<circle cx="${cx}" cy="${cy}" r="${curRpx}" fill="${verified ? "rgba(16,185,129,0.14)" : "rgba(239,68,68,0.10)"}" stroke="${circleColor}" stroke-width="3.5" class="mg-compass-sweep" />`
                : `<circle cx="${cx}" cy="${cy}" r="${curRpx}" fill="rgba(245,158,11,0.08)" stroke="#F59E0B" stroke-width="2.5" stroke-dasharray="4 3" />`
            }
            <line x1="${cx}" y1="${cy}" x2="${cx + curRpx}" y2="${cy}" stroke="#0F172A" stroke-width="3" />
            <circle cx="${cx}" cy="${cy}" r="5" fill="#0F172A" />
            <circle cx="${cx + curRpx}" cy="${cy}" r="5" fill="${circleColor}" stroke="#0F172A" stroke-width="1.5" />
            <text x="${cx + curRpx / 2}" y="${cy - 8}" text-anchor="middle" font-size="12" font-weight="900" fill="#0F172A">r = ${spread} cm</text>
            <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="11" font-weight="900" fill="#334155">O</text>
            <line x1="65" y1="188" x2="255" y2="188" stroke="#64748B" stroke-width="2" />
            <text x="160" y="201" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">虛線圈為目標大小 · 目前圓規張開：${spread} cm（對應直徑 ${spread * 2} cm）</text>
          </svg>`;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const quickPills = [2, 3, 4, 5, 6, 7, 8]
          .map(
            (v) =>
              `<button type="button" data-q-r="${v}" ${verified ? "disabled" : ""}
                 class="mg-comp-pill rounded-xl border-2 font-black text-xs sm:text-sm transition ${
                   spread === v ? "bg-amber-500 border-amber-600 text-white" : "bg-white border-amber-200 text-slate-700 hover:bg-amber-50"
                 }" style="min-width:44px;min-height:44px;">${v}</button>`
          )
          .join("");

        const nextBtnHtml =
          ctx.mode === "explore" && verified
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < COMPASS_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 space-y-1 text-center">
              <div class="text-xs font-black text-amber-800">🧭 魔法圓規畫圓台 · 記住圓規張開係「半徑」</div>
              <div class="text-base sm:text-lg font-black text-slate-900">目標：${ctx.escapeHtml(p.spec)}</div>
            </div>

            <div class="bg-white rounded-2xl border-2 ${verified ? "border-emerald-400" : "border-slate-200"} p-3 space-y-3">
              ${renderCompassSVG()}
              <div class="flex items-center justify-center gap-3 flex-wrap">
                <button type="button" id="mgCompMinus" ${verified ? "disabled" : ""}
                  class="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-black text-base btn-3d disabled:opacity-50">− 1 cm</button>
                <div class="px-4 py-2 rounded-2xl bg-amber-50 border-2 border-amber-300 text-center min-w-[160px]">
                  <div class="text-lg font-black text-amber-950" translate="no">張開 ${spread} cm</div>
                  <div class="text-[11px] font-bold text-amber-700" translate="no">畫出直徑 ${spread * 2} cm</div>
                </div>
                <button type="button" id="mgCompPlus" ${verified ? "disabled" : ""}
                  class="px-5 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-400 text-amber-950 font-black text-base btn-3d disabled:opacity-50">+ 1 cm</button>
              </div>
              <div class="flex items-center justify-center gap-1.5 flex-wrap">${quickPills}</div>
              <div class="text-center pt-1">
                <button type="button" id="mgCompDraw" ${verified ? "disabled" : ""}
                  class="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm sm:text-base btn-3d disabled:opacity-50">
                  🧭 旋轉畫圓
                </button>
              </div>
            </div>

            <div id="mgCirCompFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelector("#mgCompMinus").onclick = () => {
          if (verified) return;
          spread = Math.max(1, spread - 1);
          drawn = false;
          ctx.playTone("pop");
          render();
        };
        container.querySelector("#mgCompPlus").onclick = () => {
          if (verified) return;
          spread = Math.min(9, spread + 1);
          drawn = false;
          ctx.playTone("pop");
          render();
        };
        container.querySelectorAll(".mg-comp-pill").forEach((btn) => {
          btn.onclick = () => {
            if (verified) return;
            spread = Number(btn.getAttribute("data-q-r"));
            drawn = false;
            ctx.playTone("pop");
            render();
          };
        });
        container.querySelector("#mgCompDraw").onclick = () => {
          if (verified) return;
          drawn = true;
          if (spread === p.targetR) {
            verified = true;
            solvedCount++;
            combo++;
            const gained = 110 + (combo >= 2 ? combo * 20 : 0);
            score += gained;
            ctx.playTone(combo >= 2 ? "crit" : "win");
            syncHud();
            render();
            if (ctx.vfx) {
              ctx.vfx.burst(50, 46, ["#F59E0B", "#10B981", "#FACC15"], combo >= 2 ? 14 : 10);
              ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🧭 畫得超圓！＋${gained} 分`, "gold");
            }
            setFeedback("ok", `🎉 完美！${ctx.escapeHtml(p.hint)}`);
            if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 700);
          } else {
            ctx.playTone("wrong");
            combo = 0;
            syncHud();
            render();
            if (ctx.vfx) ctx.vfx.shakeStage();
            const msg =
              spread === p.targetR * 2
                ? `中陷阱啦！圓規張開 ${spread} cm 會畫出直徑 ${spread * 2} cm 嘅大圓！記住「圓規張開距離係半徑，直徑要先 ÷ 2」！`
                : `目前半徑 ${spread} cm（${spread > p.targetR ? "畫得太大" : "畫得太細"}），再試下調整至啱啱貼合虛線圈！`;
            setFeedback("warn", `⚠️ ${msg}`);
          }
        };

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < COMPASS_EXPLORE_LEVELS.length - 1) {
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
      if (activeCompassCleanup) {
        activeCompassCleanup();
        activeCompassCleanup = null;
      }
    }
  };

  /* =========================================================================
     小遊戲 3：🔗 多圓連鎖推理坊 (cir_chain_puzzle)
     ========================================================================= */
  const CHAIN_EXPLORE_LEVELS = [
    {
      taskType: "row",
      count: 3,
      totalLen: 24,
      ask: "radius",
      answer: 4,
      trap: 8,
      prompt: "3 個大小相同嘅圓緊貼排成一列，總長 24 cm，每個圓的「半徑」是多少 cm？"
    },
    {
      taskType: "rect",
      rectL: 14,
      rectW: 10,
      answer: 5,
      trap: 7,
      prompt: "在一張長 14 cm、闊 10 cm 的長方形卡紙內剪出最大嘅圓，這個圓的「半徑」是多少 cm？"
    },
    {
      taskType: "tangent",
      bigR: 7,
      smallD: 6,
      answer: 10,
      trap: 13,
      prompt: "大圓半徑 7 cm，小圓直徑 6 cm，兩圓緊貼並排（外切），兩圓圓心之間距離是多少 cm？"
    },
    {
      taskType: "row",
      count: 4,
      totalLen: 40,
      ask: "radius",
      answer: 5,
      trap: 10,
      prompt: "4 個相同嘅圓緊貼排成一列，總長 40 cm，每個圓的「半徑」是多少 cm？"
    },
    {
      taskType: "tangent",
      bigR: 9,
      smallD: 8,
      answer: 13,
      trap: 17,
      prompt: "大圓半徑 9 cm，小圓直徑 8 cm，兩圓外切緊貼，兩圓圓心距離是多少 cm？"
    }
  ];

  function generateChainArcadeLevel() {
    const r = Math.random();
    if (r < 0.34) {
      const count = [2, 3, 4][Math.floor(Math.random() * 3)];
      const rad = Math.floor(Math.random() * 5) + 3;
      const totalLen = count * rad * 2;
      return {
        taskType: "row",
        count,
        totalLen,
        ask: "radius",
        answer: rad,
        trap: rad * 2,
        prompt: `${count} 個相同嘅圓緊貼排成一列，總長 ${totalLen} cm，每個圓「半徑」是多少 cm？`
      };
    }
    if (r < 0.67) {
      const w = (Math.floor(Math.random() * 5) + 3) * 2;
      const l = w + (Math.floor(Math.random() * 3) + 2) * 2;
      return {
        taskType: "rect",
        rectL: l,
        rectW: w,
        answer: w / 2,
        trap: l / 2,
        prompt: `長 ${l} cm、闊 ${w} cm 長方形內剪出最大嘅圓，圓的「半徑」是多少 cm？`
      };
    }
    const bigR = Math.floor(Math.random() * 5) + 6;
    const smallR = Math.floor(Math.random() * 4) + 2;
    return {
      taskType: "tangent",
      bigR,
      smallD: smallR * 2,
      answer: bigR + smallR,
      trap: bigR + smallR * 2,
      prompt: `大圓半徑 ${bigR} cm，小圓直徑 ${smallR * 2} cm，兩圓外切圓心距離是多少 cm？`
    };
  }

  function renderChainSVG(p, aligned) {
    if (p.taskType === "row") {
      const rPx = Math.min(34, 110 / p.count);
      const startX = 160 - (p.count - 1) * rPx;
      let circles = "";
      for (let i = 0; i < p.count; i++) {
        const cx = startX + i * rPx * 2;
        circles += `<circle cx="${cx}" cy="92" r="${rPx}" fill="rgba(99,102,241,0.14)" stroke="#4F46E5" stroke-width="2.5" />`;
        circles += `<circle cx="${cx}" cy="92" r="3" fill="#0F172A" />`;
      }
      return `
        <svg viewBox="0 0 320 160" class="w-full max-w-md mx-auto h-auto block">
          ${circles}
          <line x1="${startX - rPx}" y1="140" x2="${startX + (p.count * 2 - 1) * rPx}" y2="140" stroke="#0F172A" stroke-width="2.5" />
          <text x="160" y="156" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">總長 = ${p.totalLen} cm（共 ${p.count} 個圓）</text>
        </svg>`;
    }
    if (p.taskType === "rect") {
      return `
        <svg viewBox="0 0 320 175" class="w-full max-w-md mx-auto h-auto block">
          <rect x="60" y="30" width="200" height="110" fill="#EEF2FF" stroke="#4338CA" stroke-width="3" rx="4" />
          <circle cx="160" cy="85" r="55" fill="${aligned ? "rgba(16,185,129,0.22)" : "rgba(245,158,11,0.15)"}" stroke="${aligned ? "#10B981" : "#D97706"}" stroke-width="3" class="${aligned ? "mg-circle-trace" : ""}" />
          ${aligned ? `<line x1="160" y1="30" x2="160" y2="140" stroke="#059669" stroke-width="3" stroke-dasharray="5 3" /><text x="168" y="90" font-size="11" font-weight="900" fill="#047857">最大直徑 = ${p.rectW}</text>` : ""}
          <text x="160" y="160" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">長 = ${p.rectL} cm</text>
          <text x="50" y="90" text-anchor="end" font-size="13" font-weight="900" fill="${aligned ? "#047857" : "#0F172A"}">闊=${p.rectW}</text>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 320 175" class="w-full max-w-md mx-auto h-auto block">
        <circle cx="122" cy="88" r="58" fill="rgba(59,130,246,0.14)" stroke="#2563EB" stroke-width="3" />
        <circle cx="212" cy="88" r="32" fill="rgba(249,115,22,0.15)" stroke="#EA580C" stroke-width="3" />
        <line x1="122" y1="88" x2="212" y2="88" stroke="#0F172A" stroke-width="3" stroke-dasharray="5 3" />
        <circle cx="122" cy="88" r="4" fill="#0F172A" />
        <circle cx="212" cy="88" r="4" fill="#0F172A" />
        <text x="122" y="164" text-anchor="middle" font-size="12" font-weight="900" fill="#1D4ED8">大圓半徑 ${p.bigR} cm</text>
        <text x="228" y="138" text-anchor="middle" font-size="12" font-weight="900" fill="#C2410C">小圓直徑 ${p.smallD} cm</text>
      </svg>`;
  }

  let activeChainCleanup = null;

  const chainPuzzleGame = {
    gameId: "cir_chain_puzzle",
    topicId: "p5_circle",
    title: "多圓連鎖推理坊",
    badge: "組合推理",
    icon: "🔗",
    themeColor: "indigo",
    shortDesc: "破解等圓排一列、長方形剪最大圓同大小圓外切圓心距三大經典挑戰！",
    conceptTag: "多圓並排、外切與圓內裁切",

    mount(container, ctx) {
      if (activeChainCleanup) activeChainCleanup();
      const runtime = createRuntimeTracker(ctx, () => finishGame());
      activeChainCleanup = () => runtime.dispose();

      let stageIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let p = null;
      let aligned = false;
      let options = [];
      let answered = false;

      function syncHud() {
        ctx.setHud({
          stageText: ctx.mode === "explore" ? `探索第 ${stageIdx + 1} / ${CHAIN_EXPLORE_LEVELS.length} 關` : `已解 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : undefined
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? solvedCount >= CHAIN_EXPLORE_LEVELS.length : solvedCount > 0;
        const coins = ctx.mode === "explore" ? 35 : Math.min(55, solvedCount * 10);
        if (coins > 0) ctx.awardCoins(coins);
        ctx.recordResult("cir_chain_puzzle", ctx.mode, score, cleared);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "多圓連鎖推理坊 · 通關！" : "60 秒連鎖挑戰完成！",
          subtitle: `你成功解開咗 ${solvedCount} 道多圓組合推理題！`,
          score,
          coinsEarned: coins,
          cleared,
          detailText: "口訣：長方形剪最大圓睇「較短邊」；外切圓心距＝「大圓半徑 ＋ 小圓半徑」！"
        });
      }

      function loadPuzzle() {
        p = ctx.mode === "explore" ? CHAIN_EXPLORE_LEVELS[stageIdx] : generateChainArcadeLevel();
        aligned = p.taskType !== "rect";
        answered = false;
        const map = new Map();
        map.set(String(p.answer), { val: p.answer, trap: null });
        if (p.trap !== p.answer) map.set(String(p.trap), { val: p.trap, trap: "trap" });
        [p.answer + 2, Math.max(1, p.answer - 1), p.answer + 4].forEach((v) => {
          if (map.size < 4 && !map.has(String(v))) map.set(String(v), { val: v, trap: "calc" });
        });
        options = shuffle(Array.from(map.values()).slice(0, 4));
        syncHud();
        render();
      }

      function setFeedback(kind, html) {
        const box = container.querySelector("#mgCirChnFb");
        if (!box) return;
        box.className =
          kind === "ok"
            ? "p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900 font-black text-xs sm:text-sm animate-pop"
            : "p-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900 font-black text-xs sm:text-sm animate-pop";
        box.innerHTML = html;
      }

      function render() {
        if (runtime.isDestroyed()) return;
        const optHtml = options
          .map((o) => {
            const isOk = answered && o.val === p.answer;
            const cls = isOk
              ? "border-emerald-500 bg-emerald-100 text-emerald-950"
              : aligned
              ? "border-indigo-200 bg-white hover:bg-indigo-50 text-slate-900 btn-3d"
              : "border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed";
            return `
              <button type="button" data-ch-val="${o.val}" data-ch-trap="${o.trap || ""}" ${!aligned || answered ? "disabled" : ""}
                class="mg-ch-opt option-btn rounded-2xl border-2 p-3.5 font-black text-lg transition ${cls}">
                <span translate="no" class="notranslate">${o.val} cm</span>
              </button>`;
          })
          .join("");

        const alignBtn =
          p.taskType === "rect" && !aligned
            ? `<div class="text-center pt-1">
                 <button type="button" id="mgAlignShortBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm btn-3d">
                   🔍 對齊較短邊（找出最大直徑）
                 </button>
               </div>`
            : "";

        const nextBtnHtml =
          ctx.mode === "explore" && answered
            ? `<div class="pt-1 text-center">
                 <button type="button" id="mgNextStageBtn" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm sm:text-base btn-3d">
                   ${stageIdx < CHAIN_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "🏆 查看成績"}
                 </button>
               </div>`
            : "";

        const tag = p.taskType === "row" ? "等圓排一列" : p.taskType === "rect" ? "長方形剪最大圓" : "外切圓心距";
        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 space-y-1">
              <div class="text-xs font-black text-indigo-700">🔗 多圓連鎖推理坊 · ${tag}</div>
              <div class="text-sm sm:text-base font-black text-slate-900">${ctx.escapeHtml(p.prompt)}</div>
            </div>

            <div class="bg-white rounded-2xl border-2 border-slate-200 p-3 space-y-2">
              ${renderChainSVG(p, aligned)}
              ${alignBtn}
            </div>

            <div class="grid grid-cols-2 gap-3">${optHtml}</div>
            <div id="mgCirChnFb" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        const ab = container.querySelector("#mgAlignShortBtn");
        if (ab) {
          ab.onclick = () => {
            aligned = true;
            ctx.playTone("magic");
            if (ctx.vfx) ctx.vfx.floatText(`🔍 最大直徑 = ${p.rectW} cm！`, "indigo");
            render();
          };
        }

        container.querySelectorAll(".mg-ch-opt").forEach((btn) => {
          btn.onclick = () => {
            if (!aligned || answered) return;
            const val = Number(btn.getAttribute("data-ch-val"));
            const trap = btn.getAttribute("data-ch-trap");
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
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🔗 推理滿分！＋${gained} 分`, "indigo");
              }
              const exp =
                p.taskType === "row"
                  ? `直徑 ${p.totalLen} ÷ ${p.count} = ${p.totalLen / p.count} cm → 半徑 ÷ 2 = ${p.answer} cm！`
                  : p.taskType === "rect"
                  ? `最大直徑＝較短邊 ${p.rectW} cm → 半徑 = ${p.rectW} ÷ 2 = ${p.answer} cm！`
                  : `小圓半徑 = ${p.smallD} ÷ 2 = ${p.smallD / 2} cm → 圓心距 = ${p.bigR} + ${p.smallD / 2} = ${p.answer} cm！`;
              setFeedback("ok", `🎉 完全正確！${exp}`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 700);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              let msg = "再畫圖分解半徑同直徑！";
              if (trap === "trap") {
                msg =
                  p.taskType === "row"
                    ? "嗰個係每個圓嘅「直徑」，題目問「半徑」，記得再 ÷ 2！"
                    : p.taskType === "rect"
                    ? "唔可以用較長邊呀！最大圓會凸出長方形外面，要睇較短邊！"
                    : `小圓寫明係「直徑 ${p.smallD} cm」，先 ÷ 2 變半徑 ${p.smallD / 2} cm 再加 ${p.bigR}！`;
              }
              setFeedback("warn", `⚠️ ${msg}`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (stageIdx < CHAIN_EXPLORE_LEVELS.length - 1) {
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
      if (activeChainCleanup) {
        activeChainCleanup();
        activeChainCleanup = null;
      }
    }
  };

  window.P5MiniGames.registerTopicGames("p5_circle", [
    partsScannerGame,
    compassStudioGame,
    chainPuzzleGame
  ]);
})();
