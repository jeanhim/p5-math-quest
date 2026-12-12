/* =========================================================================
   P5-Math-Quest 小遊戲卡帶：中國數字和羅馬數字 (p5_ancient_numerals · 5E1)
   1. an_chinese_cheque — 🏮 小小銀行支票寫大寫（中阿雙向防塗改練習）
   2. an_roman_forge    — 🏛️ 羅馬石板鑄造坊（左減右加鑄造與連寫 3 次防呆）
   3. an_numeral_clash  — ⚖️ 古今數字大比拼（中文大寫 vs 羅馬數字天平對決）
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

  const ROMAN_SLABS = [
    { sym: "M", val: 1000 },
    { sym: "CM", val: 900 },
    { sym: "D", val: 500 },
    { sym: "CD", val: 400 },
    { sym: "C", val: 100 },
    { sym: "XC", val: 90 },
    { sym: "L", val: 50 },
    { sym: "XL", val: 40 },
    { sym: "X", val: 10 },
    { sym: "IX", val: 9 },
    { sym: "V", val: 5 },
    { sym: "IV", val: 4 },
    { sym: "I", val: 1 }
  ];

  function toCanonicalRoman(num) {
    let rem = num;
    let out = "";
    for (const item of ROMAN_SLABS) {
      while (rem >= item.val) {
        out += item.sym;
        rem -= item.val;
      }
    }
    return out;
  }

  const ROMAN_CHAR_VAL = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const VALID_SUBTRACTIVE_PAIRS = { IV: 4, IX: 9, XL: 40, XC: 90, CD: 400, CM: 900 };

  function evaluateRomanSequence(str) {
    let total = 0;
    let illegalPair = null;
    let i = 0;
    while (i < str.length) {
      const curr = ROMAN_CHAR_VAL[str[i]] || 0;
      const next = i + 1 < str.length ? (ROMAN_CHAR_VAL[str[i + 1]] || 0) : 0;
      if (next > curr) {
        const pair = str[i] + str[i + 1];
        if (Object.prototype.hasOwnProperty.call(VALID_SUBTRACTIVE_PAIRS, pair)) {
          total += VALID_SUBTRACTIVE_PAIRS[pair];
          i += 2;
        } else {
          if (!illegalPair) illegalPair = pair;
          total += next - curr;
          i += 2;
        }
      } else {
        total += curr;
        i += 1;
      }
    }
    return { total, illegalPair };
  }

  // =========================================================================
  // 小遊戲 1：🏮 小小銀行支票寫大寫（中阿雙向轉換）
  // =========================================================================
  const CHEQUE_EXPLORE_LEVELS = [
    {
      kind: "build",
      prompt: "請在銀行支票上寫出阿拉伯數字「358 元」的中國大寫金額：",
      arabicDisplay: "HK$ 358",
      tokens: ["參", "佰", "伍", "拾", "捌", "零"],
      target: "參佰伍拾捌",
      traps: {
        "參伍捌": "⚠️ 銀行支票要連埋數位（佰、拾）一齊寫先防塗改：參佰伍拾捌！"
      },
      hint: "提示：3＝參、5＝伍、8＝捌，記得加上「佰」同「拾」。"
    },
    {
      kind: "pick",
      prompt: "支票上的大寫金額寫著「肆仟零陸拾貳元」，即代表阿拉伯數字多少元？",
      chequeText: "肆仟零陸拾貳元正",
      answer: "4062",
      trap: "4620",
      trapMsg: "⚠️ 留意「肆仟」後面有個「零」，代表百位係 0，所以係 4062（唔係 4620）！",
      options: ["4062", "4620", "4026", "4602"]
    },
    {
      kind: "build",
      prompt: "把阿拉伯數字「7009 元」寫成標準中國大寫（中間連續兩個 0 點處理？）：",
      arabicDisplay: "HK$ 7,009",
      tokens: ["柒", "仟", "零", "零", "玖", "佰"],
      target: "柒仟零玖",
      traps: {
        "柒仟零零玖": "⚠️ 中間連續兩個 0 只寫一個「零」，唔好寫成「零零」呀！",
        "柒仟玖": "⚠️ 中間百位同十位係 0，一定要補寫一個「零」！"
      },
      hint: "提示：中間連續兩個 0 合起來只寫一個「零」，得出「柒仟零玖」。"
    },
    {
      kind: "pick",
      prompt: "支票上寫著「捌萬零參佰元正」，代表阿拉伯數字多少元？",
      chequeText: "捌萬零參佰元正",
      answer: "80300",
      trap: "8300",
      trapMsg: "⚠️ 開頭係「捌萬」（五位數！），仟位係 0、百位係 3，十位同個位都係 0，即 80300！",
      options: ["80300", "8300", "80030", "8030"]
    },
    {
      kind: "build",
      prompt: "終極支票挑戰！寫出「10450 元」的標準中國大寫金額：",
      arabicDisplay: "HK$ 10,450",
      tokens: ["壹", "萬", "零", "肆", "佰", "伍", "拾"],
      target: "壹萬零肆佰伍拾",
      traps: {
        "壹萬肆佰伍拾": "⚠️ 仟位係 0，必須補寫「零」變成「壹萬零肆佰伍拾」！"
      },
      hint: "提示：萬位 1＝壹萬，仟位 0 補「零」，450＝肆佰伍拾（末尾 0 唔寫）。"
    }
  ];

  const CHEQUE_ARCADE_POOL = [
    ...CHEQUE_EXPLORE_LEVELS,
    {
      kind: "pick",
      prompt: "支票寫著「陸仟零玖拾元正」，即是多少元？",
      chequeText: "陸仟零玖拾元正",
      answer: "6090",
      trap: "6900",
      trapMsg: "⚠️ 陸仟後面有「零」，百位為 0，所以是 6090！",
      options: ["6090", "6900", "6009", "9060"]
    },
    {
      kind: "pick",
      prompt: "支票寫著「貳萬伍仟零肆元正」，即是多少元？",
      chequeText: "貳萬伍仟零肆元正",
      answer: "25004",
      trap: "25040",
      trapMsg: "⚠️ 零後面直接係「肆」（個位），百位同十位都係 0，所以係 25004！",
      options: ["25004", "25040", "25400", "20504"]
    },
    {
      kind: "build",
      prompt: "寫出「4208 元」的中國大寫支票寫法：",
      arabicDisplay: "HK$ 4,208",
      tokens: ["肆", "仟", "貳", "佰", "零", "捌", "拾"],
      target: "肆仟貳佰零捌",
      traps: { "肆仟貳佰捌": "⚠️ 十位係 0，記得補寫「零」！" },
      hint: "4000(肆仟) ＋ 200(貳佰) ＋ 0(零) ＋ 8(捌)。"
    },
    {
      kind: "build",
      prompt: "寫出「9060 元」的中國大寫支票寫法：",
      arabicDisplay: "HK$ 9,060",
      tokens: ["玖", "仟", "零", "陸", "拾", "佰"],
      target: "玖仟零陸拾",
      traps: { "玖仟陸拾": "⚠️ 百位係 0，要補寫「零」！" },
      hint: "末尾個位的 0 唔使寫「零」。"
    }
  ];

  let activeChequeCleanup = null;

  const chineseChequeGame = {
    gameId: "an_chinese_cheque",
    topicId: "p5_ancient_numerals",
    title: "小小銀行支票寫大寫",
    badge: "中阿互轉",
    icon: "🏮",
    themeColor: "amber",
    shortDesc: "化身小小銀行家填寫與核對大寫防塗改支票，徹底攻克中間零與末尾零陷阱！",
    conceptTag: "中國大寫數字",

    mount(container, ctx) {
      if (activeChequeCleanup) activeChequeCleanup();
      const runtime = createRuntimeTracker(ctx, finishGame);
      activeChequeCleanup = () => runtime.dispose();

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
            ? CHEQUE_EXPLORE_LEVELS[levelIdx]
            : CHEQUE_ARCADE_POOL[Math.floor(Math.random() * CHEQUE_ARCADE_POOL.length)];
        puzzle =
          spec.kind === "build"
            ? Object.assign({}, spec, { shuffledTokens: shuffle(spec.tokens) })
            : Object.assign({}, spec, { shuffledOptions: shuffle(spec.options) });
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
              ? `探索第 ${levelIdx + 1} ／ ${CHEQUE_EXPLORE_LEVELS.length} 張`
              : `已簽發 ${solvedCount} 張`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : null
        });
      }

      function finishGame() {
        runtime.dispose();
        const coinsEarned =
          ctx.mode === "explore" ? 85 : Math.min(180, Math.max(20, Math.round(score / 8)));
        ctx.recordResult("an_chinese_cheque", ctx.mode, score, ctx.mode === "explore");
        ctx.awardCoins(coinsEarned);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "🏮 小小銀行家 · 大寫滿分！" : "⚡ 銀行支票 · 60 秒挑戰結算",
          subtitle: `成功無誤簽發及核對了 ${solvedCount} 張大寫防塗改支票！`,
          score,
          coinsEarned,
          cleared: ctx.mode === "explore" || solvedCount > 0,
          detailText: "支票秘笈：零壹貳參肆伍陸柒捌玖拾佰仟萬；中間連續幾個 0 只寫一個「零」，末尾 0 不寫！"
        });
      }

      function setFeedback(kind, htmlMsg) {
        const box = container.querySelector("#mgChequeFeedback");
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

        let bodyHtml = "";
        if (p.kind === "build") {
          const placedTokens = placedIndices.map((i) => p.shuffledTokens[i]);
          const slotsHtml =
            placedTokens.length > 0
              ? placedTokens
                  .map(
                    (tok, sIdx) => `
                      <button type="button" data-slot-idx="${sIdx}" ${verified ? "disabled" : ""}
                        class="mg-cheque-slot${lastPlacedSlotIdx === sIdx ? " mg-tile-snap" : ""} px-3.5 py-2 rounded-xl border-2 border-amber-500 bg-white hover:bg-rose-50 font-black text-xl text-amber-950 btn-3d transition">
                        ${ctx.escapeHtml(tok)}
                      </button>
                    `
                  )
                  .join("")
              : `<span class="text-sm font-bold text-amber-700/70">👆 請點選下方漢字積木依序填寫支票金額（點上方可退回）</span>`;

          const tokensHtml = p.shuffledTokens
            .map((tok, tIdx) => {
              const used = placedIndices.includes(tIdx);
              return `
                <button type="button" data-token-idx="${tIdx}" data-token="${ctx.escapeHtml(tok)}" ${used || verified ? "disabled" : ""}
                  class="mg-cheque-token px-4 py-3 rounded-2xl border-2 font-black text-xl btn-3d transition ${
                    used || verified
                      ? "bg-slate-100 border-slate-200 text-slate-400 opacity-40 cursor-not-allowed"
                      : "bg-white hover:bg-amber-50 border-amber-300 text-slate-900"
                  }">
                  ${ctx.escapeHtml(tok)}
                </button>
              `;
            })
            .join("");

          lastPlacedSlotIdx = -1;
          const preview = placedTokens.length > 0 ? placedTokens.join("") + "元正" : "（未填寫）";
          const stampHtml = verified
            ? `<div class="mg-stamp-slam inline-block px-3 py-1 rounded-xl border-2 border-rose-600 text-rose-600 bg-rose-50/95 font-black text-xs sm:text-sm shadow-xs">✅ 已核准簽發</div>`
            : "";

          bodyHtml = `
            <div class="cheque-paper rounded-3xl p-4 sm:p-5 border-2 border-amber-300 shadow-sm space-y-3 relative overflow-hidden">
              <div class="flex items-center justify-between border-b-2 border-dashed border-amber-300 pb-2 gap-2 flex-wrap">
                <span class="font-black text-amber-900 text-sm">🏦 小五冒險銀行 · 現金支票</span>
                <div class="flex items-center gap-2">
                  ${stampHtml}
                  <span translate="no" class="notranslate px-3 py-1 rounded-xl bg-amber-500 text-white font-black text-base sm:text-lg">${ctx.escapeHtml(p.arabicDisplay)}</span>
                </div>
              </div>
              <div class="text-xs font-bold text-amber-800">大寫金額預覽：<span class="text-base font-black text-slate-900">${ctx.escapeHtml(preview)}</span></div>
              <div class="min-h-[72px] bg-white/85 rounded-2xl border-2 border-dashed border-amber-400 p-3 flex flex-wrap items-center justify-center gap-2">
                ${slotsHtml}
              </div>
            </div>

            <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2.5">
              <div class="text-xs font-black text-slate-600">🧱 點擊大寫漢字磚拼出金額：</div>
              <div class="flex flex-wrap items-center justify-center gap-2.5">
                ${tokensHtml}
              </div>
            </div>
          `;
        } else {
          const stampPickHtml = verified
            ? `<div class="mg-stamp-slam inline-block px-3 py-1 rounded-xl border-2 border-rose-600 text-rose-600 bg-rose-50/95 font-black text-xs sm:text-sm shadow-xs ml-2">✅ 已核准簽發</div>`
            : "";
          bodyHtml = `
            <div class="cheque-paper rounded-3xl p-5 border-2 border-amber-300 shadow-sm text-center space-y-2 relative overflow-hidden">
              <div class="text-xs font-black text-amber-700 flex items-center justify-center flex-wrap gap-1">
                <span>🏦 支票大寫金額欄</span>
                ${stampPickHtml}
              </div>
              <div class="text-2xl sm:text-3xl font-black text-amber-950 tracking-wider bg-white/85 rounded-2xl py-3 px-4 border border-amber-200 inline-block">
                ${ctx.escapeHtml(p.chequeText)}
              </div>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              ${p.shuffledOptions
                .map(
                  (opt) => `
                    <button type="button" translate="no" data-value="${ctx.escapeHtml(opt)}" ${verified ? "disabled" : ""}
                      class="mg-answer-btn notranslate option-btn rounded-2xl border-2 border-amber-200 bg-amber-50 hover:bg-amber-100 p-3 font-black text-xl sm:text-2xl text-slate-900 flex items-center justify-center btn-3d transition">
                      HK$ ${ctx.escapeHtml(opt)}
                    </button>
                  `
                )
                .join("")}
            </div>
          `;
        }

        const footerHtml =
          verified && ctx.mode === "explore"
            ? `
              <div class="flex justify-end pt-2">
                <button type="button" id="mgNextStageBtn"
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-base btn-3d">
                  ${levelIdx < CHEQUE_EXPLORE_LEVELS.length - 1 ? "下一張支票 ➔" : "完成探索領金幣 🎉"}
                </button>
              </div>
            `
            : p.kind === "build"
            ? `
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button type="button" id="mgChequeResetBtn" ${verified ? "disabled" : ""}
                  class="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs sm:text-sm">
                  ↩️ 清空重寫
                </button>
                <button type="button" id="mgChequeCheckBtn" ${placedIndices.length === 0 || verified ? "disabled" : ""}
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-sm sm:text-base btn-3d disabled:opacity-45">
                  🏮 核對並蓋印簽發
                </button>
              </div>
            `
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5 text-base sm:text-lg font-black text-amber-950">
              ${ctx.escapeHtml(p.prompt)}
            </div>
            ${bodyHtml}
            <div id="mgChequeFeedback" class="hidden"></div>
            ${footerHtml}
          </div>
        `;

        if (p.kind === "build") {
          container.querySelectorAll(".mg-cheque-token").forEach((btn) => {
            btn.onclick = () => {
              if (verified) return;
              const idx = Number(btn.getAttribute("data-token-idx"));
              if (placedIndices.includes(idx)) return;
              ctx.playTone("pop");
              placedIndices.push(idx);
              lastPlacedSlotIdx = placedIndices.length - 1;
              render();
            };
          });
          container.querySelectorAll(".mg-cheque-slot").forEach((btn) => {
            btn.onclick = () => {
              if (verified) return;
              const sIdx = Number(btn.getAttribute("data-slot-idx"));
              ctx.playTone("pop");
              placedIndices.splice(sIdx, 1);
              render();
            };
          });
          const resetBtn = container.querySelector("#mgChequeResetBtn");
          if (resetBtn) {
            resetBtn.onclick = () => {
              placedIndices = [];
              render();
            };
          }
          const checkBtn = container.querySelector("#mgChequeCheckBtn");
          if (checkBtn) {
            checkBtn.onclick = () => {
              if (placedIndices.length === 0 || verified) return;
              const built = placedIndices.map((i) => p.shuffledTokens[i]).join("");
              if (built === p.target) {
                verified = true;
                solvedCount++;
                combo++;
                const gained = 100 + (combo >= 2 ? combo * 20 : 0);
                score += gained;
                ctx.playTone(combo >= 2 ? "crit" : "laser");
                syncHud();
                render();
                if (ctx.vfx) {
                  ctx.vfx.burst(50, 40, ["#FBBF24", "#F43F5E", "#34D399"], combo >= 2 ? 14 : 10);
                  ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🏮 支票核准！＋${gained} 分`, "gold");
                }
                setFeedback("ok", `💥 支票簽發成功！「${ctx.escapeHtml(p.target)}元正」（＋${gained} 分）！`);
                if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 550);
              } else {
                ctx.playTone("wrong");
                combo = 0;
                syncHud();
                if (ctx.vfx) ctx.vfx.shakeStage();
                const msg = (p.traps && p.traps[built]) || p.hint;
                setFeedback("warn", ctx.escapeHtml(msg));
              }
            };
          }
        } else {
          container.querySelectorAll(".mg-answer-btn").forEach((btn) => {
            btn.onclick = () => {
              if (verified) return;
              const chosen = btn.getAttribute("data-value");
              if (chosen === p.answer) {
                verified = true;
                solvedCount++;
                combo++;
                const gained = 100 + (combo >= 2 ? combo * 20 : 0);
                score += gained;
                ctx.playTone(combo >= 2 ? "crit" : "laser");
                syncHud();
                render();
                if (ctx.vfx) {
                  ctx.vfx.burst(50, 42, ["#FBBF24", "#F43F5E", "#34D399"], combo >= 2 ? 14 : 10);
                  ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🏮 核對無誤！＋${gained} 分`, "gold");
                }
                const rightBtn = container.querySelector(`.mg-answer-btn[data-value="${p.answer}"]`);
                if (rightBtn) {
                  rightBtn.className =
                    "mg-answer-btn notranslate option-btn rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3 font-black text-xl sm:text-2xl text-emerald-950 flex items-center justify-center";
                }
                setFeedback("ok", `💥 核對無誤！HK$ ${p.answer}（＋${gained} 分）！`);
                if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 520);
              } else {
                ctx.playTone("wrong");
                combo = 0;
                syncHud();
                if (ctx.vfx) ctx.vfx.shakeStage();
                btn.disabled = true;
                btn.classList.add("opacity-40", "bg-rose-100");
                setFeedback("warn", chosen === p.trap ? p.trapMsg : "唔啱數呀，再逐個數位數一次！");
              }
            };
          });
        }

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (levelIdx < CHEQUE_EXPLORE_LEVELS.length - 1) {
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
      if (activeChequeCleanup) {
        activeChequeCleanup();
        activeChequeCleanup = null;
      }
    }
  };

  // =========================================================================
  // 小遊戲 2：🏛️ 羅馬石板鑄造坊（阿拉伯 ➔ 羅馬標準鑄造）
  // =========================================================================
  const FORGE_EXPLORE_TARGETS = [14, 49, 74, 490, 1997];
  const FORGE_ARCADE_TARGETS = [14, 19, 24, 38, 44, 49, 64, 79, 94, 149, 440, 490, 940, 1490, 1997];
  let activeForgeCleanup = null;

  const romanForgeGame = {
    gameId: "an_roman_forge",
    topicId: "p5_ancient_numerals",
    title: "羅馬石板鑄造坊",
    badge: "左減右加",
    icon: "🏛️",
    themeColor: "indigo",
    shortDesc: "點選羅馬數字石板鑄造指定數字，自動偵測並攔截「連寫 4 次」違規石碑！",
    conceptTag: "羅馬數字寫法",

    mount(container, ctx) {
      if (activeForgeCleanup) activeForgeCleanup();
      const runtime = createRuntimeTracker(ctx, finishGame);
      activeForgeCleanup = () => runtime.dispose();

      let levelIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let targetNum = 14;
      let targetRoman = "XIV";
      let forgedSlabs = [];
      let lastForgedIdx = -1;
      let verified = false;

      function loadPuzzle() {
        targetNum =
          ctx.mode === "explore"
            ? FORGE_EXPLORE_TARGETS[levelIdx]
            : FORGE_ARCADE_TARGETS[Math.floor(Math.random() * FORGE_ARCADE_TARGETS.length)];
        targetRoman = toCanonicalRoman(targetNum);
        forgedSlabs = [];
        lastForgedIdx = -1;
        verified = false;
        syncHud();
        render();
      }

      function syncHud() {
        ctx.setHud({
          stageText:
            ctx.mode === "explore"
              ? `探索第 ${levelIdx + 1} ／ ${FORGE_EXPLORE_TARGETS.length} 塊`
              : `已鑄造 ${solvedCount} 塊`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : null
        });
      }

      function finishGame() {
        runtime.dispose();
        const coinsEarned =
          ctx.mode === "explore" ? 85 : Math.min(180, Math.max(20, Math.round(score / 8)));
        ctx.recordResult("an_roman_forge", ctx.mode, score, ctx.mode === "explore");
        ctx.awardCoins(coinsEarned);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "🏛️ 羅馬鑄造大師 · 全數通關！" : "⚡ 羅馬鑄造坊 · 60 秒挑戰結算",
          subtitle: `成功鑄造出 ${solvedCount} 塊符合古羅馬規範的數字石碑！`,
          score,
          coinsEarned,
          cleared: ctx.mode === "explore" || solvedCount > 0,
          detailText: "羅馬數字黃金法則：左減右加，同一個基本符號最多連寫 3 次（遇到 4 或 9 改用 IV、IX、XL、XC、CD、CM）！"
        });
      }

      function setFeedback(kind, htmlMsg) {
        const box = container.querySelector("#mgRomanFeedback");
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
        if (runtime.isDestroyed()) return;
        const forgedText = forgedSlabs.map((s) => s.sym).join("");
        const evalRes = evaluateRomanSequence(forgedText);
        const forgedSum = evalRes.total;
        const hasIllegalPair = Boolean(evalRes.illegalPair);

        const slabTrayHtml = ROMAN_SLABS.map(
          (item) => `
            <button type="button" translate="no" data-roman-slab="${item.sym}" ${verified ? "disabled" : ""}
              class="notranslate px-3 py-2.5 rounded-2xl border-2 ${
                item.sym.length === 2
                  ? "border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-950"
                  : "border-indigo-200 bg-white hover:bg-indigo-50 text-slate-900"
              } font-black flex flex-col items-center justify-center min-w-[60px] btn-3d transition ${verified ? "opacity-45 cursor-not-allowed" : ""}">
              <span class="text-lg sm:text-xl leading-none">${item.sym}</span>
              <span class="text-[11px] font-bold text-slate-500 mt-1">${item.val}</span>
            </button>
          `
        ).join("");

        const forgedBadges =
          forgedSlabs.length > 0
            ? forgedSlabs
                .map(
                  (s, idx) => `
                    <button type="button" translate="no" data-forged-idx="${idx}" ${verified ? "disabled" : ""}
                      class="notranslate${lastForgedIdx === idx ? " mg-stone-drop" : ""} px-3.5 py-2 rounded-xl border-2 border-emerald-400 bg-emerald-50 font-black text-xl text-emerald-950">
                      ${s.sym}
                    </button>
                  `
                )
                .join("")
            : `<span class="text-sm font-bold text-slate-400">👆 請點選下方羅馬石板鑄造出「${targetNum}」</span>`;

        const actionBar =
          verified && ctx.mode === "explore"
            ? `
              <div class="flex justify-end pt-2">
                <button type="button" id="mgNextStageBtn"
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-base btn-3d">
                  ${levelIdx < FORGE_EXPLORE_TARGETS.length - 1 ? "下一塊石碑 ➔" : "完成探索領金幣 🎉"}
                </button>
              </div>
            `
            : `
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div class="flex items-center gap-2">
                  <button type="button" id="mgRomanUndoBtn" ${forgedSlabs.length === 0 || verified ? "disabled" : ""}
                    class="px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs sm:text-sm disabled:opacity-40">
                    ⌫ 退一塊
                  </button>
                  <button type="button" id="mgRomanResetBtn" ${forgedSlabs.length === 0 || verified ? "disabled" : ""}
                    class="px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs sm:text-sm disabled:opacity-40">
                    ↩️ 清空
                  </button>
                </div>
                <button type="button" id="mgRomanCheckBtn" ${forgedSlabs.length === 0 || verified ? "disabled" : ""}
                  class="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-sm sm:text-base btn-3d disabled:opacity-45">
                  🏛️ 驗證鑄造石碑
                </button>
              </div>
            `;

        lastForgedIdx = -1;
        const glowCls = verified ? " mg-temple-glow border-amber-400 bg-amber-50/40" : " border-indigo-300 bg-slate-50";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4">
              <div class="text-base sm:text-lg font-black text-indigo-950">
                請用最標準的羅馬數字寫法鑄造：<span translate="no" class="notranslate text-2xl sm:text-3xl text-indigo-700 ml-1">${targetNum}</span>
              </div>
              <span class="px-3 py-1 rounded-full bg-white border border-indigo-300 text-indigo-800 text-xs font-black">
                目前鑄造總值：${hasIllegalPair ? `⚠️ 無效左減（${ctx.escapeHtml(evalRes.illegalPair)}）` : forgedSum}
              </span>
            </div>

            <div id="mgRomanAltar" class="border-2 border-dashed rounded-2xl p-4 min-h-[82px] flex flex-col items-center justify-center gap-2${glowCls}">
              <div class="flex flex-wrap items-center justify-center gap-2">${forgedBadges}</div>
              ${
                forgedText
                  ? hasIllegalPair
                    ? `<div translate="no" class="notranslate text-xs font-black text-rose-700">合成石碑：${forgedText}（⚠️ 含無效左減組合 ${ctx.escapeHtml(evalRes.illegalPair)}）</div>`
                    : `<div translate="no" class="notranslate text-xs font-black text-indigo-700">合成石碑：${forgedText}（＝ ${forgedSum}）</div>`
                  : ""
              }
            </div>

            <div class="bg-amber-50/50 border border-amber-200 rounded-2xl p-3.5 space-y-2">
              <div class="text-xs font-black text-amber-800">🪨 羅馬石板工坊（白色＝基本符碼，紫色＝左減組合）：</div>
              <div class="flex flex-wrap items-center justify-center gap-2">
                ${slabTrayHtml}
              </div>
            </div>

            <div id="mgRomanFeedback" class="hidden"></div>
            ${actionBar}
          </div>
        `;

        container.querySelectorAll("[data-roman-slab]").forEach((btn) => {
          btn.onclick = () => {
            if (verified || forgedSlabs.length >= 12) return;
            const sym = btn.getAttribute("data-roman-slab");
            const found = ROMAN_SLABS.find((s) => s.sym === sym);
            if (!found) return;
            ctx.playTone("pop");
            forgedSlabs.push(found);
            lastForgedIdx = forgedSlabs.length - 1;
            render();
          };
        });

        container.querySelectorAll("[data-forged-idx]").forEach((btn) => {
          btn.onclick = () => {
            if (verified) return;
            const idx = Number(btn.getAttribute("data-forged-idx"));
            ctx.playTone("pop");
            forgedSlabs.splice(idx, 1);
            render();
          };
        });

        const undoBtn = container.querySelector("#mgRomanUndoBtn");
        if (undoBtn) {
          undoBtn.onclick = () => {
            forgedSlabs.pop();
            render();
          };
        }

        const resetBtn = container.querySelector("#mgRomanResetBtn");
        if (resetBtn) {
          resetBtn.onclick = () => {
            forgedSlabs = [];
            render();
          };
        }

        const checkBtn = container.querySelector("#mgRomanCheckBtn");
        if (checkBtn) {
          checkBtn.onclick = () => {
            if (forgedSlabs.length === 0 || verified) return;
            const forgedStr = forgedSlabs.map((s) => s.sym).join("");
            const evalRes = evaluateRomanSequence(forgedStr);
            const sumVal = evalRes.total;

            if (forgedStr === targetRoman) {
              verified = true;
              solvedCount++;
              combo++;
              const gained = 100 + (combo >= 2 ? combo * 20 : 0);
              score += gained;
              ctx.playTone(combo >= 2 ? "crit" : "win");
              syncHud();
              render();
              if (ctx.vfx) {
                ctx.vfx.burst(50, 42, ["#FBBF24", "#818CF8", "#FFFFFF"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `🏛️ 鑄造成功！＋${gained} 分`, "gold");
              }
              setFeedback("ok", `🏛️ 鑄造成功！${targetNum} ＝ <span translate="no" class="notranslate">${targetRoman}</span>（＋${gained} 分）！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 550);
            } else if (evalRes.illegalPair) {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              setFeedback("warn", `⚠️「<span translate="no" class="notranslate">${ctx.escapeHtml(evalRes.illegalPair)}</span>」唔係合法羅馬左減寫法！只有 IV、IX、XL、XC、CD、CM 六款左減組合可以用呀！`);
            } else if (/I{4}|X{4}|C{4}|M{4}/.test(forgedStr)) {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback("warn", "⚠️ 同一個羅馬符號最多連寫 3 次！請改用左減石板（例如 IV、IX、XL、XC、CD、CM）！");
            } else if (/V{2}|L{2}|D{2}/.test(forgedStr)) {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              setFeedback("warn", "⚠️ 符號 V（5）、L（50）、D（500）唔可以重複連寫！請改用更大型嘅基本符號（如 X、C、M）。");
            } else if (sumVal === targetNum) {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback("warn", "⚠️ 總數值啱咗，但順序或寫法唔符合標準羅馬規範！記住由大到小排列並善用左減石板（如 IV、XL、CM）。");
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              setFeedback("warn", `目前總值係 ${sumVal}，目標係 ${targetNum}！請再增減或調整石板組合！`);
            }
          };
        }

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (levelIdx < FORGE_EXPLORE_TARGETS.length - 1) {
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
      if (activeForgeCleanup) {
        activeForgeCleanup();
        activeForgeCleanup = null;
      }
    }
  };

  // =========================================================================
  // 小遊戲 3：⚖️ 古今數字大比拼（中國大寫 vs 羅馬數字）
  // =========================================================================
  const CLASH_EXPLORE_LEVELS = [
    { leftText: "肆佰玖拾", leftVal: 490, rightRoman: "CDXC", rightVal: 490, winner: "equal" },
    { leftText: "陸拾肆", leftVal: 64, rightRoman: "XLVI", rightVal: 46, winner: "left" },
    { leftText: "捌佰玖拾", leftVal: 890, rightRoman: "CMIV", rightVal: 904, winner: "right" },
    { leftText: "壹仟肆佰", leftVal: 1400, rightRoman: "MCD", rightVal: 1400, winner: "equal" },
    { leftText: "壹仟玖佰玖拾", leftVal: 1990, rightRoman: "MCMXCV", rightVal: 1995, winner: "right" }
  ];

  const CLASH_ARCADE_POOL = [
    ...CLASH_EXPLORE_LEVELS,
    { leftText: "肆拾玖", leftVal: 49, rightRoman: "LXIX", rightVal: 69, winner: "right" },
    { leftText: "玖拾肆", leftVal: 94, rightRoman: "XCIV", rightVal: 94, winner: "equal" },
    { leftText: "柒拾陸", leftVal: 76, rightRoman: "LXXIV", rightVal: 74, winner: "left" },
    { leftText: "肆佰零玖", leftVal: 409, rightRoman: "CDXI", rightVal: 411, winner: "right" },
    { leftText: "伍佰陸拾", leftVal: 560, rightRoman: "DLX", rightVal: 560, winner: "equal" }
  ];

  let activeClashCleanup = null;

  const numeralClashGame = {
    gameId: "an_numeral_clash",
    topicId: "p5_ancient_numerals",
    title: "古今數字大比拼",
    badge: "大小對決",
    icon: "⚖️",
    themeColor: "emerald",
    shortDesc: "左盤中國大寫對決右盤羅馬石碑，瞬間換算並用天平一分高下！",
    conceptTag: "跨系統數值比較",

    mount(container, ctx) {
      if (activeClashCleanup) activeClashCleanup();
      const runtime = createRuntimeTracker(ctx, finishGame);
      activeClashCleanup = () => runtime.dispose();

      let levelIdx = 0;
      let score = 0;
      let combo = 0;
      let solvedCount = 0;
      let puzzle = null;
      let answered = false;
      let beamState = "even";

      function loadPuzzle() {
        puzzle =
          ctx.mode === "explore"
            ? CLASH_EXPLORE_LEVELS[levelIdx]
            : CLASH_ARCADE_POOL[Math.floor(Math.random() * CLASH_ARCADE_POOL.length)];
        answered = false;
        beamState = "even";
        syncHud();
        render();
      }

      function syncHud() {
        ctx.setHud({
          stageText:
            ctx.mode === "explore"
              ? `探索第 ${levelIdx + 1} ／ ${CLASH_EXPLORE_LEVELS.length} 回`
              : `已對決 ${solvedCount} 組`,
          scoreText: `${score} 分`,
          comboText: combo >= 2 ? `🔥 x${combo} 連擊` : "",
          timeLeft: ctx.mode === "arcade" ? runtime.getTimeLeft() : null
        });
      }

      function finishGame() {
        runtime.dispose();
        const coinsEarned =
          ctx.mode === "explore" ? 85 : Math.min(180, Math.max(20, Math.round(score / 8)));
        ctx.recordResult("an_numeral_clash", ctx.mode, score, ctx.mode === "explore");
        ctx.awardCoins(coinsEarned);
        ctx.finishRun({
          title: ctx.mode === "explore" ? "⚖️ 古今數字大師 · 通關認證！" : "⚡ 古今對決 · 60 秒挑戰結算",
          subtitle: `成功破解並比較了 ${solvedCount} 組中國大寫與羅馬數字！`,
          score,
          coinsEarned,
          cleared: ctx.mode === "explore" || solvedCount > 0,
          detailText: "比拼心得：先將兩邊分別換算成熟悉的阿拉伯數字，就唔會被 IV／VI 同 零 嘅陷阱呃到！"
        });
      }

      function setFeedback(kind, htmlMsg) {
        const box = container.querySelector("#mgClashFeedback");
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
                  ${levelIdx < CLASH_EXPLORE_LEVELS.length - 1 ? "下一場對決 ➔" : "完成探索領金幣 🎉"}
                </button>
              </div>
            `
            : "";

        container.innerHTML = `
          <div class="space-y-4">
            <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3.5 text-base sm:text-lg font-black text-emerald-950">
              把左邊「中國大寫數字」同右邊「羅馬數字」換算並比較大小！
            </div>

            <div class="bg-gradient-to-b from-amber-50 to-orange-50 rounded-3xl p-5 sm:p-6 border-2 border-amber-200">
              <div id="mgScaleBeam" class="mg-scale-beam ${tiltCls} mx-auto max-w-xl">
                <div class="grid grid-cols-2 gap-4 sm:gap-8 items-end">
                  <div class="bg-white rounded-2xl p-3.5 sm:p-4 border-2 border-amber-300 shadow-sm text-center">
                    <div class="text-[11px] font-black text-amber-700 mb-1">🏮 中國大寫</div>
                    <div class="text-xl sm:text-2xl font-black text-slate-900">${ctx.escapeHtml(p.leftText)}</div>
                    <div class="mt-2 text-xs font-black ${answered ? "mg-card-flip text-emerald-700 bg-emerald-50 border border-emerald-200" : "text-slate-400 bg-slate-50"} rounded-lg py-1">
                      ${answered ? `🔓 揭曉：${p.leftVal}` : `❓ 待換算`}
                    </div>
                  </div>

                  <div class="bg-white rounded-2xl p-3.5 sm:p-4 border-2 border-indigo-300 shadow-sm text-center">
                    <div class="text-[11px] font-black text-indigo-600 mb-1">🏛️ 羅馬數字</div>
                    <div translate="no" class="notranslate text-2xl sm:text-3xl font-black text-slate-900 tracking-wide">${ctx.escapeHtml(p.rightRoman)}</div>
                    <div class="mt-2 text-xs font-black ${answered ? "mg-card-flip text-emerald-700 bg-emerald-50 border border-emerald-200" : "text-slate-400 bg-slate-50"} rounded-lg py-1">
                      ${answered ? `🔓 揭曉：${p.rightVal}` : `❓ 待換算`}
                    </div>
                  </div>
                </div>
                <div class="h-3 bg-gradient-to-r from-amber-500 via-emerald-500 to-indigo-500 rounded-full mt-3 shadow-xs"></div>
              </div>
              <div class="w-0 h-0 mx-auto border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[22px] border-b-slate-700 mt-1"></div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button type="button" data-choice="left" ${answered ? "disabled" : ""}
                class="mg-balance-btn option-btn rounded-2xl border-2 border-amber-300 bg-amber-50 hover:bg-amber-100 p-3.5 font-black text-base sm:text-lg text-amber-950 btn-3d transition">
                🏮 左邊較大（左 &gt; 右）
              </button>
              <button type="button" data-choice="equal" ${answered ? "disabled" : ""}
                class="mg-balance-btn option-btn rounded-2xl border-2 border-emerald-300 bg-emerald-50 hover:bg-emerald-100 p-3.5 font-black text-base sm:text-lg text-emerald-950 btn-3d transition">
                ⚖️ 兩邊相等（＝）
              </button>
              <button type="button" data-choice="right" ${answered ? "disabled" : ""}
                class="mg-balance-btn option-btn rounded-2xl border-2 border-indigo-300 bg-indigo-50 hover:bg-indigo-100 p-3.5 font-black text-base sm:text-lg text-indigo-950 btn-3d transition">
                🏛️ 右邊較大（左 &lt; 右）
              </button>
            </div>

            <div id="mgClashFeedback" class="hidden"></div>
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
                ctx.vfx.burst(bx, 46, ["#FBBF24", "#34D399", "#818CF8"], combo >= 2 ? 14 : 10);
                ctx.vfx.floatText(combo >= 2 ? `🔥 x${combo} ＋${gained} 分！` : `⚖️ 對決勝利！＋${gained} 分`, "emerald");
              }

              const activeBtn = container.querySelector(`.mg-balance-btn[data-choice="${p.winner}"]`);
              if (activeBtn) {
                activeBtn.className =
                  "mg-balance-btn option-btn rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3.5 font-black text-base sm:text-lg text-emerald-950";
              }
              setFeedback("ok", `⚖️ 完全正確！${ctx.escapeHtml(p.leftText)} ＝ ${p.leftVal}；<span translate="no" class="notranslate">${ctx.escapeHtml(p.rightRoman)}</span> ＝ ${p.rightVal}（＋${gained} 分）！`);
              if (ctx.mode === "arcade") runtime.addTimeout(() => loadPuzzle(), 600);
            } else {
              ctx.playTone("wrong");
              combo = 0;
              syncHud();
              if (ctx.vfx) ctx.vfx.shakeStage();
              btn.disabled = true;
              btn.classList.add("opacity-40");
              setFeedback("warn", `唔啱方向呀！試下先分別將「${ctx.escapeHtml(p.leftText)}」同「<span translate="no" class="notranslate">${ctx.escapeHtml(p.rightRoman)}</span>」拆成阿拉伯數字再比較！`);
            }
          };
        });

        const nextBtn = container.querySelector("#mgNextStageBtn");
        if (nextBtn) {
          nextBtn.onclick = () => {
            if (levelIdx < CLASH_EXPLORE_LEVELS.length - 1) {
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
      if (activeClashCleanup) {
        activeClashCleanup();
        activeClashCleanup = null;
      }
    }
  };

  window.P5MiniGames.registerTopicGames("p5_ancient_numerals", [
    chineseChequeGame,
    romanForgeGame,
    numeralClashGame
  ]);
})();
