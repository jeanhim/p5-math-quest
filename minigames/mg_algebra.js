/* =========================================================================
   P5-Math-Quest 小遊戲卡帶：代數的初步認識 (p5_algebra_intro · 5A1)
   參考 Matific 代數與平衡推理思維，升級為 3 款具象可互動小遊戲：
   1. alg_gear_machine   — ⚙️ 代數魔法齒輪機（代入求值與還原乘號）
   2. alg_block_builder  — 🧩 代數積木翻譯工場（文字轉簡寫代數式）
   3. alg_mystery_scale  — ⚖️ 神秘盲盒代數天平（未知數比較與天平推理）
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

  // =========================================================================
  // 小遊戲 1：⚙️ 代數魔法齒輪機（代入求值與還原乘除符號）
  // =========================================================================
  const GEAR_EXPLORE_LEVELS = [
    {
      expr: "3x + 2",
      varName: "x",
      val: 4,
      expanded: "3 × 4 + 2",
      answer: 14,
      trap: 36,
      trapMsg: "⚠️ 3x 唔係將 3 同 4 拼埋變成 34！3x 代表「3 × x」，所以係 3 × 4 + 2 = 14！",
      options: [14, 36, 9, 18]
    },
    {
      expr: "20 - 4n",
      varName: "n",
      val: 3,
      expanded: "20 - 4 × 3",
      answer: 8,
      trap: 48,
      trapMsg: "⚠️ 記住先乘除後加減！先計 4 × 3 = 12，再用 20 - 12 = 8（唔好做 16 × 3 呀）！",
      options: [8, 48, 13, 12]
    },
    {
      expr: "w/4 + 5",
      varName: "w",
      val: 12,
      expanded: "12 ÷ 4 + 5",
      answer: 8,
      trap: 17,
      trapMsg: "⚠️ 直式分數線代表「除號」！w/4 等於 w ÷ 4 = 12 ÷ 4 = 3，再加 5 得出 8！",
      options: [8, 17, 4, 11]
    },
    {
      expr: "5y - 7",
      varName: "y",
      val: 6,
      expanded: "5 × 6 - 7",
      answer: 23,
      trap: 49,
      trapMsg: "⚠️ 5y 係「5 × y」唔係兩位數 56 呀！5 × 6 - 7 = 30 - 7 = 23！",
      options: [23, 49, 4, 37]
    },
    {
      expr: "(k + 6)/3",
      varName: "k",
      val: 9,
      expanded: "(9 + 6) ÷ 3",
      answer: 5,
      trap: 11,
      trapMsg: "⚠️ 整條分子「k + 6」一齊放喺分數線上面，要先計 9 + 6 = 15，再除以 3 得出 5！",
      options: [5, 11, 9, 3]
    }
  ];

  const GEAR_ARCADE_VARS = ["x", "y", "n", "k", "m", "a"];
  let activeGearCleanup = null;

  const gearMachineGame = {
    gameId: "alg_gear_machine",
    topicId: "p5_algebra_intro",
    title: "代數魔法齒輪機",
    badge: "代入求值",
    icon: "⚙️",
    themeColor: "indigo",
    shortDesc: "投入數字寶石啟動轉動齒輪，還原隱藏乘號與除號，打破拼位陷阱！",
    conceptTag: "代數式求值",

    mount(container, ctx) {
      if (activeGearCleanup) activeGearCleanup();
      const runtime = createRuntimeTracker(ctx, finishGame);
      activeGearCleanup = () => runtime.dispose();

      let levelIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let gemDropped = false;
      let justDroppedGem = false;
      let answered = false;

      function buildArcadePuzzle() {
        const v = GEAR_ARCADE_VARS[Math.floor(Math.random() * GEAR_ARCADE_VARS.length)];
        const type = Math.floor(Math.random() * 3);
        let expr, val, expanded, answer, trap;

        if (type === 0) {
          const a = 2 + Math.floor(Math.random() * 4);
          val = 2 + Math.floor(Math.random() * 6);
          const b = 1 + Math.floor(Math.random() * 8);
          expr = `${a}${v} + ${b}`;
          expanded = `${a} × ${val} + ${b}`;
          answer = a * val + b;
          trap = Number(`${a}${val}`) + b;
        } else if (type === 1) {
          const a = 2 + Math.floor(Math.random() * 4);
          val = 2 + Math.floor(Math.random() * 4);
          const c = a * val + 3 + Math.floor(Math.random() * 12);
          expr = `${c} - ${a}${v}`;
          expanded = `${c} - ${a} × ${val}`;
          answer = c - a * val;
          trap = (c - a) * val;
        } else {
          const d = 2 + Math.floor(Math.random() * 4);
          const q = 2 + Math.floor(Math.random() * 5);
          val = d * q;
          const b = 2 + Math.floor(Math.random() * 7);
          expr = `${v}/${d} + ${b}`;
          expanded = `${val} ÷ ${d} + ${b}`;
          answer = q + b;
          trap = val + d + b;
        }

        const optSet = new Set([answer]);
        if (trap !== answer && trap > 0) optSet.add(trap);
        const deltas = [2, -2, 4, 5, -3, 6];
        for (const delta of deltas) {
          if (optSet.size >= 4) break;
          if (answer + delta > 0) optSet.add(answer + delta);
        }

        return {
          expr,
          varName: v,
          val,
          expanded,
          answer,
          trap,
          trapMsg: `⚠️ 記得先還原「×」或「÷」號：${expanded} = ${answer}！`,
          options: shuffle(Array.from(optSet))
        };
      }

      function loadPuzzle() {
        if (ctx.mode === "explore") {
          const base = GEAR_EXPLORE_LEVELS[levelIdx];
          puzzle = Object.assign({}, base, { options: shuffle(base.options) });
          gemDropped = false;
        } else {
          puzzle = buildArcadePuzzle();
          gemDropped = true; // 限時挑戰直接啟動齒輪
        }
        justDroppedGem = false;
        answered = false;
        syncHud();
        render();
      }

      function syncHud() {
        ctx.setHud({
          stageText:
            ctx.mode === "explore"
              ? `探索第 ${levelIdx + 1} ／ ${GEAR_EXPLORE_LEVELS.length} 關`
              : `已求值 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : null
        });
      }

      function finishGame() {
        runtime.dispose();
        const coinsEarned =
          ctx.mode === "explore" ? 80 : Math.min(180, Math.max(20, Math.round(score / 8)));
        ctx.recordResult("alg_gear_machine", ctx.mode, score, ctx.mode === "explore");
        ctx.awardCoins(coinsEarned);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "⚙️ 代數魔法齒輪機 · 探索通關！" : "⚡ 魔法齒輪機 · 60 秒挑戰結算",
          subtitle: `你一共啟動齒輪完成 ${solvedCount} 次精準代入求值！`,
          score,
          coinsEarned,
          cleared: ctx.mode === "explore" || solvedCount > 0,
          detailText: "代入求值必殺技：先還原隱藏乘號（如 3x ＝ 3 × x）及除號（直式分數），再先乘除後加減！"
        });
      }

      function setFeedback(kind, htmlMsg) {
        const box = container.querySelector("#mgGearFeedback");
        if (!box) return;
        const cls = {
          warn: "bg-amber-50 border-amber-300 text-amber-950",
          ok: "bg-emerald-50 border-emerald-300 text-emerald-950"
        };
        box.className = `rounded-2xl p-3.5 border-2 text-sm font-black ${cls[kind] || cls.warn} animate-pop`;
        box.innerHTML = htmlMsg;
        box.classList.remove("hidden");
      }

      function render() {
        if (runtime.isDestroyed() || !puzzle) return;
        const p = puzzle;
        const spinCls = gemDropped ? "mg-gear-spin" : "";
        const chargeCls = justDroppedGem ? " mg-machine-charge" : "";
        const gemDropCls = justDroppedGem ? " mg-gem-drop" : "";
        justDroppedGem = false;

        const stepArea = !gemDropped
          ? `
            <div class="text-center space-y-3 py-2">
              <p class="text-xs sm:text-sm font-bold text-slate-600">
                第一步：先將數字寶石投入齒輪機，還原隱藏運算符號！
              </p>
              <button type="button" id="mgGearDropBtn"
                class="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-base btn-3d">
                💎 投入 ${ctx.escapeHtml(p.varName)} = ${p.val} 啟動齒輪
              </button>
            </div>
          `
          : `
            <div class="space-y-3 animate-pop">
              <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-3 text-center">
                <div class="text-xs font-black text-sky-700 mb-0.5">✨ 齒輪還原運算式（${ctx.escapeHtml(p.varName)} = ${p.val}）</div>
                <div class="text-xl sm:text-2xl font-black text-sky-950">${ctx.escapeHtml(p.expanded)} ＝ ？</div>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                ${p.options
                  .map(
                    (opt) => `
                      <button type="button" translate="no" data-value="${opt}" ${answered ? "disabled" : ""}
                        class="mg-answer-btn notranslate option-btn rounded-2xl border-2 border-indigo-200 bg-indigo-50 hover:bg-indigo-100 p-3 font-black text-2xl text-slate-900 flex items-center justify-center btn-3d transition">
                        ${opt}
                      </button>
                    `
                  )
                  .join("")}
              </div>
            </div>
          `;

        const nextBtnHtml =
          answered && ctx.mode === "explore"
            ? `
              <div class="flex justify-end pt-2">
                <button type="button" id="mgNextStageBtn"
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-base btn-3d">
                  ${levelIdx < GEAR_EXPLORE_LEVELS.length - 1 ? "下一部齒輪 ➔" : "完成探索領金幣 🎉"}
                </button>
              </div>
            `
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 bg-purple-50 border-2 border-purple-200 rounded-2xl p-3.5">
              <div class="text-base sm:text-lg font-black text-purple-950">
                當 <strong>${ctx.escapeHtml(p.varName)} = ${p.val}</strong> 時，計算代數式的值：
              </div>
              <span class="px-3 py-1 rounded-full bg-white border border-purple-300 text-purple-800 text-xs font-black">
                💎 寶石輸入：${ctx.escapeHtml(p.varName)} = ${p.val}
              </span>
            </div>

            <div class="bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white rounded-3xl p-5 sm:p-6 border-2 border-indigo-400/50 flex flex-col sm:flex-row items-center justify-between gap-4${chargeCls}">
              <div class="flex items-center gap-3">
                <span class="text-4xl sm:text-5xl inline-block ${spinCls}">⚙️</span>
                <span class="text-2xl sm:text-3xl inline-block ${spinCls}" style="animation-direction: reverse;">⚙️</span>
              </div>
              <div class="flex-1 text-center">
                <div class="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-1">魔法齒輪機運算規則</div>
                <div translate="no" class="notranslate text-3xl sm:text-4xl font-black text-amber-300">
                  ${ctx.formatMathHTML(p.expr)}
                </div>
              </div>
              <div class="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/20 text-center shrink-0">
                <div class="text-[11px] font-bold text-cyan-200">寶石插槽</div>
                <div class="text-lg font-black text-white${gemDropCls}">${gemDropped ? `💎 ${p.val}` : "待投入"}</div>
              </div>
            </div>

            ${stepArea}
            <div id="mgGearFeedback" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        const dropBtn = container.querySelector("#mgGearDropBtn");
        if (dropBtn) {
          dropBtn.onclick = () => {
            ctx.playTone("magic");
            gemDropped = true;
            justDroppedGem = true;
            if (ctx.vfx) {
              ctx.vfx.burst(50, 40, ["#38BDF8", "#A855F7", "#FACC15"], 10);
              ctx.vfx.floatText("⚡ 齒輪充能啟動！", "indigo");
            }
            render();
          };
        }

        container.querySelectorAll(".mg-answer-btn").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const val = Number(btn.getAttribute("data-value"));
            if (val === p.answer) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "laser");
              syncHud();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 48, ["#38BDF8", "#34D399", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `⚙️ ＋${gained} 分！`, "emerald");
              }

              if (ctx.mode === "explore") {
                render();
                const rightBtn = container.querySelector(`.mg-answer-btn[data-value="${p.answer}"]`);
                if (rightBtn) {
                  rightBtn.className =
                    "mg-answer-btn option-btn rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3 font-black text-2xl text-emerald-950 flex items-center justify-center";
                }
                setFeedback("ok", `💥 計算正確！${ctx.escapeHtml(p.expanded)} ＝ ${p.answer}（＋${gained} 分）！`);
              } else {
                btn.className =
                  "mg-answer-btn option-btn rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3 font-black text-2xl text-emerald-950 flex items-center justify-center";
                setFeedback("ok", `🔥 齒輪輸出正確！＋${gained} 分！`);
                runtime.addTimeout(() => loadPuzzle(), 480);
              }
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40", "bg-rose-100");
              setFeedback(
                "warn",
                val === p.trap
                  ? p.trapMsg
                  : `唔啱數呀！再試下代入計算：${ctx.escapeHtml(p.expanded)}。`
              );
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (levelIdx < GEAR_EXPLORE_LEVELS.length - 1) {
              levelIdx++;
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
      if (activeGearCleanup) {
        activeGearCleanup();
        activeGearCleanup = null;
      }
    }
  };

  // =========================================================================
  // 小遊戲 2：🧩 代數積木翻譯工場（文字轉簡寫代數式）
  // =========================================================================
  const BLOCK_EXPLORE_LEVELS = [
    {
      prompt: "把「a 乘以 3」寫成正確的代數簡寫式：",
      tokens: ["3", "a", "×", "1"],
      target: "3a",
      maxSlots: 3,
      compactJoin: true,
      traps: {
        "a3": "⚠️ 字母同數字相乘時，數字必須寫在英文字母前面（係 3a 唔係 a3）！",
        "a×3": "⚠️ 乘號「×」要省略！把 3 放前面、a 放後面。",
        "3×a": "⚠️ 乘號「×」可以省略，直接拼成 3 同 a 就得！"
      },
      hint: "提示：數字行先、英文字母排後，並省略乘號。"
    },
    {
      prompt: "化簡「1 乘以未知數 m」（記住數字 1 的省略法則）：",
      tokens: ["m", "1m", "m + 1", "1 × m"],
      target: "m",
      maxSlots: 1,
      traps: {
        "1m": "⚠️ 1 乘以任何字母時，數字 1 同乘號要一齊省略，直接寫 m！",
        "1×m": "⚠️ 記住省略法則！1 同乘號「×」都唔需要寫出嚟，直接寫 m！",
        "m+1": "⚠️ 題目係「1 乘以 m」（乘法），唔係加法 m + 1 呀！"
      },
      hint: "提示：1 × m 只需保留字母本身即可。"
    },
    {
      prompt: "把 x 粒糖果平均分給 5 個小朋友，每人分得幾多粒？",
      tokens: ["x/5", "5/x", "5x", "x - 5"],
      target: "x/5",
      maxSlots: 1,
      traps: {
        "5/x": "⚠️ 上下倒轉啦！被除數 x 放分子上面，除數 5 放分母下面！"
      },
      hint: "提示：代數除法用直式分數表示，總數放上面、份數放下面。"
    },
    {
      prompt: "每支原子筆 n 元，買 4 支並付 100 元，應找回幾多元？",
      tokens: ["100", "-", "4n", "n4", "+"],
      target: "100-4n",
      maxSlots: 3,
      traps: {
        "4n-100": "⚠️ 順序掉轉咗！找回金額 ＝「原有的 100 元」減去「買筆用去的 4n 元」！",
        "100-n4": "⚠️ 買 4 支筆要寫成 4n（數字喺字母前面），唔係 n4 呀！"
      },
      hint: "提示：原本的錢 － 用去的錢（4 × n 簡寫成 4n）。"
    },
    {
      prompt: "把 (y + 8) 個蘋果平分裝進 4 個禮盒，每盒有蘋果幾多個？",
      tokens: ["(y + 8)/4", "y + 8/4", "4/y + 8", "4y + 8"],
      target: "(y+8)/4",
      maxSlots: 1,
      traps: {
        "y+8/4": "⚠️ 係將「(y + 8) 個蘋果」一齊平分，整個 y + 8 都要放喺分子上面！",
        "4/y+8": "⚠️ 除數 4 應該放喺分母下面喔！"
      },
      hint: "提示：全部總數 (y + 8) 做分子，禮盒數 4 做分母。"
    }
  ];

  const BLOCK_ARCADE_POOL = [
    ...BLOCK_EXPLORE_LEVELS,
    {
      prompt: "把「k 乘以 7」寫成最簡代數式：",
      tokens: ["7", "k", "×", "+"],
      target: "7k",
      maxSlots: 3,
      compactJoin: true,
      traps: {
        "k7": "⚠️ 數字要放前面：7k！",
        "k×7": "⚠️ 乘號要省略，並把數字 7 放前面：7k！",
        "7×k": "⚠️ 乘號「×」要省略，直接拼成 7k！"
      },
      hint: "數字行先、字母排後，並省略乘號。"
    },
    {
      prompt: "小強原有 y 元，媽媽再給他 15 元，現有幾多元？",
      tokens: ["y", "+", "15", "-"],
      target: "y+15",
      acceptedTargets: ["y+15", "15+y"],
      maxSlots: 3,
      traps: { "y-15": "⚠️ 媽媽再給他，應該用加法喔！" },
      hint: "原有 ＋ 新增。"
    },
    {
      prompt: "一盒餅乾有 p 塊，吃去 6 塊後，還餘下幾多塊？",
      tokens: ["p", "-", "6", "+"],
      target: "p-6",
      maxSlots: 3,
      traps: { "6-p": "⚠️ 餘下 ＝ 原有 p 減去吃去的 6！" },
      hint: "原有 － 吃去。"
    },
    {
      prompt: "把 t 米長的絲帶平均剪成 3 段，每段長幾多米？",
      tokens: ["t/3", "3/t", "3t", "t - 3"],
      target: "t/3",
      maxSlots: 1,
      traps: { "3/t": "⚠️ 被除數 t 放上面，除數 3 放下面！" },
      hint: "總長度 t ÷ 3。"
    }
  ];

  let activeBlockCleanup = null;

  const blockBuilderGame = {
    gameId: "alg_block_builder",
    topicId: "p5_algebra_intro",
    title: "代數積木翻譯工場",
    badge: "文字轉代數",
    icon: "🧩",
    themeColor: "emerald",
    shortDesc: "點選積木把生活文字題拼成正確代數簡寫式，即場捉出反轉順序與 1m 陷阱！",
    conceptTag: "文字轉代數式",

    mount(container, ctx) {
      if (activeBlockCleanup) activeBlockCleanup();
      const runtime = createRuntimeTracker(ctx, finishGame);
      activeBlockCleanup = () => runtime.dispose();

      let levelIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let placedIndices = [];
      let lastPlacedSlotIdx = -1;
      let verified = false;

      function loadPuzzle() {
        const spec =
          ctx.mode === "explore"
            ? BLOCK_EXPLORE_LEVELS[levelIdx]
            : BLOCK_ARCADE_POOL[Math.floor(Math.random() * BLOCK_ARCADE_POOL.length)];
        puzzle = Object.assign({}, spec, { shuffledTokens: shuffle(spec.tokens) });
        placedIndices = [];
        lastPlacedSlotIdx = -1;
        verified = false;
        syncHud();
        render();
      }

      function syncHud() {
        ctx.setHud({
          stageText:
            ctx.mode === "explore"
              ? `探索第 ${levelIdx + 1} ／ ${BLOCK_EXPLORE_LEVELS.length} 關`
              : `已翻譯 ${solvedCount} 題`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : null
        });
      }

      function finishGame() {
        runtime.dispose();
        const coinsEarned =
          ctx.mode === "explore" ? 85 : Math.min(180, Math.max(20, Math.round(score / 8)));
        ctx.recordResult("alg_block_builder", ctx.mode, score, ctx.mode === "explore");
        ctx.awardCoins(coinsEarned);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "🧩 代數翻譯工場 · 滿分認證！" : "⚡ 代數積木 · 60 秒挑戰結算",
          subtitle: `成功拼出 ${solvedCount} 條標準香港課程代數簡寫式！`,
          score,
          coinsEarned,
          cleared: ctx.mode === "explore" || solvedCount > 0,
          detailText: "簡寫口訣：數字在字母前、1× 字母省略 1、除法化作上下直式分數、減法順序睇清楚！"
        });
      }

      function setFeedback(kind, htmlMsg) {
        const box = container.querySelector("#mgAlgFeedback");
        if (!box) return;
        const cls = {
          warn: "bg-amber-50 border-amber-300 text-amber-950",
          ok: "bg-emerald-50 border-emerald-300 text-emerald-950"
        };
        box.className = `rounded-2xl p-3.5 border-2 text-sm font-black ${cls[kind] || cls.warn} animate-pop`;
        box.innerHTML = htmlMsg;
        box.classList.remove("hidden");
      }

      function render() {
        if (runtime.isDestroyed() || !puzzle) return;
        const p = puzzle;
        const placedTokens = placedIndices.map((i) => p.shuffledTokens[i]);
        const previewText = placedTokens.join(p.compactJoin ? "" : " ");

        const emptyPrompt =
          p.maxSlots === 1
            ? "👆 請從下方選出 1 塊正確的代數積木放入組裝台"
            : "👆 請依序點擊下方積木拼出代數式（點上方積木可退回）";

        const slotsHtml =
          placedTokens.length > 0
            ? placedTokens
                .map(
                  (tok, slotPos) => `
                    <button type="button" translate="no" data-slot-idx="${slotPos}" ${verified ? "disabled" : ""}
                      class="mg-alg-slot notranslate${lastPlacedSlotIdx === slotPos ? " mg-tile-snap" : ""} px-4 py-2.5 rounded-2xl border-2 border-emerald-400 bg-emerald-50 hover:bg-rose-50 font-black text-xl sm:text-2xl text-emerald-950 btn-3d transition">
                      ${ctx.formatMathHTML(tok)}
                    </button>
                  `
                )
                .join("")
            : `<span class="text-sm font-bold text-slate-400">${emptyPrompt}</span>`;

        const previewPillHtml =
          p.maxSlots > 1 && placedTokens.length > 0
            ? `<div id="mgAlgPreview" translate="no" class="notranslate text-center text-sm sm:text-base font-black text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-xl py-1.5 px-3">
                 目前拼出：${ctx.formatMathHTML(previewText)}
               </div>`
            : "";

        const tokensHtml = p.shuffledTokens
          .map((tok, tokIdx) => {
            const isUsed = placedIndices.includes(tokIdx);
            const shouldDisable = verified || (p.maxSlots > 1 && isUsed);
            const btnStyle = isUsed
              ? p.maxSlots === 1
                ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                : "border-slate-200 bg-slate-100 text-slate-400 opacity-40 cursor-not-allowed"
              : "border-indigo-200 bg-white hover:bg-indigo-50 text-slate-900";
            return `
              <button type="button" translate="no" data-token-idx="${tokIdx}" data-token="${ctx.escapeHtml(tok)}" ${shouldDisable ? "disabled" : ""}
                class="mg-alg-token notranslate px-4 py-3 rounded-2xl border-2 font-black text-xl sm:text-2xl btn-3d transition ${btnStyle}">
                ${ctx.formatMathHTML(tok)}
              </button>
            `;
          })
          .join("");

        const actionBar =
          verified && ctx.mode === "explore"
            ? `
              <div class="flex justify-end pt-2">
                <button type="button" id="mgNextStageBtn"
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-base btn-3d">
                  ${levelIdx < BLOCK_EXPLORE_LEVELS.length - 1 ? "下一題積木 ➔" : "完成探索領金幣 🎉"}
                </button>
              </div>
            `
            : `
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button type="button" id="mgAlgResetBtn" ${verified ? "disabled" : ""}
                  class="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs sm:text-sm">
                  ↩️ 清空重拼
                </button>
                <button type="button" id="mgAlgCheckBtn" ${placedIndices.length === 0 || verified ? "disabled" : ""}
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm sm:text-base btn-3d disabled:opacity-45">
                  ✨ 啟動簡寫檢測
                </button>
              </div>
            `;

        lastPlacedSlotIdx = -1;
        const forgeCls = verified ? " mg-forge-flash" : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4">
              <div class="text-xs font-black text-emerald-700 mb-1">📝 題目情境</div>
              <div class="text-lg sm:text-xl font-black text-emerald-950">${ctx.escapeHtml(p.prompt)}</div>
            </div>

            <div class="bg-slate-50 border-2 border-dashed border-indigo-300 rounded-2xl p-4 min-h-[86px] flex flex-wrap items-center justify-center gap-2.5${forgeCls}">
              ${slotsHtml}
            </div>
            ${previewPillHtml}

            <div class="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 space-y-2.5">
              <div class="text-xs font-black text-indigo-700">🧱 點擊代數積木磚${p.maxSlots === 1 ? "選取答案" : "拼合（點擊上方已選積木可退回）"}：</div>
              <div class="flex flex-wrap items-center justify-center gap-3">
                ${tokensHtml}
              </div>
            </div>

            <div id="mgAlgFeedback" class="hidden"></div>
            ${actionBar}
          </div>
        `;

        container.querySelectorAll(".mg-alg-token").forEach((btn) => {
          btn.onclick = () => {
            if (verified) return;
            const tokIdx = Number(btn.getAttribute("data-token-idx"));
            if (p.maxSlots === 1) {
              ctx.playTone("pop");
              placedIndices = [tokIdx];
              lastPlacedSlotIdx = 0;
              render();
              return;
            }
            if (placedIndices.includes(tokIdx)) return;
            if (placedIndices.length >= p.maxSlots) {
              ctx.showToast("組裝台已滿！點上方積木即可退回調整。");
              return;
            }
            ctx.playTone("pop");
            placedIndices.push(tokIdx);
            lastPlacedSlotIdx = placedIndices.length - 1;
            render();
          };
        });

        container.querySelectorAll(".mg-alg-slot").forEach((btn) => {
          btn.onclick = () => {
            if (verified) return;
            const idx = Number(btn.getAttribute("data-slot-idx"));
            ctx.playTone("pop");
            placedIndices.splice(idx, 1);
            render();
          };
        });

        const resetBtn = container.querySelector("#mgAlgResetBtn");
        if (resetBtn) {
          resetBtn.onclick = () => {
            placedIndices = [];
            render();
          };
        }

        const checkBtn = container.querySelector("#mgAlgCheckBtn");
        if (checkBtn) {
          checkBtn.onclick = () => {
            if (placedIndices.length === 0 || verified) return;
            const currentTokens = placedIndices.map((i) => p.shuffledTokens[i]);
            const joinedCompact = currentTokens.join("").replace(/\s+/g, "");
            const accepted = (Array.isArray(p.acceptedTargets) ? p.acceptedTargets : [p.target]).map((t) =>
              t.replace(/\s+/g, "")
            );

            if (accepted.includes(joinedCompact)) {
              verified = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "laser");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 44, ["#34D399", "#FACC15", "#818CF8"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🧩 簡寫完美！＋${gained} 分`, "emerald");
              }
              const cleanExpr = currentTokens.join(p.compactJoin ? "" : " ");
              setFeedback(
                "ok",
                `💥 簡寫完全正確！答案係 ${ctx.formatMathHTML(cleanExpr)}（＋${gained} 分）！`
              );
              if (ctx.mode === "arcade") {
                runtime.addTimeout(() => loadPuzzle(), 550);
              }
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              const trapMsg = p.traps && p.traps[joinedCompact];
              setFeedback(
                "warn",
                trapMsg ? ctx.formatMathHTML(trapMsg) : `仲差少少！${ctx.escapeHtml(p.hint)}`
              );
            }
          };
        }

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (levelIdx < BLOCK_EXPLORE_LEVELS.length - 1) {
              levelIdx++;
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
      if (activeBlockCleanup) {
        activeBlockCleanup();
        activeBlockCleanup = null;
      }
    }
  };

  // =========================================================================
  // 小遊戲 3：⚖️ 神秘盲盒代數天平（未知數比較與天平推理）
  // =========================================================================
  const SCALE_EXPLORE_LEVELS = [
    { varName: "x", val: 4, left: { expr: "3x + 2", calc: 14 }, right: { expr: "2x + 7", calc: 15 }, winner: "right" },
    { varName: "a", val: 5, left: { expr: "4a - 2", calc: 18 }, right: { expr: "3a + 3", calc: 18 }, winner: "equal" },
    { varName: "n", val: 6, left: { expr: "2n + 9", calc: 21 }, right: { expr: "3n + 1", calc: 19 }, winner: "left" },
    { varName: "m", val: 8, left: { expr: "m/2 + 6", calc: 10 }, right: { expr: "2m - 5", calc: 11 }, winner: "right" },
    { varName: "y", val: 9, left: { expr: "3y - 4", calc: 23 }, right: { expr: "2y + 5", calc: 23 }, winner: "equal" }
  ];

  let activeScaleCleanup = null;

  const mysteryScaleGame = {
    gameId: "alg_mystery_scale",
    topicId: "p5_algebra_intro",
    title: "神秘盲盒代數天平",
    badge: "平衡推理",
    icon: "⚖️",
    themeColor: "amber",
    shortDesc: "代入盲盒未知數計算左右兩盤重量，預測天平向左傾、向右傾定剛剛好平衡！",
    conceptTag: "代數式大小比較",

    mount(container, ctx) {
      if (activeScaleCleanup) activeScaleCleanup();
      const runtime = createRuntimeTracker(ctx, finishGame);
      activeScaleCleanup = () => runtime.dispose();

      let levelIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let answered = false;
      let beamState = "even"; // "even" | "left" | "right"

      function buildArcadePuzzle() {
        const vars = ["x", "a", "n", "y", "m"];
        const varName = vars[Math.floor(Math.random() * vars.length)];
        const val = 3 + Math.floor(Math.random() * 7);
        const c1 = 2 + Math.floor(Math.random() * 3);
        const c2 = 2 + Math.floor(Math.random() * 3);
        const k1 = 1 + Math.floor(Math.random() * 8);
        const k2 = 1 + Math.floor(Math.random() * 8);
        const lCalc = c1 * val + k1;
        const rCalc = c2 * val + k2;
        const winner = lCalc > rCalc ? "left" : rCalc > lCalc ? "right" : "equal";
        return {
          varName,
          val,
          left: { expr: `${c1}${varName} + ${k1}`, calc: lCalc },
          right: { expr: `${c2}${varName} + ${k2}`, calc: rCalc },
          winner
        };
      }

      function loadPuzzle() {
        puzzle = ctx.mode === "explore" ? SCALE_EXPLORE_LEVELS[levelIdx] : buildArcadePuzzle();
        answered = false;
        beamState = "even";
        syncHud();
        render();
      }

      function syncHud() {
        ctx.setHud({
          stageText:
            ctx.mode === "explore"
              ? `探索第 ${levelIdx + 1} ／ ${SCALE_EXPLORE_LEVELS.length} 關`
              : `已判定 ${solvedCount} 組`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : null
        });
      }

      function finishGame() {
        runtime.dispose();
        const coinsEarned =
          ctx.mode === "explore" ? 85 : Math.min(180, Math.max(20, Math.round(score / 8)));
        ctx.recordResult("alg_mystery_scale", ctx.mode, score, ctx.mode === "explore");
        ctx.awardCoins(coinsEarned);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "⚖️ 神秘盲盒天平 · 推理專家！" : "⚡ 代數天平 · 60 秒挑戰結算",
          subtitle: `成功破解 ${solvedCount} 座神秘盲盒天平的輕重平衡！`,
          score,
          coinsEarned,
          cleared: ctx.mode === "explore" || solvedCount > 0,
          detailText: "代數比較技巧：同一個英文字母代表相同數值，代入後算出左右兩邊實際重量即可一決勝負！"
        });
      }

      function setFeedback(kind, htmlMsg) {
        const box = container.querySelector("#mgScaleFeedback");
        if (!box) return;
        const cls = {
          warn: "bg-amber-50 border-amber-300 text-amber-950",
          ok: "bg-emerald-50 border-emerald-300 text-emerald-950"
        };
        box.className = `rounded-2xl p-3.5 border-2 text-sm font-black ${cls[kind] || cls.warn} animate-pop`;
        box.innerHTML = htmlMsg;
        box.classList.remove("hidden");
      }

      function render() {
        if (runtime.isDestroyed() || !puzzle) return;
        const p = puzzle;
        const tiltCls =
          beamState === "left" ? "tilt-left" : beamState === "right" ? "tilt-right" : "tilt-even";

        const nextBtnHtml =
          answered && ctx.mode === "explore"
            ? `
              <div class="flex justify-end pt-2">
                <button type="button" id="mgNextStageBtn"
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-base btn-3d">
                  ${levelIdx < SCALE_EXPLORE_LEVELS.length - 1 ? "下一座天平 ➔" : "完成探索領金幣 🎉"}
                </button>
              </div>
            `
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5">
              <div class="text-base sm:text-lg font-black text-amber-950">
                打開天平密碼，判斷左盤定右盤比較重！
              </div>
              <span class="px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs sm:text-sm font-black shadow-xs">
                🔑 今日密碼：📦 ${ctx.escapeHtml(p.varName)} = ${p.val}
              </span>
            </div>

            <!-- 天平視覺區 -->
            <div class="bg-gradient-to-b from-sky-50 to-indigo-50 rounded-3xl p-5 sm:p-6 border-2 border-indigo-200 relative overflow-hidden">
              <div id="mgScaleBeam" class="mg-scale-beam ${tiltCls} mx-auto max-w-xl">
                <div class="grid grid-cols-2 gap-4 sm:gap-8 items-end">
                  <div class="bg-white rounded-2xl p-3.5 sm:p-4 border-2 border-indigo-300 shadow-sm text-center">
                    <div class="text-[11px] font-black text-indigo-600 mb-1">⬅️ 左盤</div>
                    <div translate="no" class="notranslate text-2xl sm:text-3xl font-black text-slate-900">
                      ${ctx.formatMathHTML(p.left.expr)}
                    </div>
                    <div class="mt-2 text-xs font-black ${answered ? "mg-box-reveal text-emerald-700 bg-emerald-50 border border-emerald-200" : "text-slate-400 bg-slate-50"} rounded-lg py-1">
                      ${answered ? `🔓 揭曉：${p.left.calc} kg` : `📦 未知總重`}
                    </div>
                  </div>

                  <div class="bg-white rounded-2xl p-3.5 sm:p-4 border-2 border-rose-300 shadow-sm text-center">
                    <div class="text-[11px] font-black text-rose-600 mb-1">右盤 ➡️</div>
                    <div translate="no" class="notranslate text-2xl sm:text-3xl font-black text-slate-900">
                      ${ctx.formatMathHTML(p.right.expr)}
                    </div>
                    <div class="mt-2 text-xs font-black ${answered ? "mg-box-reveal text-emerald-700 bg-emerald-50 border border-emerald-200" : "text-slate-400 bg-slate-50"} rounded-lg py-1">
                      ${answered ? `🔓 揭曉：${p.right.calc} kg` : `📦 未知總重`}
                    </div>
                  </div>
                </div>
                <div class="h-3 bg-gradient-to-r from-indigo-500 via-amber-500 to-rose-500 rounded-full mt-3 shadow-xs"></div>
              </div>
              <div class="w-0 h-0 mx-auto border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[22px] border-b-slate-700 mt-1"></div>
            </div>

            <!-- 3 個大按鈕選擇輕重 -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button type="button" data-choice="left" ${answered ? "disabled" : ""}
                class="mg-balance-btn option-btn rounded-2xl border-2 border-indigo-200 bg-indigo-50 hover:bg-indigo-100 p-3.5 font-black text-base sm:text-lg text-indigo-950 btn-3d transition">
                ⬅️ 左盤重（左 &gt; 右）
              </button>
              <button type="button" data-choice="equal" ${answered ? "disabled" : ""}
                class="mg-balance-btn option-btn rounded-2xl border-2 border-amber-300 bg-amber-50 hover:bg-amber-100 p-3.5 font-black text-base sm:text-lg text-amber-950 btn-3d transition">
                ⚖️ 兩邊一樣重（＝）
              </button>
              <button type="button" data-choice="right" ${answered ? "disabled" : ""}
                class="mg-balance-btn option-btn rounded-2xl border-2 border-rose-200 bg-rose-50 hover:bg-rose-100 p-3.5 font-black text-base sm:text-lg text-rose-950 btn-3d transition">
                ➡️ 右盤重（左 &lt; 右）
              </button>
            </div>

            <div id="mgScaleFeedback" class="hidden"></div>
            ${nextBtnHtml}
          </div>
        `;

        container.querySelectorAll(".mg-balance-btn").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const choice = btn.getAttribute("data-choice");
            if (choice === p.winner) {
              answered = true;
              beamState = p.winner === "equal" ? "even" : p.winner;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                const bx = p.winner === "left" ? 28 : p.winner === "right" ? 72 : 50;
                ctx.vfx.burst(bx, 46, ["#FACC15", "#34D399", "#818CF8"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `⚖️ 天平破解！＋${gained} 分`, "gold");
              }

              const activeBtn = container.querySelector(`.mg-balance-btn[data-choice="${p.winner}"]`);
              if (activeBtn) {
                activeBtn.className =
                  "mg-balance-btn option-btn rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3.5 font-black text-base sm:text-lg text-emerald-950";
              }
              setFeedback(
                "ok",
                `⚖️ 判斷完全正確！左盤 ＝ ${p.left.calc} kg，右盤 ＝ ${p.right.calc} kg（＋${gained} 分）！`
              );
              if (ctx.mode === "arcade") {
                runtime.addTimeout(() => loadPuzzle(), 620);
              }
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              setFeedback(
                "warn",
                `未係呢邊重呀！試下把 ${ctx.escapeHtml(p.varName)} = ${p.val} 逐一放入 ${ctx.formatMathHTML(p.left.expr)} 同 ${ctx.formatMathHTML(p.right.expr)} 計出兩邊重量！`
              );
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (levelIdx < SCALE_EXPLORE_LEVELS.length - 1) {
              levelIdx++;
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
      if (activeScaleCleanup) {
        activeScaleCleanup();
        activeScaleCleanup = null;
      }
    }
  };

  window.P5MiniGames.registerTopicGames("p5_algebra_intro", [
    gearMachineGame,
    blockBuilderGame,
    mysteryScaleGame
  ]);
})();
