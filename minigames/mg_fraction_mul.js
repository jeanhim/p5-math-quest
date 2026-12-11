/* =========================================================================
   P5-Math-Quest 小遊戲卡帶：分數乘法 (p5_fraction_mul)
   參考 Matific 具象教具與數感設計，支援「探索闖關 (5 關)」及「60 秒限時挑戰」雙模式：
   1. fm_ant_pantry      — 🐜 螞蟻糧倉大分配（部分的部分 · 兩步操作）
   2. fm_chocolate_area  — 🍫 朱古力面積切片工坊（面積模型切分器）
   3. fm_scaling_sort    — ⚖️ 縮放排排坐（免硬計 · 分數乘法數感排序）
   ========================================================================= */
(function () {
  if (!window.P5MiniGames) return;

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

  function formatFracText(num, den) {
    if (den === 1) return String(num);
    if (num > den) {
      const whole = Math.floor(num / den);
      const rem = num % den;
      return rem === 0 ? String(whole) : `${whole} ${rem}/${den}`;
    }
    return `${num}/${den}`;
  }

  function reduceFrac(num, den) {
    const g = gcd(num, den);
    const rNum = num / g;
    const rDen = den / g;
    return { num: rNum, den: rDen, text: formatFracText(rNum, rDen) };
  }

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

  function buildAnswerOptions(ansNum, ansDen, rawNum, rawDen) {
    const ansText = formatFracText(ansNum, ansDen);
    const rawText = formatFracText(rawNum, rawDen);
    const pool = [ansText];

    if (rawText !== ansText) pool.push(rawText);

    const candidates = [
      formatFracText(ansNum + 1, ansDen),
      formatFracText(Math.max(1, ansNum), ansDen + 1),
      formatFracText(Math.max(1, ansNum + 1), ansDen + 2),
      formatFracText(ansNum, Math.max(2, ansDen * 2)),
      formatFracText(ansNum + 2, ansDen + 3),
      formatFracText(Math.max(1, ansNum - 1), Math.max(2, ansDen))
    ];

    for (const c of candidates) {
      if (pool.length >= 4) break;
      if (!pool.includes(c) && c !== "0") pool.push(c);
    }
    while (pool.length < 4) {
      const fallback = `${pool.length + 1}/${ansDen + pool.length + 2}`;
      if (!pool.includes(fallback)) pool.push(fallback);
    }

    return { ansText, rawText, options: shuffle(pool) };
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
  // 小遊戲 1：🐜 螞蟻糧倉大分配（部分的部分 · 兩步具象操作）
  // =========================================================================
  const ANT_EXPLORE_LEVELS = [
    { rows: 3, cols: 4, inner: [2, 3], outer: [1, 2] }, // 1/2 of 2/3 of 12 = 4 (1/3)
    { rows: 3, cols: 4, inner: [3, 4], outer: [2, 3] }, // 2/3 of 3/4 of 12 = 6 (1/2)
    { rows: 3, cols: 5, inner: [3, 5], outer: [2, 3] }, // 2/3 of 3/5 of 15 = 6 (2/5)
    { rows: 4, cols: 4, inner: [3, 4], outer: [1, 2] }, // 1/2 of 3/4 of 16 = 6 (3/8)
    { rows: 4, cols: 5, inner: [4, 5], outer: [3, 4] }  // 3/4 of 4/5 of 20 = 12 (3/5)
  ];

  const ANT_ARCADE_POOL = [
    { rows: 2, cols: 3, inner: [2, 3], outer: [1, 2] },
    { rows: 2, cols: 4, inner: [3, 4], outer: [1, 3] },
    { rows: 3, cols: 3, inner: [2, 3], outer: [1, 2] },
    { rows: 3, cols: 4, inner: [2, 3], outer: [3, 4] },
    { rows: 3, cols: 4, inner: [3, 4], outer: [1, 3] },
    { rows: 3, cols: 5, inner: [4, 5], outer: [1, 2] },
    { rows: 4, cols: 4, inner: [3, 4], outer: [2, 3] }
  ];

  let activeAntCleanup = null;

  const antPantryGame = {
    gameId: "fm_ant_pantry",
    topicId: "p5_fraction_mul",
    title: "螞蟻糧倉大分配",
    badge: "部分的部分",
    icon: "🐜",
    themeColor: "emerald",
    shortDesc: "兩步點選可愛小螞蟻派發粟米與莓果，親眼見證分數乘分數點解越乘越細！",
    conceptTag: "分數乘分數概念",

    mount(container, ctx) {
      if (activeAntCleanup) activeAntCleanup();

      const runtime = createRuntimeTracker(ctx, finishGame);
      activeAntCleanup = () => runtime.dispose();

      let levelIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let currentPuzzle = null;
      let step = 1; // 1 = corn, 2 = berry, 3 = pick reduced fraction
      let cornSet = new Set();
      let berrySet = new Set();
      let lastToggledAnts = new Set();
      let answeredStep3 = false;
      let optionChoices = null;

      function loadPuzzle() {
        const spec =
          ctx.mode === "explore"
            ? ANT_EXPLORE_LEVELS[levelIdx]
            : ANT_ARCADE_POOL[Math.floor(Math.random() * ANT_ARCADE_POOL.length)];
        const total = spec.rows * spec.cols;
        const innerN = spec.inner[0];
        const innerD = spec.inner[1];
        const outerN = spec.outer[0];
        const outerD = spec.outer[1];
        const needCorn = (total * innerN) / innerD;
        const needBerry = (needCorn * outerN) / outerD;
        const reduced = reduceFrac(needBerry, total);

        currentPuzzle = {
          rows: spec.rows,
          cols: spec.cols,
          total,
          innerN,
          innerD,
          outerN,
          outerD,
          innerStr: `${innerN}/${innerD}`,
          outerStr: `${outerN}/${outerD}`,
          needCorn,
          needBerry,
          rawFracStr: `${needBerry}/${total}`,
          reduced
        };

        step = 1;
        cornSet = new Set();
        berrySet = new Set();
        lastToggledAnts = new Set();
        answeredStep3 = false;
        optionChoices = buildAnswerOptions(reduced.num, reduced.den, needBerry, total);
        syncHud();
        render();
      }

      function syncHud() {
        ctx.setHud({
          stageText:
            ctx.mode === "explore"
              ? `探索第 ${levelIdx + 1} ／ ${ANT_EXPLORE_LEVELS.length} 關`
              : `已解決 ${solvedCount} 關`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : null
        });
      }

      function finishGame() {
        runtime.dispose();
        const cleared = ctx.mode === "explore" ? levelIdx >= ANT_EXPLORE_LEVELS.length - 1 : solvedCount > 0;
        const coinsEarned =
          ctx.mode === "explore"
            ? 80
            : Math.min(180, Math.max(20, Math.round(score / 8)));
        ctx.recordResult("fm_ant_pantry", ctx.mode, score, ctx.mode === "explore");
        ctx.awardCoins(coinsEarned);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "🐜 螞蟻糧倉大分配 · 探索通關！" : "⚡ 螞蟻糧倉 · 60 秒挑戰結算",
          subtitle: `成功派發並約簡了 ${solvedCount} 次雙重分數任務！`,
          score,
          coinsEarned,
          cleared: ctx.mode === "explore" || cleared,
          detailText: "你已經掌握「部分的部分」概念：先求第一份，再從中分出第二份！"
        });
      }

      function setFeedback(kind, htmlMsg) {
        const box = container.querySelector("#mgAntFeedback");
        if (!box) return;
        const styles = {
          info: "bg-sky-50 border-sky-200 text-sky-900",
          warn: "bg-amber-50 border-amber-300 text-amber-950",
          ok: "bg-emerald-50 border-emerald-300 text-emerald-950"
        };
        box.className = `rounded-2xl p-3.5 border-2 text-sm font-black ${styles[kind] || styles.info} animate-pop`;
        box.innerHTML = htmlMsg;
        box.classList.remove("hidden");
      }

      function render() {
        if (runtime.isDestroyed() || !currentPuzzle) return;
        const p = currentPuzzle;

        const stepPrompts = {
          1: `步驟 1：先點按螞蟻或整行按鈕，派發 🌽 粟米給全部螞蟻的 ${ctx.formatMathHTML(p.innerStr)}！`,
          2: `步驟 2：再從已有 🌽 粟米的 ${p.needCorn} 隻螞蟻中，點選出當中 ${ctx.formatMathHTML(p.outerStr)} 加派 🍓 莓果！`,
          3: `步驟 3：一共有 ${p.needBerry} 隻螞蟻同時拎到 🌽🍓！咁 ${ctx.formatMathHTML(p.outerStr + " × " + p.innerStr)} 約至最簡係幾多？`
        };

        let gridRowsHtml = "";
        for (let r = 0; r < p.rows; r++) {
          let cellsHtml = "";
          for (let c = 0; c < p.cols; c++) {
            const idx = r * p.cols + c;
            const hasCorn = cornSet.has(idx);
            const hasBerry = berrySet.has(idx);
            const disabled = step === 2 && !hasCorn;

            let cellClass = "mg-ant-cell bg-slate-50 border-slate-200 text-slate-700";
            let foodBadge = "▫️";
            if (hasBerry && hasCorn) {
              cellClass = "mg-ant-both bg-emerald-100 border-emerald-500 text-emerald-950 shadow-sm";
              foodBadge = "🌽🍓";
            } else if (hasCorn) {
              cellClass = "mg-ant-corn bg-amber-100 border-amber-400 text-amber-950";
              foodBadge = "🌽";
            }
            if (disabled) {
              cellClass += " mg-ant-dim opacity-30 cursor-not-allowed";
            }
            const happyCls = lastToggledAnts.has(idx) ? " mg-ant-happy" : "";

            cellsHtml += `
              <button type="button" data-ant-idx="${idx}" ${disabled ? "disabled" : ""}
                class="${cellClass}${happyCls} rounded-2xl border-2 p-2 flex flex-col items-center justify-center gap-0.5 transition btn-3d">
                <span class="text-xl sm:text-2xl leading-none">🐜</span>
                <span class="text-xs font-black leading-none">${foodBadge}</span>
              </button>
            `;
          }

          const rowBtnLabel = step === 1 ? `第 ${r + 1} 行 🌽` : step === 2 ? `第 ${r + 1} 行 🍓` : `第 ${r + 1} 行`;
          gridRowsHtml += `
            <div class="flex items-stretch gap-2">
              <button type="button" data-ant-row="${r}" ${step === 3 ? "disabled" : ""}
                class="px-2.5 sm:px-3 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-200 text-indigo-800 font-black text-xs shrink-0 transition ${step === 3 ? "opacity-40 cursor-not-allowed" : ""}">
                ${rowBtnLabel}
              </button>
              <div class="flex-1 grid gap-2" style="grid-template-columns: repeat(${p.cols}, minmax(0, 1fr));">
                ${cellsHtml}
              </div>
            </div>
          `;
        }

        const step3Html =
          step === 3
            ? `
              <div class="pt-2 space-y-3 animate-pop">
                <div class="text-xs sm:text-sm font-black text-emerald-900">
                  🎯 選擇 ${ctx.formatMathHTML(p.outerStr + " × " + p.innerStr)} 的最簡分數結果：
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  ${optionChoices.options
                    .map(
                      (opt) => `
                        <button type="button" data-value="${ctx.escapeHtml(opt)}" ${answeredStep3 ? "disabled" : ""}
                          class="mg-answer-btn option-btn rounded-2xl border-2 border-indigo-200 bg-indigo-50 hover:bg-indigo-100 p-3 font-black text-xl text-slate-900 flex items-center justify-center btn-3d transition">
                          ${ctx.formatMathHTML(opt)}
                        </button>
                      `
                    )
                    .join("")}
                </div>
              </div>
            `
            : "";

        const actionBarHtml =
          step === 1
            ? `
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button type="button" id="mgAntResetBtn"
                  class="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs sm:text-sm">
                  ↩️ 重設選取
                </button>
                <span class="text-xs sm:text-sm font-black text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                  已派 🌽：${cornSet.size} 隻（共 ${p.total} 隻螞蟻）
                </span>
                <button type="button" id="mgAntConfirmStep1"
                  class="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm sm:text-base btn-3d">
                  ✅ 確認派發 🌽 粟米
                </button>
              </div>
            `
            : step === 2
            ? `
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button type="button" id="mgAntResetBtn"
                  class="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs sm:text-sm">
                  ↩️ 清空莓果
                </button>
                <span class="text-xs sm:text-sm font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                  已加派 🍓：${berrySet.size} 隻（來自 ${p.needCorn} 隻有 🌽 螞蟻）
                </span>
                <button type="button" id="mgAntConfirmStep2"
                  class="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm sm:text-base btn-3d">
                  ✅ 確認加派 🍓 莓果
                </button>
              </div>
            `
            : answeredStep3 && ctx.mode === "explore"
            ? `
              <div class="flex justify-end pt-2">
                <button type="button" id="mgNextStageBtn"
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-base btn-3d">
                  ${levelIdx < ANT_EXPLORE_LEVELS.length - 1 ? "下一關 ➔" : "完成探索領金幣 🎉"}
                </button>
              </div>
            `
            : "";

        lastToggledAnts = new Set();
        container.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3.5">
              <div class="text-base sm:text-lg font-black text-emerald-950">
                ${stepPrompts[step]}
              </div>
              <span class="px-3 py-1 rounded-full bg-white border border-emerald-300 text-emerald-800 text-xs font-black shrink-0">
                目標算式：${ctx.formatMathHTML(p.outerStr + " × " + p.innerStr)}
              </span>
            </div>

            <div class="space-y-2 bg-amber-50/40 rounded-2xl p-3 sm:p-4 border border-amber-200">
              ${gridRowsHtml}
            </div>

            <div id="mgAntFeedback" class="hidden"></div>
            ${step3Html}
            ${actionBarHtml}
          </div>
        `;

        // Bind events
        container.querySelectorAll("[data-ant-idx]").forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.getAttribute("data-ant-idx"));
            ctx.playTone("pop");
            if (step === 1) {
              if (cornSet.has(idx)) {
                cornSet.delete(idx);
                lastToggledAnts = new Set();
              } else {
                cornSet.add(idx);
                lastToggledAnts = new Set([idx]);
              }
              render();
            } else if (step === 2 && cornSet.has(idx)) {
              if (berrySet.has(idx)) {
                berrySet.delete(idx);
                lastToggledAnts = new Set();
              } else {
                berrySet.add(idx);
                lastToggledAnts = new Set([idx]);
              }
              render();
            }
          };
        });

        container.querySelectorAll("[data-ant-row]").forEach((btn) => {
          btn.onclick = () => {
            const r = Number(btn.getAttribute("data-ant-row"));
            ctx.playTone("pop");
            const rowIndices = [];
            for (let c = 0; c < p.cols; c++) {
              rowIndices.push(r * p.cols + c);
            }
            if (step === 1) {
              const allSelected = rowIndices.every((i) => cornSet.has(i));
              rowIndices.forEach((i) => (allSelected ? cornSet.delete(i) : cornSet.add(i)));
              lastToggledAnts = allSelected ? new Set() : new Set(rowIndices);
              render();
            } else if (step === 2) {
              const eligible = rowIndices.filter((i) => cornSet.has(i));
              if (eligible.length === 0) return;
              const allBerry = eligible.every((i) => berrySet.has(i));
              eligible.forEach((i) => (allBerry ? berrySet.delete(i) : berrySet.add(i)));
              lastToggledAnts = allBerry ? new Set() : new Set(eligible);
              render();
            }
          };
        });

        const resetBtn = container.querySelector("#mgAntResetBtn");
        if (resetBtn) {
          resetBtn.onclick = () => {
            if (step === 1) cornSet.clear();
            else if (step === 2) berrySet.clear();
            render();
          };
        }

        const c1 = container.querySelector("#mgAntConfirmStep1");
        if (c1) {
          c1.onclick = () => {
            if (cornSet.size === p.needCorn) {
              ctx.playTone("magic");
              lastToggledAnts = new Set(cornSet);
              if (ctx.vfx) {
                ctx.vfx.burst(50, 48, ["#FBBF24", "#F59E0B", "#FFFFFF"], 10);
                ctx.vfx.floatText("🌽 粟米派發成功！", "gold");
              }
              step = 2;
              render();
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback(
                "warn",
                `再數一數！全部有 ${p.total} 隻螞蟻，平均分成 ${p.innerD} 份（每份 ${p.total / p.innerD} 隻），取 ${p.innerN} 份應該係 ${p.needCorn} 隻喔！`
              );
            }
          };
        }

        const c2 = container.querySelector("#mgAntConfirmStep2");
        if (c2) {
          c2.onclick = () => {
            if (berrySet.size === p.needBerry) {
              ctx.playTone("magic");
              lastToggledAnts = new Set(berrySet);
              if (ctx.vfx) {
                ctx.vfx.burst(50, 48, ["#34D399", "#FB7185", "#FFFFFF"], 12);
                ctx.vfx.floatText("🍓 雙重美食達成！", "emerald");
              }
              step = 3;
              render();
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback(
                "warn",
                `留意係從「已有 🌽 嘅 ${p.needCorn} 隻螞蟻」入面分！分成 ${p.outerD} 份、取 ${p.outerN} 份，應選 ${p.needBerry} 隻喔！`
              );
            }
          };
        }

        container.querySelectorAll(".mg-answer-btn").forEach((btn) => {
          btn.onclick = () => {
            if (answeredStep3) return;
            const chosen = btn.getAttribute("data-value");
            if (chosen === optionChoices.ansText) {
              answeredStep3 = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "laser");
              syncHud();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 52, ["#34D399", "#FACC15", "#38BDF8"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `💥 ＋${gained} 分！`, combo >= 2 ? "gold" : "emerald");
              }

              if (ctx.mode === "explore") {
                btn.className =
                  "mg-answer-btn option-btn rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3 font-black text-xl text-emerald-950 flex items-center justify-center";
                render();
                setFeedback(
                  "ok",
                  `💥 完全正確！${ctx.formatMathHTML(p.outerStr + " × " + p.innerStr)} ＝ ${ctx.formatMathHTML(p.rawFracStr)} ＝ ${ctx.formatMathHTML(p.reduced.text)}（＋${gained} 分）！`
                );
              } else {
                btn.className =
                  "mg-answer-btn option-btn rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3 font-black text-xl text-emerald-950 flex items-center justify-center";
                setFeedback("ok", `🔥 答啱！＋${gained} 分！準備下一隻糧倉！`);
                runtime.addTimeout(() => loadPuzzle(), 520);
              }
            } else if (chosen === optionChoices.rawText && p.rawFracStr !== p.reduced.text) {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              btn.disabled = true;
              btn.classList.add("opacity-50", "bg-amber-100");
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback(
                "warn",
                `⚠️ ${ctx.formatMathHTML(p.rawFracStr)} 係啱嘅份數，不過題目要求「約至最簡」喔！試下分子分母一齊除以 ${gcd(p.needBerry, p.total)}！`
              );
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              btn.disabled = true;
              btn.classList.add("opacity-40", "bg-rose-100");
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback(
                "warn",
                `再計下：全部 ${p.total} 隻中有 ${p.needBerry} 隻拎到 🌽🍓，寫成分數係 ${ctx.formatMathHTML(p.rawFracStr)}，再約至最簡！`
              );
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (levelIdx < ANT_EXPLORE_LEVELS.length - 1) {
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
      if (activeAntCleanup) {
        activeAntCleanup();
        activeAntCleanup = null;
      }
    }
  };

  // =========================================================================
  // 小遊戲 2：🍫 朱古力面積切片工坊（面積模型切分器）
  // =========================================================================
  const CHOC_EXPLORE_LEVELS = [
    { a: [1, 2], b: [1, 3] }, // 1/6
    { a: [2, 3], b: [1, 4] }, // 1/6
    { a: [3, 4], b: [2, 5] }, // 3/10
    { a: [3, 5], b: [2, 3] }, // 2/5
    { a: [4, 5], b: [3, 4] }  // 3/5
  ];

  const CHOC_ARCADE_POOL = [
    { a: [1, 2], b: [2, 3] },
    { a: [1, 2], b: [3, 4] },
    { a: [2, 3], b: [3, 4] },
    { a: [3, 4], b: [2, 5] },
    { a: [2, 5], b: [1, 2] },
    { a: [4, 5], b: [1, 2] },
    { a: [3, 5], b: [5, 6] }
  ];

  let activeChocCleanup = null;

  const chocolateAreaGame = {
    gameId: "fm_chocolate_area",
    topicId: "p5_fraction_mul",
    title: "朱古力面積切片工坊",
    badge: "面積模型",
    icon: "🍫",
    themeColor: "amber",
    shortDesc: "用切刀將大朱古力直切橫分，再塗色尋找重疊區，一眼看穿分數乘法原理！",
    conceptTag: "面積模型理解",

    mount(container, ctx) {
      if (activeChocCleanup) activeChocCleanup();

      const runtime = createRuntimeTracker(ctx, finishGame);
      activeChocCleanup = () => runtime.dispose();

      let levelIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;

      let puzzle = null;
      let cols = 2;
      let rows = 2;
      let pickCols = 1;
      let pickRows = 1;
      let sliceVerified = false;
      let justSliced = false;
      let answered = false;
      let optionChoices = null;

      function loadPuzzle() {
        const spec =
          ctx.mode === "explore"
            ? CHOC_EXPLORE_LEVELS[levelIdx]
            : CHOC_ARCADE_POOL[Math.floor(Math.random() * CHOC_ARCADE_POOL.length)];
        const [aNum, aDen] = spec.a;
        const [bNum, bDen] = spec.b;
        const rawNum = aNum * bNum;
        const rawDen = aDen * bDen;
        const reduced = reduceFrac(rawNum, rawDen);

        puzzle = {
          aNum,
          aDen,
          bNum,
          bDen,
          aStr: `${aNum}/${aDen}`,
          bStr: `${bNum}/${bDen}`,
          rawFracStr: `${rawNum}/${rawDen}`,
          rawNum,
          rawDen,
          reduced
        };

        cols = 2;
        rows = 2;
        pickCols = 1;
        pickRows = 1;
        sliceVerified = false;
        justSliced = false;
        answered = false;
        optionChoices = buildAnswerOptions(reduced.num, reduced.den, rawNum, rawDen);
        syncHud();
        render();
      }

      function syncHud() {
        ctx.setHud({
          stageText:
            ctx.mode === "explore"
              ? `探索第 ${levelIdx + 1} ／ ${CHOC_EXPLORE_LEVELS.length} 關`
              : `已切分 ${solvedCount} 塊`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : null
        });
      }

      function finishGame() {
        runtime.dispose();
        const coinsEarned =
          ctx.mode === "explore"
            ? 85
            : Math.min(180, Math.max(20, Math.round(score / 8)));
        ctx.recordResult("fm_chocolate_area", ctx.mode, score, ctx.mode === "explore");
        ctx.awardCoins(coinsEarned);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "🍫 朱古力工坊 · 面積大師！" : "⚡ 朱古力切片 · 60 秒結算",
          subtitle: `你一共切出並計算了 ${solvedCount} 塊完美朱古力面積模型！`,
          score,
          coinsEarned,
          cleared: ctx.mode === "explore" || solvedCount > 0,
          detailText: "面積模型秘訣：分母相乘＝總小格數，分子相乘＝重疊金粉區格數！"
        });
      }

      function setFeedback(kind, htmlMsg) {
        const el = container.querySelector("#mgChocFeedback");
        if (!el) return;
        const cls = {
          warn: "bg-amber-50 border-amber-300 text-amber-950",
          ok: "bg-emerald-50 border-emerald-300 text-emerald-950"
        };
        el.className = `rounded-2xl p-3.5 border-2 text-sm font-black ${cls[kind] || cls.warn} animate-pop`;
        el.innerHTML = htmlMsg;
        el.classList.remove("hidden");
      }

      function render() {
        if (runtime.isDestroyed() || !puzzle) return;
        const p = puzzle;
        const totalCells = cols * rows;
        const overlapCells = pickCols * pickRows;

        let cellsHtml = "";
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const inCol = c < pickCols;
            const inRow = r < pickRows;
            let cls = "mg-choc-cell bg-stone-100 border-stone-300 text-stone-400";
            let label = "";
            if (inCol && inRow) {
              cls = "mg-choc-overlap mg-cell-shimmer bg-gradient-to-br from-amber-300 to-rose-400 border-rose-500 text-white shadow-inner";
              label = "✨";
            } else if (inCol) {
              cls = "mg-choc-col bg-amber-200/80 border-amber-400 text-amber-900";
              label = "🟨";
            } else if (inRow) {
              cls = "mg-choc-row bg-rose-200/80 border-rose-400 text-rose-900";
              label = "🍓";
            }
            cellsHtml += `
              <button type="button" data-choc-r="${r}" data-choc-c="${c}" ${sliceVerified ? "disabled" : ""}
                class="${cls} rounded-lg border-2 font-black text-sm flex items-center justify-center transition min-h-[44px]">
                ${label}
              </button>
            `;
          }
        }

        const optionsHtml = sliceVerified
          ? `
            <div class="pt-2 space-y-3 animate-pop">
              <div class="text-sm font-black text-amber-950">
                🎯 切分成功！重疊金粉區有 ${overlapCells} 格（共 ${totalCells} 格），請選出 ${ctx.formatMathHTML(p.aStr + " × " + p.bStr)} 的最簡分數結果：
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                ${optionChoices.options
                  .map(
                    (opt) => `
                      <button type="button" data-value="${ctx.escapeHtml(opt)}" ${answered ? "disabled" : ""}
                        class="mg-answer-btn option-btn rounded-2xl border-2 border-indigo-200 bg-indigo-50 hover:bg-indigo-100 p-3 font-black text-xl text-slate-900 flex items-center justify-center btn-3d transition">
                        ${ctx.formatMathHTML(opt)}
                      </button>
                    `
                  )
                  .join("")}
              </div>
            </div>
          `
          : `
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span class="text-xs sm:text-sm font-black text-slate-600">
                💡 亦可以直接點擊上方朱古力小格調整長闊！
              </span>
              <button type="button" id="mgChocVerifyBtn"
                class="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-sm sm:text-base btn-3d">
                🔪 驗證朱古力切分
              </button>
            </div>
          `;

        const nextBar =
          answered && ctx.mode === "explore"
            ? `
              <div class="flex justify-end pt-2">
                <button type="button" id="mgNextStageBtn"
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-base btn-3d">
                  ${levelIdx < CHOC_EXPLORE_LEVELS.length - 1 ? "下一塊朱古力 ➔" : "完成探索領金幣 🎉"}
                </button>
              </div>
            `
            : "";

        const knifeFlashHtml = justSliced ? `<div class="mg-knife-flash pointer-events-none"></div>` : "";
        justSliced = false;

        container.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5">
              <div class="text-base sm:text-lg font-black text-amber-950">
                請切出並塗出面積模型：${ctx.formatMathHTML(p.aStr + " × " + p.bStr)}
              </div>
              <span class="px-3 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-xs font-black">
                總格：${totalCells} 格 ｜ 重疊 ✨：${overlapCells} 格
              </span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div class="md:col-span-7 bg-stone-50 rounded-2xl p-3.5 border-2 border-stone-200 relative overflow-hidden">
                ${knifeFlashHtml}
                <div class="grid gap-1.5" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr));">
                  ${cellsHtml}
                </div>
              </div>

              <div class="md:col-span-5 space-y-2.5 bg-white rounded-2xl p-3.5 border-2 border-amber-100">
                <div class="text-xs font-black text-amber-800">🔪 調整直切、橫切刀數同塗色份數：</div>
                ${renderStepperRow("直切份數（分母）", cols, "cols-dec", "cols-inc", sliceVerified)}
                ${renderStepperRow("直欄選取（分子）", pickCols, "pcols-dec", "pcols-inc", sliceVerified)}
                ${renderStepperRow("橫切份數（分母）", rows, "rows-dec", "rows-inc", sliceVerified)}
                ${renderStepperRow("橫行選取（分子）", pickRows, "prows-dec", "prows-inc", sliceVerified)}
              </div>
            </div>

            <div id="mgChocFeedback" class="hidden"></div>
            ${optionsHtml}
            ${nextBar}
          </div>
        `;

        container.querySelectorAll("[data-choc-act]").forEach((btn) => {
          btn.onclick = () => {
            if (sliceVerified) return;
            const act = btn.getAttribute("data-choc-act");
            ctx.playTone("pop");
            if (act === "cols-dec") {
              cols = Math.max(2, cols - 1);
              pickCols = Math.min(pickCols, cols);
            } else if (act === "cols-inc") {
              cols = Math.min(6, cols + 1);
            } else if (act === "rows-dec") {
              rows = Math.max(2, rows - 1);
              pickRows = Math.min(pickRows, rows);
            } else if (act === "rows-inc") {
              rows = Math.min(6, rows + 1);
            } else if (act === "pcols-dec") {
              pickCols = Math.max(1, pickCols - 1);
            } else if (act === "pcols-inc") {
              pickCols = Math.min(cols, pickCols + 1);
            } else if (act === "prows-dec") {
              pickRows = Math.max(1, pickRows - 1);
            } else if (act === "prows-inc") {
              pickRows = Math.min(rows, pickRows + 1);
            }
            justSliced = true;
            render();
          };
        });

        container.querySelectorAll("[data-choc-r]").forEach((cell) => {
          cell.onclick = () => {
            if (sliceVerified) return;
            ctx.playTone("pop");
            pickRows = Number(cell.getAttribute("data-choc-r")) + 1;
            pickCols = Number(cell.getAttribute("data-choc-c")) + 1;
            justSliced = true;
            render();
          };
        });

        const verifyBtn = container.querySelector("#mgChocVerifyBtn");
        if (verifyBtn) {
          verifyBtn.onclick = () => {
            const directMatch =
              cols === p.aDen && pickCols === p.aNum && rows === p.bDen && pickRows === p.bNum;
            const swappedMatch =
              cols === p.bDen && pickCols === p.bNum && rows === p.aDen && pickRows === p.aNum;

            if (directMatch || swappedMatch) {
              ctx.playTone("magic");
              sliceVerified = true;
              if (ctx.vfx) {
                ctx.vfx.burst(42, 48, ["#FBBF24", "#FB7185", "#FFFFFF"], 12);
                ctx.vfx.floatText("🔪 面積切分成功！", "gold");
              }
              render();
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback(
                "warn",
                `切分未完全符合喔！要表現 ${ctx.formatMathHTML(p.aStr + " × " + p.bStr)}，需要把直方向切 ${p.aDen} 份選 ${p.aNum} 份，橫方向切 ${p.bDen} 份選 ${p.bNum} 份！`
              );
            }
          };
        }

        container.querySelectorAll(".mg-answer-btn").forEach((btn) => {
          btn.onclick = () => {
            if (answered) return;
            const chosen = btn.getAttribute("data-value");
            if (chosen === optionChoices.ansText) {
              answered = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "laser");
              syncHud();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 50, ["#FACC15", "#F97316", "#34D399"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🍫 ＋${gained} 分！`, "gold");
              }

              if (ctx.mode === "explore") {
                btn.className =
                  "mg-answer-btn option-btn rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3 font-black text-xl text-emerald-950 flex items-center justify-center";
                render();
                setFeedback(
                  "ok",
                  `💥 完美切分！${ctx.formatMathHTML(p.aStr + " × " + p.bStr)} ＝ ${ctx.formatMathHTML(p.rawFracStr)} ＝ ${ctx.formatMathHTML(p.reduced.text)}（＋${gained} 分）！`
                );
              } else {
                btn.className =
                  "mg-answer-btn option-btn rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3 font-black text-xl text-emerald-950 flex items-center justify-center";
                setFeedback("ok", `🔥 答啱！＋${gained} 分！下一塊朱古力準備好啦！`);
                runtime.addTimeout(() => loadPuzzle(), 520);
              }
            } else if (chosen === optionChoices.rawFracStr && p.rawFracStr !== p.reduced.text) {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              btn.disabled = true;
              btn.classList.add("opacity-50", "bg-amber-100");
              setFeedback(
                "warn",
                `⚠️ 重疊確係 ${ctx.formatMathHTML(p.rawFracStr)}，但記得「約至最簡」先至過關！`
              );
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              btn.disabled = true;
              btn.classList.add("opacity-40", "bg-rose-100");
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback(
                "warn",
                `數下金色重疊有 ${overlapCells} 格、總共有 ${totalCells} 格，寫出 ${ctx.formatMathHTML(p.rawFracStr)} 再約簡試試！`
              );
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (levelIdx < CHOC_EXPLORE_LEVELS.length - 1) {
              levelIdx++;
              loadPuzzle();
            } else {
              finishGame();
            }
          };
        }
      }

      function renderStepperRow(label, value, decAct, incAct, disabled) {
        return `
          <div class="flex items-center justify-between gap-2 bg-amber-50/60 px-3 py-2 rounded-xl border border-amber-200/70">
            <span class="text-xs font-black text-slate-700">${label}</span>
            <div class="flex items-center gap-1.5">
              <button type="button" data-choc-act="${decAct}" ${disabled ? "disabled" : ""}
                class="w-10 h-10 rounded-xl bg-white border border-amber-300 font-black text-slate-800 hover:bg-amber-100 disabled:opacity-40">
                ➖
              </button>
              <span class="w-7 text-center font-black text-base text-amber-950">${value}</span>
              <button type="button" data-choc-act="${incAct}" ${disabled ? "disabled" : ""}
                class="w-10 h-10 rounded-xl bg-white border border-amber-300 font-black text-slate-800 hover:bg-amber-100 disabled:opacity-40">
                ➕
              </button>
            </div>
          </div>
        `;
      }

      runtime.startTimer(() => syncHud());
      loadPuzzle();
    },

    unmount() {
      if (activeChocCleanup) {
        activeChocCleanup();
        activeChocCleanup = null;
      }
    }
  };

  // =========================================================================
  // 小遊戲 3：⚖️ 縮放排排坐（免硬計 · 分數乘法數感排序）
  // =========================================================================
  const SCALING_EXPLORE_LEVELS = [
    {
      base: "5/6",
      cards: [
        { id: "c1", factorStr: "1/2", val: 0.5 },
        { id: "c2", factorStr: "1", val: 1.0 },
        { id: "c3", factorStr: "1 1/3", val: 4 / 3 }
      ]
    },
    {
      base: "3/4",
      cards: [
        { id: "c1", factorStr: "1/3", val: 1 / 3 },
        { id: "c2", factorStr: "4/5", val: 0.8 },
        { id: "c3", factorStr: "1 1/2", val: 1.5 }
      ]
    },
    {
      base: "7/8",
      cards: [
        { id: "c1", factorStr: "2/5", val: 0.4 },
        { id: "c2", factorStr: "1", val: 1.0 },
        { id: "c3", factorStr: "1 3/4", val: 1.75 }
      ]
    },
    {
      base: "4/5",
      cards: [
        { id: "c1", factorStr: "1/4", val: 0.25 },
        { id: "c2", factorStr: "2/3", val: 2 / 3 },
        { id: "c3", factorStr: "1", val: 1.0 },
        { id: "c4", factorStr: "1 1/2", val: 1.5 }
      ]
    },
    {
      base: "2/3",
      cards: [
        { id: "c1", factorStr: "1/5", val: 0.2 },
        { id: "c2", factorStr: "3/4", val: 0.75 },
        { id: "c3", factorStr: "1 1/4", val: 1.25 },
        { id: "c4", factorStr: "2", val: 2.0 }
      ]
    }
  ];

  const SCALING_ARCADE_BASES = ["3/4", "5/6", "4/5", "7/8", "2/3", "5/9"];

  let activeScaleCleanup = null;

  const scalingSortGame = {
    gameId: "fm_scaling_sort",
    topicId: "p5_fraction_mul",
    title: "縮放排排坐",
    badge: "數感免硬計",
    icon: "⚖️",
    themeColor: "indigo",
    shortDesc: "睇準乘數「真分數變細、乘 1 不變、帶分數變大」規律，將算式由細到大排隊！",
    conceptTag: "積的大小比較",

    mount(container, ctx) {
      if (activeScaleCleanup) activeScaleCleanup();

      const runtime = createRuntimeTracker(ctx, finishGame);
      activeScaleCleanup = () => runtime.dispose();

      let levelIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;

      let puzzle = null;
      let slots = [];
      let lastSnappedSlot = -1;
      let verified = false;
      let showBars = false;

      function buildArcadePuzzle() {
        const base = SCALING_ARCADE_BASES[Math.floor(Math.random() * SCALING_ARCADE_BASES.length)];
        const smallPool = [
          { factorStr: "1/4", val: 0.25 },
          { factorStr: "1/3", val: 1 / 3 },
          { factorStr: "1/2", val: 0.5 },
          { factorStr: "3/4", val: 0.75 },
          { factorStr: "4/5", val: 0.8 }
        ];
        const largePool = [
          { factorStr: "1 1/4", val: 1.25 },
          { factorStr: "1 1/2", val: 1.5 },
          { factorStr: "1 3/4", val: 1.75 },
          { factorStr: "2", val: 2.0 }
        ];
        const pickSmall = smallPool[Math.floor(Math.random() * 2)]; // 1/4 or 1/3
        const pickMid = smallPool[3 + Math.floor(Math.random() * 2)]; // 3/4 or 4/5
        const pickLarge = largePool[Math.floor(Math.random() * largePool.length)];
        const cards =
          solvedCount >= 2
            ? [
                { id: "c1", ...pickSmall },
                { id: "c2", ...pickMid },
                { id: "c3", factorStr: "1", val: 1.0 },
                { id: "c4", ...pickLarge }
              ]
            : [
                { id: "c1", ...pickSmall },
                { id: "c2", factorStr: "1", val: 1.0 },
                { id: "c3", ...pickLarge }
              ];
        return { base, cards };
      }

      function loadPuzzle() {
        const spec = ctx.mode === "explore" ? SCALING_EXPLORE_LEVELS[levelIdx] : buildArcadePuzzle();
        const cardsWithMeta = spec.cards.map((c) => ({
          id: c.id,
          factorStr: c.factorStr,
          val: c.val,
          expr: `${spec.base} × ${c.factorStr}`
        }));

        puzzle = {
          base: spec.base,
          cards: shuffle(cardsWithMeta),
          maxVal: Math.max(...cardsWithMeta.map((c) => c.val))
        };
        slots = new Array(puzzle.cards.length).fill(null);
        lastSnappedSlot = -1;
        verified = false;
        showBars = false;
        syncHud();
        render();
      }

      function syncHud() {
        ctx.setHud({
          stageText:
            ctx.mode === "explore"
              ? `探索第 ${levelIdx + 1} ／ ${SCALING_EXPLORE_LEVELS.length} 關`
              : `已排序 ${solvedCount} 組`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : null
        });
      }

      function finishGame() {
        runtime.dispose();
        const coinsEarned =
          ctx.mode === "explore"
            ? 85
            : Math.min(180, Math.max(20, Math.round(score / 8)));
        ctx.recordResult("fm_scaling_sort", ctx.mode, score, ctx.mode === "explore");
        ctx.awardCoins(coinsEarned);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "⚖️ 縮放排排坐 · 數感滿分！" : "⚡ 縮放排排坐 · 60 秒結算",
          subtitle: `成功唔靠硬計完成 ${solvedCount} 組積的大小排列！`,
          score,
          coinsEarned,
          cleared: ctx.mode === "explore" || solvedCount > 0,
          detailText: "黃金規律：乘真分數（< 1）會變細；乘 1 不變；乘帶分數或假分數（> 1）會變大！"
        });
      }

      function setFeedback(kind, htmlMsg) {
        const el = container.querySelector("#mgScaleFeedback");
        if (!el) return;
        const cls = {
          warn: "bg-amber-50 border-amber-300 text-amber-950",
          ok: "bg-emerald-50 border-emerald-300 text-emerald-950"
        };
        el.className = `rounded-2xl p-3.5 border-2 text-sm font-black ${cls[kind] || cls.warn} animate-pop`;
        el.innerHTML = htmlMsg;
        el.classList.remove("hidden");
      }

      function render() {
        if (runtime.isDestroyed() || !puzzle) return;
        const p = puzzle;
        const usedIds = new Set(slots.filter(Boolean).map((c) => c.id));
        const allFilled = slots.every(Boolean);
        const slotLabels = p.cards.length === 3 ? ["最細 ①", "中間 ②", "最大 ③"] : ["最細 ①", "較細 ②", "較大 ③", "最大 ④"];

        const slotsHtml = slots
          .map((card, i) => {
            const barWidthPct = card ? Math.max(14, Math.round((card.val / p.maxVal) * 100)) : 0;
            const barColor =
              card && card.val < 1
                ? "bg-sky-400"
                : card && card.val === 1
                ? "bg-amber-400"
                : "bg-rose-500";
            const barHtml =
              showBars && card
                ? `
                  <div class="w-full mt-2 space-y-1">
                    <div class="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                      <div class="mg-scale-bar-fill h-full ${barColor} rounded-full" style="width: ${barWidthPct}%; transition-delay: ${i * 90}ms"></div>
                    </div>
                    <div class="text-[11px] font-black text-slate-500">
                      ${card.val < 1 ? "縮細 (< 1 倍)" : card.val === 1 ? "保持不變 (× 1)" : "放大 (> 1 倍)"}
                    </div>
                  </div>
                `
                : "";

            const snapCls = lastSnappedSlot === i ? " mg-card-snap" : "";
            return `
              <button type="button" data-slot-idx="${i}" ${verified || !card ? "disabled" : ""}
                class="mg-scale-slot${snapCls} min-h-[86px] rounded-2xl border-2 p-3 flex flex-col items-center justify-center transition ${
                  card
                    ? verified
                      ? "bg-emerald-50 border-emerald-400 text-emerald-950"
                      : "bg-indigo-50 hover:bg-indigo-100 border-indigo-400 text-slate-900 btn-3d"
                    : "border-dashed border-slate-300 bg-slate-50 text-slate-400"
                }">
                <span class="text-[11px] font-black text-indigo-600 mb-1">${slotLabels[i]}</span>
                ${
                  card
                    ? `<span class="text-lg sm:text-xl font-black">${ctx.formatMathHTML(card.expr)}</span>`
                    : `<span class="text-xs font-bold">點下方卡片放入</span>`
                }
                ${barHtml}
              </button>
            `;
          })
          .join("");

        const cardsHtml = p.cards
          .map((card) => {
            const placed = usedIds.has(card.id);
            return `
              <button type="button" data-card-id="${card.id}" ${placed || verified ? "disabled" : ""}
                class="mg-scale-card min-h-[68px] rounded-2xl border-2 p-3 font-black text-lg sm:text-xl flex items-center justify-center transition btn-3d ${
                  placed
                    ? "opacity-30 bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                    : "bg-white hover:bg-indigo-50 border-indigo-200 text-slate-900"
                }">
                ${ctx.formatMathHTML(card.expr)}
              </button>
            `;
          })
          .join("");

        const controlsHtml =
          verified && ctx.mode === "explore"
            ? `
              <div class="flex justify-end pt-2">
                <button type="button" id="mgNextStageBtn"
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-base btn-3d">
                  ${levelIdx < SCALING_EXPLORE_LEVELS.length - 1 ? "下一組挑戰 ➔" : "完成探索領金幣 🎉"}
                </button>
              </div>
            `
            : `
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button type="button" id="mgScaleResetBtn" ${verified ? "disabled" : ""}
                  class="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs sm:text-sm disabled:opacity-40">
                  ↩️ 清空重排
                </button>
                <button type="button" id="mgScaleCheckBtn" ${!allFilled || verified ? "disabled" : ""}
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-sm sm:text-base btn-3d disabled:opacity-45">
                  ⚖️ 啟動天平檢驗
                </button>
              </div>
            `;

        lastSnappedSlot = -1;
        container.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3.5">
              <div class="text-base sm:text-lg font-black text-indigo-950">
                唔洗通分硬計！請按算式結果<strong>「由細到大」</strong>點選排隊：
              </div>
              <span class="px-3 py-1 rounded-full bg-white border border-indigo-300 text-indigo-800 text-xs font-black">
                基準數：${ctx.formatMathHTML(p.base)}
              </span>
            </div>

            <div id="mgScaleSlots" class="grid gap-3 ${p.cards.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}">
              ${slotsHtml}
            </div>

            <div class="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 space-y-2">
              <div class="text-xs font-black text-slate-500">👇 點擊下方算式卡片依次放入上方位置（點擊上方可退回）：</div>
              <div id="mgScaleCards" class="grid gap-3 ${p.cards.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}">
                ${cardsHtml}
              </div>
            </div>

            <div id="mgScaleFeedback" class="hidden"></div>
            ${controlsHtml}
          </div>
        `;

        container.querySelectorAll(".mg-scale-card").forEach((btn) => {
          btn.onclick = () => {
            if (verified) return;
            const id = btn.getAttribute("data-card-id");
            const card = p.cards.find((c) => c.id === id);
            const emptyIdx = slots.findIndex((s) => s === null);
            if (!card || emptyIdx < 0) return;
            ctx.playTone("pop");
            slots[emptyIdx] = card;
            lastSnappedSlot = emptyIdx;
            showBars = false;
            render();
          };
        });

        container.querySelectorAll(".mg-scale-slot").forEach((btn) => {
          btn.onclick = () => {
            if (verified) return;
            const idx = Number(btn.getAttribute("data-slot-idx"));
            if (!slots[idx]) return;
            ctx.playTone("pop");
            slots[idx] = null;
            showBars = false;
            render();
          };
        });

        const resetBtn = container.querySelector("#mgScaleResetBtn");
        if (resetBtn) {
          resetBtn.onclick = () => {
            slots = new Array(p.cards.length).fill(null);
            showBars = false;
            render();
          };
        }

        const checkBtn = container.querySelector("#mgScaleCheckBtn");
        if (checkBtn) {
          checkBtn.onclick = () => {
            if (!slots.every(Boolean) || verified) return;
            showBars = true;
            let isAscending = true;
            for (let i = 1; i < slots.length; i++) {
              if (slots[i].val <= slots[i - 1].val + 1e-9) {
                isAscending = false;
                break;
              }
            }

            if (isAscending) {
              verified = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 42, ["#818CF8", "#34D399", "#FACC15"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `⚖️ 數感滿分！＋${gained} 分`, "indigo");
              }
              setFeedback(
                "ok",
                `⚖️ 排序完全正確！睇下長度條：乘真分數（&lt; 1）會縮細、乘 1 不變、乘帶分數（&gt; 1）會放大！（＋${gained} 分）`
              );
              if (ctx.mode === "arcade") {
                runtime.addTimeout(() => loadPuzzle(), 700);
              }
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              render();
              setFeedback(
                "warn",
                "個天平仲未平呀！提示：先搵乘數最細嘅真分數放左邊，乘 1 放中間，乘帶分數（大過 1）放右邊，點擊上方卡片即可調位！"
              );
            }
          };
        }

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (levelIdx < SCALING_EXPLORE_LEVELS.length - 1) {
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

  window.P5MiniGames.registerTopicGames("p5_fraction_mul", [
    antPantryGame,
    chocolateAreaGame,
    scalingSortGame
  ]);
})();
