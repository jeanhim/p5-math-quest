/* =========================================================================
   P5-Math-Quest（香港小學五年級數學闖關大冒險）
   共用 RPG 遊戲引擎 & 卡帶式題庫載入器 (assets/engine.js)
   ========================================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "p5_math_quest_rpg_v3";

  // 勇者稱號與頭像解鎖表
  const HERO_RANKS = [
    { minCoins: 0, icon: "🦊", title: "Lv.1 見習小勇者" },
    { minCoins: 200, icon: "🐯", title: "Lv.2 約簡劍士" },
    { minCoins: 500, icon: "🦁", title: "Lv.3 分數騎士團長" },
    { minCoins: 900, icon: "🐉", title: "Lv.4 數學王國大魔導師" }
  ];

  // 小五全年數學課程路線圖（12 個核心單元 + 2 個增潤彩蛋關卡）
  // 日後只需將對應單元 status 由 "locked" 改為 "unlocked"，並填上 file 與 topicId 即可開放！
  const CURRICULUM_ROADMAP = [
    // 【上學期 A 冊】
    {
      id: "5N1",
      semester: "sem1_a",
      semesterLabel: "上學期 A 冊",
      unitTitle: "單元一（5N1）：多位數",
      subtitle: "第1–2課｜大數讀寫與四捨五入",
      icon: "🔢",
      status: "unlocked",
      file: "topic_04_multidigit.json",
      topicId: "p5_multi_digit"
    },
    {
      id: "5N2",
      semester: "sem1_a",
      semesterLabel: "上學期 A 冊",
      unitTitle: "單元二（5N2）：分數加減",
      subtitle: "第3–6課｜異分母加減混合",
      icon: "🍕",
      status: "unlocked",
      file: "topic_05_fraction_addsub.json",
      topicId: "p5_fraction_add_sub"
    },
    {
      id: "5M1",
      semester: "sem1_a",
      semesterLabel: "上學期 A 冊",
      unitTitle: "單元三（5M1）：面積",
      subtitle: "第7–10課｜平行四邊形、三角形、梯形與多邊形",
      icon: "📐",
      status: "unlocked",
      file: "topic_06_area.json",
      topicId: "p5_polygon_area"
    },
    // 【上學期 B 冊】
    {
      id: "5N3",
      semester: "sem1_b",
      semesterLabel: "上學期 B 冊",
      unitTitle: "單元四（5N3）：分數乘法",
      subtitle: "第11–13課｜約簡斬擊與塗色魔法陣",
      icon: "🍕",
      status: "unlocked",
      file: "topic_01_fraction_mul.json",
      topicId: "p5_fraction_mul"
    },
    {
      id: "5A1",
      semester: "sem1_b",
      semesterLabel: "上學期 B 冊",
      unitTitle: "單元五（5A1）：代數初步",
      subtitle: "第14–15課｜代數符號與代數式",
      icon: "🔤",
      status: "unlocked",
      file: "topic_02_algebra.json",
      topicId: "p5_algebra_intro"
    },
    {
      id: "5D1",
      semester: "sem1_b",
      semesterLabel: "上學期 B 冊",
      unitTitle: "單元六（5D1）：複合棒形圖",
      subtitle: "第16–17課｜圖表闡釋與製作",
      icon: "📊",
      status: "unlocked",
      file: "topic_03_barchart.json",
      topicId: "p5_compound_barchart"
    },
    {
      id: "5E1",
      semester: "sem1_b",
      semesterLabel: "上學期 B 冊",
      unitTitle: "增潤彩蛋（5E1）：中國數字和羅馬數字",
      subtitle: "第18課｜銀行大寫與古羅馬密碼",
      icon: "🏛️",
      status: "unlocked",
      file: "topic_08_ancient_numerals.json",
      topicId: "p5_ancient_numerals",
      isBonus: true
    },
    // 【下學期 A 冊】
    {
      id: "5S1",
      semester: "sem2_a",
      semesterLabel: "下學期 A 冊",
      unitTitle: "單元一（5S1）：圓",
      subtitle: "第1–2課｜圓心、半徑、直徑與畫圓",
      icon: "⭕",
      status: "unlocked",
      file: "topic_07_circle.json",
      topicId: "p5_circle"
    },
    {
      id: "5N5",
      semester: "sem2_a",
      semesterLabel: "下學期 A 冊",
      unitTitle: "單元二（5N5）：分數除法",
      subtitle: "第3–6課｜分數除法與四則混合",
      icon: "➗",
      status: "locked"
    },
    {
      id: "5S2",
      semester: "sem2_a",
      semesterLabel: "下學期 A 冊",
      unitTitle: "單元三（5S2）：立體圖形",
      subtitle: "第7–10課｜截面、頂點與稜、摺紙圖樣與球",
      icon: "🧊",
      status: "locked"
    },
    {
      id: "5E2",
      semester: "sem2_a",
      semesterLabel: "下學期 A 冊",
      unitTitle: "增潤彩蛋（5E2）：立體圖形探究",
      subtitle: "第11課｜歐拉公式大發現",
      icon: "💎",
      status: "locked",
      isBonus: true
    },
    // 【下學期 B 冊】
    {
      id: "5N4",
      semester: "sem2_b",
      semesterLabel: "下學期 B 冊",
      unitTitle: "單元四（5N4）：小數乘法",
      subtitle: "第12–14課｜小數點跳躍與近似值",
      icon: "💠",
      status: "locked"
    },
    {
      id: "5M2",
      semester: "sem2_b",
      semesterLabel: "下學期 B 冊",
      unitTitle: "單元五（5M2）：體積",
      subtitle: "第15–18課｜長方體、正方體與不規則立體",
      icon: "📦",
      status: "locked"
    },
    {
      id: "5A2",
      semester: "sem2_b",
      semesterLabel: "下學期 B 冊",
      unitTitle: "單元六（5A2）：簡易方程",
      subtitle: "第19–21課｜天平平衡與兩步方程",
      icon: "⚖️",
      status: "locked"
    }
  ];

  // 各冊混合單元小 BOSS 評估定義（當該冊 3 個核心單元均已解鎖時自動開放）
  const BOOK_ASSESSMENTS = [
    {
      examId: "exam_sem1_a",
      semester: "sem1_a",
      semesterLabel: "上學期 A 冊",
      title: "上學期 A 冊 · 小 BOSS 總評估",
      subtitle: "多位數 × 5 ＋ 分數加減 × 5 ＋ 面積 × 5",
      bossIcon: "🗿",
      bossName: "上 A 冊知識巨像王"
    },
    {
      examId: "exam_sem1_b",
      semester: "sem1_b",
      semesterLabel: "上學期 B 冊",
      title: "上學期 B 冊 · 小 BOSS 總評估",
      subtitle: "分數乘法 × 5 ＋ 代數初步 × 5 ＋ 複合棒形圖 × 5",
      bossIcon: "🐉",
      bossName: "上 B 冊魔法雙頭龍王"
    },
    {
      examId: "exam_sem2_a",
      semester: "sem2_a",
      semesterLabel: "下學期 A 冊",
      title: "下學期 A 冊 · 小 BOSS 總評估",
      subtitle: "圓 × 5 ＋ 分數除法 × 5 ＋ 立體圖形 × 5",
      bossIcon: "🧊",
      bossName: "下 A 冊幾何守衛王"
    },
    {
      examId: "exam_sem2_b",
      semester: "sem2_b",
      semesterLabel: "下學期 B 冊",
      title: "下學期 B 冊 · 小 BOSS 總評估",
      subtitle: "小數乘法 × 5 ＋ 體積 × 5 ＋ 簡易方程 × 5",
      bossIcon: "⚖️",
      bossName: "下 B 冊終極方程龍王"
    }
  ];

  let activeSemesterTab = "all";
  let activeHubTab = "map";
  let selectedMapNode = null;
  let guildTopicFilter = "all";
  let guildMode = "explore";
  let lastMiniGameReturn = "hub";

  function createDefaultRpgState() {
    return {
      exp: 0,
      lifetimeCoins: 0,
      strictMode: false,
      ownedItems: ["avatar_default", "aura_none"],
      equippedAvatar: "avatar_default",
      equippedAura: "aura_none",
      bag: {
        extraFiftyFifty: 0,
        extraShield: 0,
        coinBoost: 0
      },
      firstClearTopics: [],
      firstClearGames: []
    };
  }

  // 系統全域狀態
  let topicsData = [];
  let examsData = [];
  let userSave = {
    stars: {},
    mistakes: [],
    coins: 0,
    assessments: {},
    minigames: {},
    rpg: createDefaultRpgState()
  };

  function ensureRpgSave(parsedRpg, saveRef) {
    const targetSave = saveRef || userSave;
    const def = createDefaultRpgState();
    const curCoins = Math.max(0, Number(targetSave.coins) || 0);

    if (parsedRpg && typeof parsedRpg === "object") {
      const owned = Array.isArray(parsedRpg.ownedItems) ? parsedRpg.ownedItems.slice() : [];
      if (!owned.includes("avatar_default")) owned.push("avatar_default");
      if (!owned.includes("aura_none")) owned.push("aura_none");
      const rawBag = parsedRpg.bag && typeof parsedRpg.bag === "object" ? parsedRpg.bag : {};
      return {
        exp: Math.max(0, Math.floor(Number(parsedRpg.exp) || 0)),
        lifetimeCoins: Math.max(curCoins, Math.floor(Number(parsedRpg.lifetimeCoins) || 0)),
        strictMode: Boolean(parsedRpg.strictMode),
        ownedItems: owned,
        equippedAvatar: typeof parsedRpg.equippedAvatar === "string" && owned.includes(parsedRpg.equippedAvatar)
          ? parsedRpg.equippedAvatar
          : "avatar_default",
        equippedAura: typeof parsedRpg.equippedAura === "string" && owned.includes(parsedRpg.equippedAura)
          ? parsedRpg.equippedAura
          : "aura_none",
        bag: {
          extraFiftyFifty: Math.max(0, Math.floor(Number(rawBag.extraFiftyFifty) || 0)),
          extraShield: Math.max(0, Math.floor(Number(rawBag.extraShield) || 0)),
          coinBoost: Math.max(0, Math.floor(Number(rawBag.coinBoost) || 0))
        },
        firstClearTopics: Array.isArray(parsedRpg.firstClearTopics) ? parsedRpg.firstClearTopics.slice() : [],
        firstClearGames: Array.isArray(parsedRpg.firstClearGames) ? parsedRpg.firstClearGames.slice() : []
      };
    }

    // 向下相容遷移：依現有星數、小遊戲通關數、評估紀錄及金幣推算初始 EXP（絕不重置進度）
    const starsSum = Object.values(targetSave.stars || {}).reduce((s, n) => s + (Number(n) || 0), 0);
    const clearedTopicIds = Object.keys(targetSave.stars || {}).filter((id) => (Number(targetSave.stars[id]) || 0) >= 1);
    const clearedGameIds = Object.keys(targetSave.minigames || {}).filter(
      (id) => targetSave.minigames[id] && targetSave.minigames[id].exploreCleared
    );
    const assessedCount = Object.keys(targetSave.assessments || {}).length;
    def.exp = starsSum * 60 + clearedGameIds.length * 80 + assessedCount * 120 + Math.floor(curCoins / 4);
    def.lifetimeCoins = curCoins;
    def.firstClearTopics = clearedTopicIds;
    def.firstClearGames = clearedGameIds;
    return def;
  }

  let soundEnabled = true;
  let speedTimerInterval = null;
  let pendingTopicId = null;
  let currentCheatTopicId = null;

  let currentSession = createEmptySession();

  function createEmptySession() {
    return {
      mode: "topic",
      topicId: null,
      examId: null,
      examConfig: null,
      examRecords: [],
      isVariantMode: false,
      questions: [],
      currentIndex: 0,
      firstTryCorrect: 0,
      combo: 0,
      maxCombo: 0,
      sessionCoins: 0,
      sessionExp: 0,
      activeBuff: null,
      coinMultiplier: 1,
      bonusExpPerQ: 0,
      usedBagItems: [],
      heroHp: 100,
      monsterHp: 100,
      monsterMaxHp: 100,
      hasFailedCurrent: false,
      hitCommonMistakeCurrent: false,
      hintsRevealed: 0,
      answeredCurrent: false,
      fiftyFiftyLeft: 2,
      shieldsLeft: 1,
      shieldActive: false,
      enragedTriggered: false,
      questionStartTime: 0,
      // 約簡斬擊狀態
      selectedBubbleKey: null,
      slashedPairIds: [],
      // 塗色魔法陣狀態
      paintedRow: false,
      paintedCol: false,
      // 通分母魔法鍋狀態
      chosenLcm: null,
      // 圖形割補／分割互動狀態
      shapeSolved: false,
      // 代數符號組裝狀態
      algebraBuiltIndices: [],
      algebraSolved: false,
      // 複合棒形圖與建造師狀態
      selectedChartBarKey: null,
      barBuilderGrids: 0,
      barBuilderSolved: false,
      // 多位數分級雷達與觀察位高亮狀態
      radarSplitOn: false,
      radarHighlightOn: false,
      // 分數加減輔助：通分母配對鎖與借位切餅動畫
      helperLcmOpen: false,
      helperLcmSolved: false,
      helperBorrowOpen: false,
      // 幾何 SVG 與 L 形分割／填補視圖狀態
      polygonSliceMode: "original",
      polygonSlicerSolved: false,
      // 圓的認識與互動圓規狀態
      circlePartSolved: false,
      selectedCirclePartId: null,
      compassRadius: 3,
      compassDrawn: false,
      compassSolved: false,
      // 古今石板解碼狀態
      flippedDecodeIndices: [],
      decodeSolved: false
    };
  }

  // =========================================================================
  // 1. 課題卡帶載入器 (優先 fetch data/manifest.json；file:// 離線自動退回內建卡帶)
  // =========================================================================
  async function loadAllCartridges() {
    try {
      const res = await fetch("data/manifest.json", { cache: "no-store" });
      if (!res.ok) throw new Error("manifest HTTP " + res.status);
      const fileList = await res.json();
      if (!Array.isArray(fileList) || fileList.length === 0) {
        throw new Error("manifest 格式空或無效");
      }
      const loaded = await Promise.all(
        fileList.map(async (path) => {
          const r = await fetch(path, { cache: "no-store" });
          if (!r.ok) throw new Error("無法載入 " + path);
          return r.json();
        })
      );
      topicsData = loaded;
    } catch (err) {
      if (Array.isArray(window.P5_TOPICS_FALLBACK) && window.P5_TOPICS_FALLBACK.length > 0) {
        topicsData = JSON.parse(JSON.stringify(window.P5_TOPICS_FALLBACK));
      } else {
        console.error("無法載入任何課題卡帶：", err);
        topicsData = [];
      }
    }

    // 載入冊別混合單元小 BOSS 評估卡帶
    try {
      const exRes = await fetch("data/exams_manifest.json", { cache: "no-store" });
      if (!exRes.ok) throw new Error("exams_manifest HTTP " + exRes.status);
      const exList = await exRes.json();
      examsData = await Promise.all(
        exList.map(async (path) => {
          const r = await fetch(path, { cache: "no-store" });
          if (!r.ok) throw new Error("無法載入 " + path);
          return r.json();
        })
      );
    } catch (err) {
      if (Array.isArray(window.P5_EXAMS_FALLBACK) && window.P5_EXAMS_FALLBACK.length > 0) {
        examsData = JSON.parse(JSON.stringify(window.P5_EXAMS_FALLBACK));
      } else {
        examsData = [];
      }
    }
  }

  // =========================================================================
  // 2. LocalStorage 學生進度存取 & EXP 升級引擎
  // =========================================================================
  let pendingRestoreData = null;

  function loadProgress() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      // 向下相容舊版 v2 紀錄：若 v3 尚未建立則無痛遷移，嚴禁重置學生進度
      if (!raw) {
        raw = localStorage.getItem("p5_math_quest_rpg_v2");
      }
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          userSave.stars = parsed.stars && typeof parsed.stars === "object" ? parsed.stars : {};
          userSave.mistakes = Array.isArray(parsed.mistakes) ? parsed.mistakes : [];
          userSave.coins = Number(parsed.coins) || 0;
          userSave.assessments = parsed.assessments && typeof parsed.assessments === "object" ? parsed.assessments : {};
          userSave.minigames = parsed.minigames && typeof parsed.minigames === "object" ? parsed.minigames : {};
          userSave.rpg = ensureRpgSave(parsed.rpg, userSave);
          if (!parsed.rpg) {
            saveProgress();
          }
          return;
        }
      }
    } catch (e) {
      console.warn("無法讀取本地存檔", e);
    }
    userSave.rpg = ensureRpgSave(userSave.rpg, userSave);
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userSave));
    } catch (e) {
      console.warn("無法寫入本地存檔", e);
    }
  }

  function grantCoins(amount) {
    const n = Math.max(0, Math.floor(Number(amount) || 0));
    userSave.rpg = ensureRpgSave(userSave.rpg);
    userSave.coins = (Number(userSave.coins) || 0) + n;
    userSave.rpg.lifetimeCoins = Math.max(Number(userSave.rpg.lifetimeCoins) || 0, userSave.coins - n) + n;
    return n;
  }

  function showLevelUpBanner(levelInfo) {
    const oldBanner = document.querySelector(".rpg-levelup-toast");
    if (oldBanner) oldBanner.remove();
    const banner = document.createElement("div");
    banner.className = "rpg-levelup-toast px-6 py-3.5 rounded-3xl flex items-center gap-3 max-w-[92vw]";
    banner.innerHTML = `
      <span class="text-3xl shrink-0">🎉</span>
      <div>
        <div class="text-xs font-black text-yellow-300 tracking-wider">LEVEL UP! 勇者升級！</div>
        <div class="text-base sm:text-lg font-black">Lv.${levelInfo.level} ${escapeHtml(levelInfo.title)}</div>
      </div>
    `;
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 3500);
  }

  function grantExp(amount, reason, silentLevelUp) {
    userSave.rpg = ensureRpgSave(userSave.rpg);
    const n = Math.max(0, Math.floor(Number(amount) || 0));
    const oldInfo = window.P5RpgWorld
      ? window.P5RpgWorld.getLevelInfo(userSave.rpg.exp)
      : { level: 1, title: "見習小勇者", exp: userSave.rpg.exp, pct: 0 };
    userSave.rpg.exp += n;
    const newInfo = window.P5RpgWorld
      ? window.P5RpgWorld.getLevelInfo(userSave.rpg.exp)
      : { level: 1, title: "見習小勇者", exp: userSave.rpg.exp, pct: 0 };
    saveProgress();

    const leveledUp = newInfo.level > oldInfo.level;
    if (leveledUp && !silentLevelUp) {
      playTone("win");
      showLevelUpBanner(newInfo);
    }
    return { gained: n, leveledUp, levelInfo: newInfo, reason: reason || "" };
  }

  function getCurrentHeroRank() {
    const refCoins = Math.max(
      Number(userSave.coins) || 0,
      Number(userSave.rpg && userSave.rpg.lifetimeCoins) || 0
    );
    let current = HERO_RANKS[0];
    for (const r of HERO_RANKS) {
      if (refCoins >= r.minCoins) current = r;
    }
    return current;
  }

  // =========================================================================
  // 3. Web Audio API 街機音效合成引擎
  // =========================================================================
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  function playTone(type) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "slash") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.16);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
      } else if (type === "laser") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(1046.5, now + 0.16);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.42);
      } else if (type === "wrong") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.linearRampToValueAtTime(120, now + 0.28);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === "shield") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(660, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === "pop") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.07);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === "magic") {
        const notes = [659.25, 880, 1174.66];
        notes.forEach((freq, idx) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "sine";
          o.connect(g);
          g.connect(audioCtx.destination);
          o.frequency.setValueAtTime(freq, now + idx * 0.06);
          g.gain.setValueAtTime(0.15, now + idx * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.24);
          o.start(now + idx * 0.06);
          o.stop(now + idx * 0.06 + 0.24);
        });
      } else if (type === "block") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (type === "crit") {
        const notes = [523.25, 783.99, 1318.51];
        notes.forEach((freq, idx) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "triangle";
          o.connect(g);
          g.connect(audioCtx.destination);
          o.frequency.setValueAtTime(freq, now + idx * 0.055);
          g.gain.setValueAtTime(0.22, now + idx * 0.055);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.34);
          o.start(now + idx * 0.055);
          o.stop(now + idx * 0.055 + 0.34);
        });
      } else if (type === "win") {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "triangle";
          o.connect(g);
          g.connect(audioCtx.destination);
          o.frequency.setValueAtTime(freq, now + idx * 0.1);
          g.gain.setValueAtTime(0.2, now + idx * 0.1);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.45);
          o.start(now + idx * 0.1);
          o.stop(now + idx * 0.1 + 0.45);
        });
      }
    } catch (e) {
      // 瀏覽器不支援或未啟用音訊時靜默處理
    }
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    const btn = document.getElementById("soundToggleBtn");
    if (btn) btn.textContent = soundEnabled ? "🔊" : "🔇";
  }

  // =========================================================================
  // 4. 標準「上下直式分數」格式化渲染器 (嚴禁斜線分數出現於介面)
  // =========================================================================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function buildFracHtml(num, den, whole) {
    const frac = `<span class="frac"><span class="num">${num}</span><span class="den">${den}</span></span>`;
    if (whole !== undefined && whole !== null && whole !== "") {
      return `<span class="mixed-num"><span class="whole">${whole}</span>${frac}</span>`;
    }
    return frac;
  }

  function formatMathHTML(text) {
    if (text === null || text === undefined) return "";
    const safe = escapeHtml(text);
    return safe.replace(
      /(^|[^\w\/])(?:(\d+)\s+(\d+)\/(\d+)|\(([^()]+)\)\/([a-zA-Z0-9]+)|([a-zA-Z0-9]+)\/([a-zA-Z0-9]+))(?!\w)/g,
      (match, prefix, whole, mNum, mDen, pNum, pDen, sNum, sDen) => {
        if (whole !== undefined) {
          return `${prefix}${buildFracHtml(mNum, mDen, whole)}`;
        }
        if (pNum !== undefined) {
          return `${prefix}${buildFracHtml(pNum, pDen)}`;
        }
        return `${prefix}${buildFracHtml(sNum, sDen)}`;
      }
    );
  }

  // =========================================================================
  // 5. 怪獸頭像與圖示生成器 (優先使用 images/monster_*.png，並附 SVG 備援)
  // =========================================================================
  function getMonsterVisualHTML(type, defeated) {
    if (defeated) {
      return `<div class="text-3xl animate-pop">💫</div>`;
    }
    if (type === "bracket_slime" || type === "algebra_dragon") {
      return getMonsterSVG(type);
    }
    const imgMap = {
      slime: "images/monster_slime.png",
      golem: "images/monster_golem.png",
      dragon: "images/monster_dragon.png"
    };
    const src = imgMap[type] || imgMap.slime;
    const fallbackSvg = getMonsterSVG(type);
    return `
      <img src="${src}" alt="${type}" class="w-14 h-14 object-contain rounded-xl"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
      <div style="display:none">${fallbackSvg}</div>
    `;
  }

  function getMonsterSVG(type) {
    if (type === "bracket_slime") {
      return `<svg viewBox="0 0 64 64" class="w-13 h-13">
        <path d="M12 46 Q12 18 32 18 Q52 18 52 46 Q52 54 32 54 Q12 54 12 46 Z" fill="#A855F7" stroke="#581C87" stroke-width="3"/>
        <text x="15" y="39" font-size="18" font-weight="900" fill="#FEF08A">(</text>
        <text x="43" y="39" font-size="18" font-weight="900" fill="#FEF08A">)</text>
        <circle cx="26" cy="34" r="3.8" fill="#FFF"/><circle cx="38" cy="34" r="3.8" fill="#FFF"/>
        <circle cx="26" cy="34" r="1.8" fill="#1E293B"/><circle cx="38" cy="34" r="1.8" fill="#1E293B"/>
        <path d="M27 43 Q32 47 37 43" stroke="#FEF08A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`;
    }
    if (type === "algebra_dragon") {
      return `<svg viewBox="0 0 64 64" class="w-13 h-13">
        <polygon points="8,24 20,16 22,30" fill="#F59E0B"/>
        <polygon points="56,24 44,16 42,30" fill="#F59E0B"/>
        <circle cx="24" cy="34" r="14" fill="#EC4899" stroke="#831843" stroke-width="2.5"/>
        <circle cx="40" cy="34" r="14" fill="#8B5CF6" stroke="#4C1D95" stroke-width="2.5"/>
        <text x="20" y="38" font-size="11" font-weight="900" fill="#FEF08A">x</text>
        <text x="37" y="38" font-size="11" font-weight="900" fill="#FEF08A">y</text>
        <circle cx="23" cy="27" r="2.2" fill="#FFF"/><circle cx="41" cy="27" r="2.2" fill="#FFF"/>
      </svg>`;
    }
    if (type === "slime") {
      return `<svg viewBox="0 0 64 64" class="w-12 h-12">
        <path d="M12 46 Q12 18 32 18 Q52 18 52 46 Q52 54 32 54 Q12 54 12 46 Z" fill="#34D399" stroke="#065F46" stroke-width="3"/>
        <circle cx="24" cy="34" r="4" fill="#1E293B"/><circle cx="40" cy="34" r="4" fill="#1E293B"/>
        <path d="M26 43 Q32 48 38 43" stroke="#065F46" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`;
    }
    if (type === "golem") {
      return `<svg viewBox="0 0 64 64" class="w-12 h-12">
        <rect x="14" y="14" width="36" height="38" rx="10" fill="#94A3B8" stroke="#334155" stroke-width="3"/>
        <polygon points="22,14 27,6 32,14" fill="#F59E0B"/><polygon points="34,14 39,6 44,14" fill="#F59E0B"/>
        <rect x="20" y="25" width="9" height="6" rx="2" fill="#EF4444"/><rect x="35" y="25" width="9" height="6" rx="2" fill="#EF4444"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 64 64" class="w-12 h-12">
      <circle cx="32" cy="34" r="20" fill="#F43F5E" stroke="#881337" stroke-width="3"/>
      <circle cx="25" cy="30" r="4" fill="#FEF08A"/><circle cx="39" cy="30" r="4" fill="#FEF08A"/>
      <path d="M23 42 Q32 49 41 42" stroke="#FEF08A" stroke-width="2.5" fill="none"/>
    </svg>`;
  }

  // =========================================================================
  // 6. RPG 冒險大廳、世界地圖、主線推進、副任公會與商店
  // =========================================================================
  function getMainQuestUnits() {
    return CURRICULUM_ROADMAP.filter((u) => !u.isBonus);
  }

  function isTopicCleared(topicId) {
    return Boolean(topicId && (Number(userSave.stars && userSave.stars[topicId]) || 0) >= 1);
  }

  function isExamCleared(examId) {
    return Boolean(
      examId &&
        userSave.assessments &&
        userSave.assessments[examId] &&
        (Number(userSave.assessments[examId].bestScore) || 0) >= 60
    );
  }

  function isSemesterReadyForAssessment(semester) {
    const coreUnits = CURRICULUM_ROADMAP.filter((u) => !u.isBonus && u.semester === semester);
    return coreUnits.length > 0 && coreUnits.every((u) => u.status === "unlocked");
  }

  function getActiveMainQuest() {
    const semesterOrder = ["sem1_a", "sem1_b", "sem2_a", "sem2_b"];
    let lastUnlockedTarget = null;

    for (const sem of semesterOrder) {
      const units = CURRICULUM_ROADMAP.filter((u) => !u.isBonus && u.semester === sem);
      for (const u of units) {
        if (u.status === "unlocked" && u.topicId && topicsData.some((t) => t.topicId === u.topicId)) {
          lastUnlockedTarget = { type: "topic", id: u.topicId, semester: sem, unit: u, allCleared: false };
          if (!isTopicCleared(u.topicId)) {
            return lastUnlockedTarget;
          }
        }
      }
      const examMeta = BOOK_ASSESSMENTS.find((e) => e.semester === sem);
      if (
        examMeta &&
        isSemesterReadyForAssessment(sem) &&
        examsData.some((e) => e.examId === examMeta.examId)
      ) {
        lastUnlockedTarget = { type: "exam", id: examMeta.examId, semester: sem, examMeta, allCleared: false };
        if (!isExamCleared(examMeta.examId)) {
          return lastUnlockedTarget;
        }
      }
    }

    if (lastUnlockedTarget) {
      return Object.assign({}, lastUnlockedTarget, { allCleared: true });
    }
    const first = CURRICULUM_ROADMAP.find((u) => u.status === "unlocked" && u.topicId);
    return first ? { type: "topic", id: first.topicId, semester: first.semester, unit: first, allCleared: false } : null;
  }

  function isUnitPlayableInMode(unit) {
    if (!unit || unit.status !== "unlocked") {
      return { playable: false, reason: "老師正在為你打造呢個關卡嘅秘笈同怪獸，敬請期待！" };
    }
    if (!userSave.rpg || !userSave.rpg.strictMode) {
      return { playable: true, reason: "" };
    }
    if (isTopicCleared(unit.topicId)) {
      return { playable: true, reason: "" };
    }
    if (!unit.isBonus) {
      const core = getMainQuestUnits();
      const idx = core.findIndex((c) => c.id === unit.id);
      if (idx <= 0) return { playable: true, reason: "" };
      const prev = core[idx - 1];
      if (prev && isTopicCleared(prev.topicId)) {
        return { playable: true, reason: "" };
      }
      return {
        playable: false,
        reason: `🔒 嚴格模式：請先通關「${prev ? prev.id : "上一關"}」（獲得至少 1 星）！`
      };
    }
    const firstInSem = CURRICULUM_ROADMAP.find((u) => !u.isBonus && u.semester === unit.semester);
    if (firstInSem && isTopicCleared(firstInSem.topicId)) {
      return { playable: true, reason: "" };
    }
    return {
      playable: false,
      reason: `🔒 嚴格模式：通關本冊「${firstInSem ? firstInSem.id : "第一關"}」後開啟增潤秘境！`
    };
  }

  function isExamPlayableInMode(meta) {
    const hasExamData = examsData.some((e) => e.examId === meta.examId);
    const unlocked = isSemesterReadyForAssessment(meta.semester) && hasExamData;
    if (!unlocked) {
      return { unlocked: false, playable: false, reason: "🔒 待本冊全部 3 個核心單元開放後，就會解鎖呢隻守護小 BOSS！" };
    }
    if (!userSave.rpg || !userSave.rpg.strictMode || isExamCleared(meta.examId)) {
      return { unlocked: true, playable: true, reason: "" };
    }
    const coreInSem = CURRICULUM_ROADMAP.filter((u) => !u.isBonus && u.semester === meta.semester);
    const allCleared = coreInSem.every((u) => isTopicCleared(u.topicId));
    if (allCleared) {
      return { unlocked: true, playable: true, reason: "" };
    }
    return {
      unlocked: true,
      playable: false,
      reason: "🔒 嚴格模式：請先通關本冊全部 3 個主線課題（各獲至少 1 星），再挑戰章節小 BOSS！"
    };
  }

  function toggleStrictMode() {
    userSave.rpg = ensureRpgSave(userSave.rpg);
    userSave.rpg.strictMode = !userSave.rpg.strictMode;
    saveProgress();
    playTone("pop");
    renderHub();
    showToast(
      userSave.rpg.strictMode
        ? "🔒 已切換至「嚴格闖關模式」：須依序過關解鎖下一站！"
        : "🔓 已切換至「自由冒險模式」：可自由點擊任何已開放課題！"
    );
  }

  function setSemesterTab(tab) {
    activeSemesterTab = tab || "all";
    renderHub();
  }

  function setHubTab(tab) {
    activeHubTab = tab === "sidequests" || tab === "shop" ? tab : "map";
    syncHubTabUI();
    if (activeHubTab === "sidequests") {
      renderSideQuestGuild();
    } else if (activeHubTab === "shop") {
      renderRpgShop();
    }
  }

  function syncHubTabUI() {
    const mapBtn = document.getElementById("hubTabMap");
    const sqBtn = document.getElementById("hubTabSideQuests");
    const shopBtn = document.getElementById("hubTabShop");
    const mapPanel = document.getElementById("hubMapPanel");
    const sqPanel = document.getElementById("hubSideQuestsPanel");
    const shopPanel = document.getElementById("hubShopPanel");

    if (mapBtn) mapBtn.classList.toggle("active", activeHubTab === "map");
    if (sqBtn) sqBtn.classList.toggle("active", activeHubTab === "sidequests");
    if (shopBtn) shopBtn.classList.toggle("active", activeHubTab === "shop");

    if (mapPanel) mapPanel.classList.toggle("hidden", activeHubTab !== "map");
    if (sqPanel) sqPanel.classList.toggle("hidden", activeHubTab !== "sidequests");
    if (shopPanel) shopPanel.classList.toggle("hidden", activeHubTab !== "shop");
  }

  function selectMapNode(type, id) {
    selectedMapNode = { type, id };
    renderRpgWorldMap();
    renderStageBriefing();
    const briefEl = document.getElementById("rpgStageBriefing");
    if (briefEl && typeof briefEl.scrollIntoView === "function") {
      briefEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function startActiveMainQuest() {
    const active = getActiveMainQuest();
    if (!active) return;
    if (active.type === "exam") {
      startBookAssessment(active.id);
    } else {
      prepareTopic(active.id);
    }
  }

  function openSideQuestsForTopic(topicId) {
    guildTopicFilter = topicId || "all";
    setHubTab("sidequests");
  }

  function renderHub() {
    userSave.rpg = ensureRpgSave(userSave.rpg);
    const rank = getCurrentHeroRank();
    const profile = window.P5RpgWorld
      ? window.P5RpgWorld.getHeroProfile(userSave, rank)
      : {
          icon: rank.icon,
          auraIcon: "🗡️",
          auraLabel: "初心者木劍",
          levelInfo: { level: 1, title: rank.title, exp: 0, nextMin: 120, pct: 0, isMax: false, expToNext: 120 }
        };

    document.getElementById("heroAvatarDisplay").textContent = profile.icon;
    const lvBadge = document.getElementById("heroLevelBadge");
    if (lvBadge) lvBadge.textContent = `Lv.${profile.levelInfo.level}`;
    document.getElementById("heroRankBadge").textContent = profile.levelInfo.title;
    const auraBadge = document.getElementById("heroAuraBadge");
    if (auraBadge) auraBadge.textContent = `${profile.auraIcon} ${profile.auraLabel}`;
    const expText = document.getElementById("heroExpText");
    if (expText) {
      expText.textContent = profile.levelInfo.isMax
        ? `${profile.levelInfo.exp} EXP（👑 最高等級！）`
        : `${profile.levelInfo.exp} ／ ${profile.levelInfo.nextMin} EXP（距升級還差 ${profile.levelInfo.expToNext}）`;
    }
    const expBar = document.getElementById("heroExpBar");
    if (expBar) expBar.style.width = `${profile.levelInfo.pct}%`;

    document.getElementById("headerCoins").textContent = userSave.coins;

    // 分頁徽章計數
    const allGames = window.P5MiniGames ? window.P5MiniGames.getAllGames() : [];
    const clearedGamesCount = allGames.filter(
      (g) => userSave.minigames && userSave.minigames[g.gameId] && userSave.minigames[g.gameId].exploreCleared
    ).length;
    const sqBadge = document.getElementById("sideQuestTabBadge");
    if (sqBadge) sqBadge.textContent = `${clearedGamesCount}／${allGames.length}`;

    const bag = userSave.rpg.bag || {};
    const bagCount =
      (Number(bag.extraFiftyFifty) || 0) + (Number(bag.extraShield) || 0) + (Number(bag.coinBoost) || 0);
    const bagBadge = document.getElementById("shopBagBadge");
    if (bagBadge) bagBadge.textContent = String(bagCount);

    // 渲染勇者徽章（依累積總金幣判定，花金幣買裝備不降級）
    const refCoins = Math.max(Number(userSave.coins) || 0, Number(userSave.rpg.lifetimeCoins) || 0);
    const badgesBar = document.getElementById("badgesBar");
    badgesBar.innerHTML = HERO_RANKS.map((r) => {
      const unlocked = refCoins >= r.minCoins;
      return `
        <div class="px-2.5 py-1 rounded-xl border text-xs font-extrabold flex items-center gap-1 ${
          unlocked
            ? "bg-amber-50 border-amber-300 text-amber-900 shadow-2xs"
            : "bg-slate-100 border-slate-200 text-slate-400 opacity-60"
        }">
          <span>${unlocked ? r.icon : "🔒"}</span>
          <span>${r.title.split(" ")[1]}</span>
          <span class="text-[10px]">(${r.minCoins}🪙)</span>
        </div>
      `;
    }).join("");

    const strictBtn = document.getElementById("strictModeToggleBtn");
    if (strictBtn) {
      const isStrict = Boolean(userSave.rpg.strictMode);
      strictBtn.textContent = isStrict ? "🔒 嚴格闖關（須逐關破）" : "🔓 自由冒險（點擊切換）";
      strictBtn.className = isStrict
        ? "px-3 py-1.5 rounded-full border-2 border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 font-black text-xs transition"
        : "px-3 py-1.5 rounded-full border-2 border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-black text-xs transition";
    }

    // 更新全學年 12 核心單元進度條
    const coreUnits = CURRICULUM_ROADMAP.filter((u) => !u.isBonus);
    const unlockedCoreCount = coreUnits.filter((u) => u.status === "unlocked").length;
    const unlockedBonusCount = CURRICULUM_ROADMAP.filter((u) => u.isBonus && u.status === "unlocked").length;
    const progressPct = Math.round((unlockedCoreCount / coreUnits.length) * 100);
    const progText = document.getElementById("roadmapProgressText");
    const progBar = document.getElementById("roadmapProgressBar");
    if (progText) {
      const bonusSuffix = unlockedBonusCount > 0 ? ` ＋ ${unlockedBonusCount} 增潤秘境 ✨` : "";
      progText.textContent = `全學年冒險進度（已開放 ${unlockedCoreCount} / ${coreUnits.length} 主線單元${bonusSuffix}）`;
    }
    if (progBar) {
      progBar.style.width = `${progressPct}%`;
    }

    // 更新 5 個學期分頁按鈕狀態
    document.querySelectorAll("#semesterTabs button[data-tab]").forEach((btn) => {
      const isActive = btn.dataset.tab === activeSemesterTab;
      btn.classList.toggle("active", isActive);
    });

    const activeMain = getActiveMainQuest();
    if (!selectedMapNode && activeMain) {
      selectedMapNode = { type: activeMain.type, id: activeMain.id };
    }

    syncHubTabUI();
    renderQuestTracker(activeMain);
    renderRpgWorldMap(activeMain, profile.icon);
    renderStageBriefing(activeMain);

    const grid = document.getElementById("topicCardsGrid");
    grid.innerHTML = "";

    let totalStars = 0;
    let maxPossibleStars = 0;

    CURRICULUM_ROADMAP.forEach((unit) => {
      if (unit.status === "unlocked" && unit.topicId) {
        totalStars += userSave.stars[unit.topicId] || 0;
        maxPossibleStars += 3;
      }
    });

    const visibleUnits =
      activeSemesterTab === "all"
        ? CURRICULUM_ROADMAP
        : CURRICULUM_ROADMAP.filter((u) => u.semester === activeSemesterTab);

    visibleUnits.forEach((unit) => {
      const isUnlocked = unit.status === "unlocked";
      const playCheck = isUnitPlayableInMode(unit);
      const matchedTopic = unit.topicId
        ? topicsData.find((t) => t.topicId === unit.topicId)
        : null;
      const earned = isUnlocked && unit.topicId ? userSave.stars[unit.topicId] || 0 : 0;
      const isCurrentTarget = Boolean(activeMain && activeMain.type === "topic" && activeMain.id === unit.topicId && !activeMain.allCleared);
      const lore = window.P5RpgWorld && window.P5RpgWorld.STAGE_LORE[unit.id];
      const buff =
        isUnlocked && unit.topicId && window.P5RpgWorld
          ? window.P5RpgWorld.getTopicSideQuestBuff(unit.topicId, userSave)
          : { hasGames: false, level: 0, tags: [] };

      const starsHtml = [1, 2, 3]
        .map((i) => `<span class="${i <= earned ? "text-amber-400" : "text-slate-200"} text-xl">★</span>`)
        .join("");

      const card = document.createElement("div");
      card.className = `game-card rounded-3xl p-5 sm:p-6 border-2 flex flex-col justify-between transition ${
        isUnlocked && playCheck.playable ? "unit-card-unlocked" : "locked unit-card-locked"
      } ${isCurrentTarget ? "ring-4 ring-amber-400/70" : ""}`;

      card.onclick = () => {
        if (isUnlocked && unit.topicId && matchedTopic) {
          prepareTopic(unit.topicId);
        } else {
          showToast("老師正在為你打造呢個關卡嘅秘笈同怪獸，敬請期待！");
        }
      };

      const bonusBadgeHtml = unit.isBonus
        ? `<span class="bonus-badge text-[11px] font-black px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">✨ 增潤秘境</span>`
        : isCurrentTarget
        ? `<span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[11px] font-black">🌟 當前主線</span>`
        : "";

      const topRightBadge = isUnlocked
        ? `<span class="text-[11px] font-black px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700">
             ${escapeHtml(unit.semesterLabel)}
           </span>`
        : `<span class="text-[11px] font-black px-2.5 py-1 rounded-full bg-slate-200 text-slate-600">
             🔒 籌備中
           </span>`;

      const unitGames =
        isUnlocked && unit.topicId && window.P5MiniGames
          ? window.P5MiniGames.getTopicGames(unit.topicId)
          : [];
      const clearedMiniCount = unitGames.filter(
        (g) => userSave.minigames && userSave.minigames[g.gameId] && userSave.minigames[g.gameId].exploreCleared
      ).length;
      const miniGameRowHtml =
        unitGames.length > 0
          ? `<button type="button" onclick="event.stopPropagation(); openMiniGameHub('${unit.topicId}')"
               class="mt-2 w-full py-2.5 px-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-emerald-900 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition">
               <span>📜</span>
               <span>副任遊樂場（${clearedMiniCount}／${unitGames.length} · ${buff.level > 0 ? `Buff Lv.${buff.level}` : "贏取護盾"}）</span>
             </button>`
          : "";

      card.innerHTML = `
        <div>
          <div class="flex items-start justify-between gap-2 mb-3">
            <span class="w-12 h-12 rounded-2xl ${isUnlocked ? "bg-indigo-100" : "bg-slate-200"} flex items-center justify-center text-2xl shrink-0">
              ${unit.icon || "📘"}
            </span>
            <div class="flex flex-col items-end gap-1">
              ${topRightBadge}
              ${bonusBadgeHtml}
            </div>
          </div>
          <div class="text-[11px] font-extrabold text-slate-400 mb-0.5">${escapeHtml(lore ? `${unit.id} · ${lore.placeName}` : unit.semesterLabel)}</div>
          <h4 class="text-lg font-black text-slate-900 leading-snug">${escapeHtml(unit.unitTitle)}</h4>
          <p class="text-xs sm:text-sm text-slate-500 mt-1 font-medium leading-relaxed">
            ${escapeHtml(unit.subtitle)}
          </p>
        </div>

        <div class="mt-5 pt-4 border-t border-slate-200/70">
          ${
            isUnlocked
              ? `<div class="flex items-center justify-between mb-3">
                   <span class="text-xs font-extrabold text-indigo-700">★ ${earned}／3 星</span>
                   <div class="tracking-wider">${starsHtml}</div>
                 </div>
                 <div class="flex items-center gap-2">
                   <button type="button" onclick="event.stopPropagation(); openCheatSheetForTopic('${unit.topicId}', true)"
                     title="溫習秘笈卡"
                     class="px-3 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 font-black text-sm transition">
                     📖
                   </button>
                   <button type="button" onclick="event.stopPropagation(); prepareTopic('${unit.topicId}')"
                     class="flex-1 py-3 rounded-2xl ${
                       playCheck.playable
                         ? "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white btn-3d"
                         : "bg-slate-200 text-slate-600"
                     } font-black text-sm sm:text-base">
                     ${playCheck.playable ? "⚔️ 進入副本" : "🔒 先通關上關"}
                   </button>
                 </div>
                 ${miniGameRowHtml}`
              : `<div class="flex items-center justify-between text-xs font-bold text-slate-500">
                   <span>${unit.isBonus ? "隱藏秘境關卡" : "即將解鎖"}</span>
                   <span class="text-slate-400">點擊查看進度 💬</span>
                 </div>`
          }
        </div>
      `;
      grid.appendChild(card);
    });

    document.getElementById("headerStars").textContent = `${totalStars} / ${maxPossibleStars}`;

    const validMistakes = getValidMistakeQuestions();
    const clinicBtn = document.getElementById("mistakeClinicBtn");
    const countLabel = document.getElementById("mistakeCountLabel");
    countLabel.textContent = `${validMistakes.length} 隻怪獸待復仇`;
    clinicBtn.classList.toggle("opacity-60", validMistakes.length === 0);

    renderAssessmentCards();
    if (activeHubTab === "sidequests") renderSideQuestGuild();
    if (activeHubTab === "shop") renderRpgShop();
    if (window.P5TownLobby) {
      window.P5TownLobby.syncState(getTownSnapshot());
    }
    syncTownCompassUI();
  }

  function renderQuestTracker(activeMain) {
    const tracker = document.getElementById("rpgQuestTracker");
    if (!tracker) return;
    if (!activeMain) {
      tracker.innerHTML = "";
      return;
    }

    if (activeMain.type === "exam") {
      const meta = activeMain.examMeta;
      tracker.innerHTML = `
        <div class="flex items-center gap-3.5">
          <div class="w-12 h-12 rounded-2xl bg-orange-100 border-2 border-orange-300 flex items-center justify-center text-2xl shrink-0">${meta.bossIcon}</div>
          <div>
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-black">${activeMain.allCleared ? "👑 全路線制霸" : "👑 當前主線 · 章節 BOSS"}</span>
              <span class="text-xs font-extrabold text-amber-900">${escapeHtml(meta.semesterLabel)}</span>
            </div>
            <div class="text-sm sm:text-base font-black text-slate-900 mt-0.5">${escapeHtml(meta.title)}</div>
          </div>
        </div>
        <button type="button" onclick="startActiveMainQuest()"
          class="w-full md:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-600 hover:from-orange-600 hover:to-rose-700 text-white font-black text-sm btn-3d shrink-0">
          👑 立即挑戰小 BOSS
        </button>
      `;
      return;
    }

    const u = activeMain.unit;
    const lore = window.P5RpgWorld && window.P5RpgWorld.STAGE_LORE[u.id];
    const buff = window.P5RpgWorld
      ? window.P5RpgWorld.getTopicSideQuestBuff(u.topicId, userSave)
      : { hasGames: false, level: 0 };

    const sideActionHtml =
      buff.hasGames && buff.level < buff.maxLevel
        ? `<button type="button" onclick="openSideQuestsForTopic('${escapeHtml(u.topicId)}')"
             class="px-4 py-2.5 rounded-2xl bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-300 text-emerald-900 font-black text-xs sm:text-sm transition">
             📜 先接副任拎 Buff (${buff.cleared}／${buff.total})
           </button>`
        : "";

    tracker.innerHTML = `
      <div class="flex items-center gap-3.5">
        <div class="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-2xl shrink-0">${u.icon || "⚔️"}</div>
        <div>
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-black">${activeMain.allCleared ? "🏆 已開放主線全破！" : "🌟 當前主線任務"}</span>
            <span class="text-xs font-extrabold text-amber-900">${escapeHtml(u.semesterLabel)} · ${escapeHtml(lore ? lore.placeName : u.id)}</span>
          </div>
          <div class="text-sm sm:text-base font-black text-slate-900 mt-0.5">${escapeHtml(u.unitTitle)}</div>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
        ${sideActionHtml}
        <button type="button" onclick="startActiveMainQuest()"
          class="flex-1 md:flex-initial px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-sm btn-3d">
          ⚔️ 立即出征主線
        </button>
      </div>
    `;
  }

  function renderRpgWorldMap(activeMain, heroIcon) {
    const wrap = document.getElementById("rpgWorldMapWrap");
    if (!wrap || !window.P5RpgWorld) return;
    const active = activeMain || getActiveMainQuest();
    const icon = heroIcon || window.P5RpgWorld.getHeroProfile(userSave, getCurrentHeroRank()).icon;

    const chapters =
      activeSemesterTab === "all"
        ? window.P5RpgWorld.CHAPTERS
        : window.P5RpgWorld.CHAPTERS.filter((c) => c.id === activeSemesterTab);

    wrap.innerHTML = chapters
      .map((ch) => {
        const units = CURRICULUM_ROADMAP.filter((u) => u.semester === ch.id);
        const examMeta = BOOK_ASSESSMENTS.find((e) => e.semester === ch.id) || null;
        return window.P5RpgWorld.renderChapterMapHTML(ch, units, examMeta, {
          stars: userSave.stars || {},
          assessments: userSave.assessments || {},
          heroIcon: icon,
          activeMainQuest: active,
          selectedNode: selectedMapNode,
          escapeHtml,
          isUnitPlayable: isUnitPlayableInMode,
          isExamPlayable: isExamPlayableInMode,
          getTopicBuff: (topicId) => window.P5RpgWorld.getTopicSideQuestBuff(topicId, userSave)
        });
      })
      .join("");
  }

  function renderStageBriefing(activeMain) {
    const panel = document.getElementById("rpgStageBriefing");
    if (!panel || !window.P5RpgWorld) return;
    const node = selectedMapNode || activeMain || getActiveMainQuest();
    if (!node) {
      panel.innerHTML = "";
      return;
    }

    if (node.type === "exam") {
      const meta = BOOK_ASSESSMENTS.find((e) => e.examId === node.id) || BOOK_ASSESSMENTS[0];
      const examCheck = isExamPlayableInMode(meta);
      const saved = (userSave.assessments && userSave.assessments[meta.examId]) || null;
      const bestText = saved && typeof saved.bestScore === "number" ? `最高 ${saved.bestScore} ／ 100 分` : "尚未挑戰";

      panel.innerHTML = `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-start gap-3.5">
            <div class="w-14 h-14 rounded-2xl bg-orange-100 border-2 border-orange-300 flex items-center justify-center text-3xl shrink-0">${meta.bossIcon}</div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-black">👑 章節守關小 BOSS</span>
                <span class="text-xs font-extrabold text-orange-800">${escapeHtml(meta.semesterLabel)} · ${escapeHtml(bestText)}</span>
              </div>
              <h4 class="text-lg sm:text-xl font-black text-slate-900 mt-1">${escapeHtml(meta.title)}</h4>
              <p class="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">${escapeHtml(meta.subtitle)} · 完成即獲得 120+ EXP 及五維能力雷達圖！</p>
              ${!examCheck.playable ? `<p class="text-xs font-black text-rose-600 mt-1">${escapeHtml(examCheck.reason)}</p>` : ""}
            </div>
          </div>
          <button type="button" onclick="${examCheck.playable ? `startBookAssessment('${escapeHtml(meta.examId)}')` : `showToast('${escapeHtml(examCheck.reason)}')`}"
            class="px-5 py-3 rounded-2xl ${
              examCheck.playable
                ? "bg-gradient-to-r from-orange-500 to-rose-600 hover:from-orange-600 hover:to-rose-700 text-white btn-3d"
                : "bg-slate-200 text-slate-600"
            } font-black text-sm shrink-0">
            ${examCheck.playable ? `⚔️ 挑戰 ${escapeHtml(meta.bossName)}` : "🔒 未解鎖"}
          </button>
        </div>
      `;
      return;
    }

    const unit = CURRICULUM_ROADMAP.find((u) => u.topicId === node.id || u.id === node.id) || CURRICULUM_ROADMAP[0];
    const lore = window.P5RpgWorld.STAGE_LORE[unit.id] || {};
    const playCheck = isUnitPlayableInMode(unit);
    const earned = unit.topicId ? userSave.stars[unit.topicId] || 0 : 0;
    const buff = unit.topicId ? window.P5RpgWorld.getTopicSideQuestBuff(unit.topicId, userSave) : { hasGames: false, tags: [] };

    const buffHtml = buff.hasGames
      ? `<div class="mt-2.5 p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-950 flex flex-wrap items-center gap-2">
           <span class="font-black">📜 ${escapeHtml(buff.label)}：</span>
           ${
             buff.tags.length > 0
               ? buff.tags.map((t) => `<span class="rpg-buff-pill">${escapeHtml(t)}</span>`).join("")
               : `<span class="text-emerald-700">${escapeHtml(buff.nextGoalText)}</span>`
           }
         </div>`
      : "";

    panel.innerHTML = `
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex-1 space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[11px] font-black">${escapeHtml(unit.id)} 主線關卡簡報</span>
            <span class="text-xs font-extrabold text-indigo-800">${escapeHtml(lore.placeName || unit.semesterLabel)}</span>
            ${unit.status === "unlocked" ? `<span class="text-xs font-black text-amber-600">★ ${earned}／3 星</span>` : `<span class="text-xs font-black text-slate-400">🔒 籌備中</span>`}
          </div>
          <h4 class="text-lg sm:text-xl font-black text-slate-900">${escapeHtml(unit.unitTitle)}</h4>
          <p class="text-xs sm:text-sm font-bold text-slate-700 bg-slate-50 rounded-2xl px-3.5 py-2 border border-slate-200">
            <span>${lore.npcIcon || "💬"} <strong>${escapeHtml(lore.npcName || "嚮導")}：</strong>「${escapeHtml(lore.preBattleLine || unit.subtitle)}」</span>
          </p>
          ${buffHtml}
          ${!playCheck.playable ? `<p class="text-xs font-black text-rose-600 pt-1">${escapeHtml(playCheck.reason)}</p>` : ""}
        </div>

        <div class="flex flex-wrap sm:flex-nowrap lg:flex-col items-stretch gap-2 shrink-0 min-w-[200px]">
          ${
            unit.status === "unlocked" && unit.topicId
              ? `<button type="button" onclick="prepareTopic('${escapeHtml(unit.topicId)}')"
                   class="px-5 py-3 rounded-2xl ${
                     playCheck.playable
                       ? "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white btn-3d"
                       : "bg-slate-200 text-slate-600"
                   } font-black text-sm">
                   ${playCheck.playable ? "⚔️ 進入主線副本" : "🔒 先通關上關"}
                 </button>
                 <div class="flex items-center gap-2">
                   <button type="button" onclick="openCheatSheetForTopic('${escapeHtml(unit.topicId)}', true)"
                     class="flex-1 px-3.5 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 font-black text-xs transition">
                     📖 秘笈筆記
                   </button>
                   ${
                     buff.hasGames
                       ? `<button type="button" onclick="openSideQuestsForTopic('${escapeHtml(unit.topicId)}')"
                            class="flex-1 px-3.5 py-2.5 rounded-2xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900 font-black text-xs transition">
                            📜 副任 (${buff.cleared}／${buff.total})
                          </button>`
                       : ""
                   }
                 </div>`
              : `<div class="px-4 py-3 rounded-2xl bg-slate-100 text-slate-500 font-black text-xs text-center">⏳ 老師製作中，敬請期待</div>`
          }
        </div>
      </div>
    `;
  }

  function renderAssessmentCards() {
    const grid = document.getElementById("assessmentCardsGrid");
    if (!grid) return;
    grid.innerHTML = "";

    const visibleExams =
      activeSemesterTab === "all"
        ? BOOK_ASSESSMENTS
        : BOOK_ASSESSMENTS.filter((e) => e.semester === activeSemesterTab);

    visibleExams.forEach((meta) => {
      const check = isExamPlayableInMode(meta);
      const isUnlocked = check.unlocked;
      const saved = (userSave.assessments && userSave.assessments[meta.examId]) || null;

      const card = document.createElement("div");
      card.className = `game-card rounded-3xl p-5 sm:p-6 border-2 flex flex-col justify-between transition ${
        isUnlocked && check.playable ? "boss-card-unlocked" : "locked boss-card-locked"
      }`;

      card.onclick = () => {
        if (check.playable) {
          startBookAssessment(meta.examId);
        } else {
          showToast(check.reason);
        }
      };

      const bestBadge =
        saved && typeof saved.bestScore === "number"
          ? `<span class="px-2.5 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-black">最高 ${saved.bestScore} / 100 分</span>`
          : `<span class="px-2.5 py-1 rounded-full bg-orange-100 border border-orange-300 text-orange-800 text-xs font-black">尚未挑戰</span>`;

      card.innerHTML = `
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-13 h-13 rounded-2xl ${isUnlocked ? "bg-orange-100 border border-orange-300" : "bg-slate-200"} flex items-center justify-center text-3xl shrink-0">
              ${meta.bossIcon}
            </div>
            <div>
              <div class="text-[11px] font-black text-orange-700">${escapeHtml(meta.semesterLabel)} · 15 題綜合考驗</div>
              <h4 class="text-base sm:text-lg font-black text-slate-900 leading-snug">${escapeHtml(meta.title)}</h4>
              <p class="text-xs font-bold text-slate-500 mt-0.5">${escapeHtml(meta.subtitle)}</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-black shrink-0 ${
            isUnlocked ? "bg-rose-500 text-white" : "bg-slate-200 text-slate-600"
          }">
            ${isUnlocked ? "👑 小 BOSS" : "🔒 鎖定中"}
          </span>
        </div>

        <div class="mt-4 pt-3 border-t border-orange-200/70 flex items-center justify-between gap-2">
          ${
            check.playable
              ? `${bestBadge}
                 <button type="button" onclick="event.stopPropagation(); startBookAssessment('${meta.examId}')"
                   class="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-600 hover:from-orange-600 hover:to-rose-700 text-white font-black text-xs sm:text-sm btn-3d">
                   ⚔️ 挑戰 ${escapeHtml(meta.bossName)}
                 </button>`
              : `<span class="text-xs font-bold text-slate-500">${escapeHtml(isUnlocked ? check.reason : "完成本冊 3 個核心單元開放後解鎖")}</span>`
          }
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // ---------- 副任委託公會（集中管理全部獨立小遊戲） ----------
  function setGuildTopicFilter(topicId) {
    guildTopicFilter = topicId || "all";
    renderSideQuestGuild();
  }

  function setGuildMode(mode) {
    guildMode = mode === "arcade" ? "arcade" : "explore";
    const expBtn = document.getElementById("guildModeExploreBtn");
    const arcBtn = document.getElementById("guildModeArcadeBtn");
    if (expBtn && arcBtn) {
      expBtn.classList.toggle("active", guildMode === "explore");
      expBtn.classList.toggle("text-slate-700", guildMode !== "explore");
      arcBtn.classList.toggle("active", guildMode === "arcade");
      arcBtn.classList.toggle("text-slate-700", guildMode !== "arcade");
    }
    renderSideQuestGuild();
  }

  function launchSideQuest(topicId, gameId) {
    activeMiniGameMode = guildMode;
    lastMiniGameReturn = "guild";
    launchMiniGame(topicId, gameId);
  }

  function renderSideQuestGuild() {
    const filtersEl = document.getElementById("guildTopicFilters");
    const boardEl = document.getElementById("sideQuestBoardGrid");
    const progBadge = document.getElementById("guildProgressBadge");
    if (!filtersEl || !boardEl || !window.P5MiniGames) return;

    const allGames = window.P5MiniGames.getAllGames();
    const regTopicIds = window.P5MiniGames.getRegisteredTopicIds();
    if (guildTopicFilter !== "all" && !regTopicIds.includes(guildTopicFilter)) {
      guildTopicFilter = "all";
    }

    const totalCleared = allGames.filter(
      (g) => userSave.minigames && userSave.minigames[g.gameId] && userSave.minigames[g.gameId].exploreCleared
    ).length;
    if (progBadge) progBadge.textContent = `已通關 ${totalCleared}／${allGames.length} 項委託`;

    const filterBtns = [
      `<button type="button" onclick="setGuildTopicFilter('all')"
         class="px-3.5 py-2 rounded-2xl border-2 text-xs font-black transition ${
           guildTopicFilter === "all"
             ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
             : "bg-white text-slate-700 border-slate-200 hover:bg-emerald-50"
         }">🌟 全部委託 (${allGames.length})</button>`
    ];

    regTopicIds.forEach((tId) => {
      const unit = CURRICULUM_ROADMAP.find((u) => u.topicId === tId);
      const buff = window.P5RpgWorld
        ? window.P5RpgWorld.getTopicSideQuestBuff(tId, userSave)
        : { level: 0, cleared: 0, total: 0 };
      const active = guildTopicFilter === tId;
      filterBtns.push(`
        <button type="button" onclick="setGuildTopicFilter('${escapeHtml(tId)}')"
          class="px-3.5 py-2 rounded-2xl border-2 text-xs font-black transition flex items-center gap-1.5 ${
            active
              ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
              : "bg-white text-slate-700 border-slate-200 hover:bg-emerald-50"
          }">
          <span>${unit ? unit.icon : "🎮"}</span>
          <span>${escapeHtml(unit ? unit.id : tId)}</span>
          <span class="px-1.5 py-0.5 rounded-full text-[10px] ${
            active ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-800"
          }">Buff Lv.${buff.level}</span>
        </button>
      `);
    });
    filtersEl.innerHTML = filterBtns.join("");

    const visibleGames =
      guildTopicFilter === "all"
        ? allGames
        : allGames.filter((g) => g.topicId === guildTopicFilter);

    const themeMap = {
      emerald: { bg: "from-emerald-50 to-teal-50", border: "border-emerald-300", btn: "from-emerald-600 to-teal-600" },
      amber: { bg: "from-amber-50 to-orange-50", border: "border-amber-300", btn: "from-amber-500 to-orange-500" },
      indigo: { bg: "from-indigo-50 to-purple-50", border: "border-indigo-300", btn: "from-indigo-600 to-purple-600" }
    };

    boardEl.innerHTML = visibleGames
      .map((g) => {
        const st = themeMap[g.themeColor] || themeMap.indigo;
        const lore = window.P5RpgWorld
          ? window.P5RpgWorld.getSideQuestLore(g)
          : { giverIcon: "📜", giverName: "公會委託人", story: g.shortDesc };
        const unit = CURRICULUM_ROADMAP.find((u) => u.topicId === g.topicId);
        const rec = (userSave.minigames && userSave.minigames[g.gameId]) || {};
        const buff = window.P5RpgWorld
          ? window.P5RpgWorld.getTopicSideQuestBuff(g.topicId, userSave)
          : { level: 0 };

        return `
          <div class="rpg-guild-card rounded-3xl p-5 border-2 ${st.border} bg-gradient-to-br ${st.bg} flex flex-col justify-between shadow-sm">
            <div>
              <div class="flex items-start justify-between gap-2 mb-3">
                <div class="flex items-center gap-2.5">
                  <span class="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-2xl shrink-0">${escapeHtml(g.icon || lore.giverIcon)}</span>
                  <div>
                    <div class="text-[11px] font-black text-emerald-800">${lore.giverIcon} ${escapeHtml(lore.giverName)}</div>
                    <div class="text-[10px] font-bold text-slate-500">${escapeHtml(unit ? `${unit.id} · 對應主線應援 Lv.${buff.level}` : g.conceptTag || "副任委託")}</div>
                  </div>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-[10px] font-black shrink-0">${escapeHtml(g.badge || "副任")}</span>
              </div>

              <h4 class="text-lg font-black text-slate-900">${escapeHtml(g.title)}</h4>
              <p class="text-xs sm:text-sm font-bold text-slate-600 mt-1.5 leading-relaxed">「${escapeHtml(lore.story)}」</p>
            </div>

            <div class="mt-4 pt-3 border-t border-slate-200/70 space-y-2.5">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                ${
                  rec.exploreCleared
                    ? `<span class="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-black">✅ 已完成委託</span>`
                    : `<span class="px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-amber-800 text-xs font-black">🎁 首通 +130 EXP</span>`
                }
                <span class="text-xs font-bold text-slate-500">
                  ${rec.bestArcadeScore > 0 ? `⚡ 60s 最高 ${rec.bestArcadeScore} 分` : "⚡ 限時未挑戰"}
                </span>
              </div>
              <button type="button" data-launch-sq="${escapeHtml(g.gameId)}"
                onclick="launchSideQuest('${escapeHtml(g.topicId)}', '${escapeHtml(g.gameId)}')"
                class="w-full py-3 rounded-2xl bg-gradient-to-r ${st.btn} text-white font-black text-sm btn-3d">
                ${guildMode === "explore" ? "🧩 接取探索委託（5 關）" : "⚡ 接取 60 秒賞金挑戰"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // ---------- RPG 裝備與補給道具商店 ----------
  function renderRpgShop() {
    if (!window.P5RpgWorld) return;
    userSave.rpg = ensureRpgSave(userSave.rpg);
    const bag = userSave.rpg.bag || {};

    const walletEl = document.getElementById("shopWalletCoins");
    if (walletEl) walletEl.textContent = String(userSave.coins);

    const bagEl = document.getElementById("shopBagSummary");
    if (bagEl) {
      bagEl.textContent = `背包：🔍×${bag.extraFiftyFifty || 0} ｜ 🛡️×${bag.extraShield || 0} ｜ 🍀×${bag.coinBoost || 0}`;
    }

    const consGrid = document.getElementById("shopConsumablesGrid");
    if (consGrid) {
      consGrid.innerHTML = window.P5RpgWorld.SHOP_ITEMS.consumables
        .map((item) => {
          const count = Number(bag[item.bagKey]) || 0;
          const canBuy = userSave.coins >= item.price;
          return `
            <div class="rpg-shop-card bg-white rounded-3xl p-5 border-2 border-amber-200 flex flex-col justify-between shadow-sm">
              <div>
                <div class="flex items-center justify-between gap-2 mb-2.5">
                  <span class="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl">${item.icon}</span>
                  <span class="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-black">持有 ${count} 個</span>
                </div>
                <h5 class="text-base font-black text-slate-900">${escapeHtml(item.name)}</h5>
                <p class="text-xs font-bold text-slate-600 mt-1 leading-relaxed">${escapeHtml(item.desc)}</p>
              </div>
              <button type="button" data-buy-item="${escapeHtml(item.id)}" onclick="buyShopItem('${escapeHtml(item.id)}')"
                class="mt-4 w-full py-2.5 rounded-2xl font-black text-sm ${
                  canBuy
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white btn-3d"
                    : "bg-slate-200 text-slate-500"
                }">
                🪙 ${item.price} 金幣購買
              </button>
            </div>
          `;
        })
        .join("");
    }

    const cosGrid = document.getElementById("shopCosmeticsGrid");
    if (cosGrid) {
      const cosmetics = [
        ...window.P5RpgWorld.SHOP_ITEMS.avatars,
        ...window.P5RpgWorld.SHOP_ITEMS.auras
      ];
      const rankIcon = getCurrentHeroRank().icon;
      cosGrid.innerHTML = cosmetics
        .map((item) => {
          const owned = userSave.rpg.ownedItems.includes(item.id);
          const equipped =
            (item.category === "avatar" && userSave.rpg.equippedAvatar === item.id) ||
            (item.category === "aura" && userSave.rpg.equippedAura === item.id);
          const canBuy = userSave.coins >= item.price;
          const previewIcon = item.icon || rankIcon;
          const typeTag = item.category === "avatar" ? "勇者造型" : "武器光環";

          let actionBtn = "";
          if (equipped) {
            actionBtn = `<button type="button" disabled class="mt-4 w-full py-2.5 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-800 font-black text-sm cursor-default">✅ 裝備中</button>`;
          } else if (owned) {
            actionBtn = `<button type="button" data-equip-item="${escapeHtml(item.id)}" onclick="equipShopItem('${escapeHtml(item.id)}')"
              class="mt-4 w-full py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm btn-3d">✨ 立即換裝</button>`;
          } else {
            actionBtn = `<button type="button" data-buy-item="${escapeHtml(item.id)}" onclick="buyShopItem('${escapeHtml(item.id)}')"
              class="mt-4 w-full py-2.5 rounded-2xl font-black text-sm ${
                canBuy
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white btn-3d"
                  : "bg-slate-200 text-slate-500"
              }">🪙 ${item.price} 金幣購買</button>`;
          }

          return `
            <div class="rpg-shop-card bg-white rounded-3xl p-5 border-2 ${equipped ? "border-emerald-400 bg-emerald-50/30" : "border-indigo-100"} flex flex-col justify-between shadow-sm">
              <div>
                <div class="flex items-center justify-between gap-2 mb-2.5">
                  <span class="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-2xl">${previewIcon}</span>
                  <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-black">${typeTag}</span>
                </div>
                <h5 class="text-base font-black text-slate-900">${escapeHtml(item.name)}</h5>
                <p class="text-xs font-bold text-slate-600 mt-1 leading-relaxed">${escapeHtml(item.desc)}</p>
              </div>
              ${actionBtn}
            </div>
          `;
        })
        .join("");
    }
  }

  function buyShopItem(itemId) {
    if (!window.P5RpgWorld) return;
    const item = window.P5RpgWorld.findShopItem(itemId);
    if (!item) return;
    userSave.rpg = ensureRpgSave(userSave.rpg);

    if (item.category !== "consumable" && userSave.rpg.ownedItems.includes(item.id)) {
      equipShopItem(item.id);
      return;
    }

    if (userSave.coins < item.price) {
      playTone("wrong");
      showToast(`🪙 金幣唔夠喎！仲差 ${item.price - userSave.coins} 金幣，打多關主線或副任賺下先！`);
      return;
    }

    userSave.coins -= item.price;
    if (item.category === "consumable") {
      userSave.rpg.bag[item.bagKey] = (Number(userSave.rpg.bag[item.bagKey]) || 0) + 1;
      showToast(`🛒 已購買「${item.name}」！下次打主線副本會自動帶入場！`);
    } else {
      userSave.rpg.ownedItems.push(item.id);
      if (item.category === "avatar") userSave.rpg.equippedAvatar = item.id;
      if (item.category === "aura") userSave.rpg.equippedAura = item.id;
      showToast(`🎉 已購買並換上「${item.name}」！`);
    }

    playTone("win");
    saveProgress();
    renderHub();
  }

  function equipShopItem(itemId) {
    if (!window.P5RpgWorld) return;
    const item = window.P5RpgWorld.findShopItem(itemId);
    if (!item || item.category === "consumable") return;
    userSave.rpg = ensureRpgSave(userSave.rpg);
    if (!userSave.rpg.ownedItems.includes(item.id)) return;

    if (item.category === "avatar") userSave.rpg.equippedAvatar = item.id;
    if (item.category === "aura") userSave.rpg.equippedAura = item.id;
    playTone("pop");
    saveProgress();
    renderHub();
    showToast(`✨ 已裝備「${item.name}」！`);
  }

  function getValidMistakeQuestions() {
    const allQuestions = topicsData.flatMap((t) => t.questions || []);
    return userSave.mistakes
      .map((id) => allQuestions.find((q) => q.id === id))
      .filter(Boolean);
  }

  // =========================================================================
  // 7. 考前口訣秘笈筆記卡彈窗（同時展示直式分數視覺卡 + PNG 手繪筆記圖）
  // =========================================================================
  function prepareTopic(topicId) {
    const unit = CURRICULUM_ROADMAP.find((u) => u.topicId === topicId);
    if (unit) {
      const check = isUnitPlayableInMode(unit);
      if (!check.playable) {
        showToast(check.reason || "此關卡尚未解鎖！");
        return;
      }
    }
    pendingTopicId = topicId;
    openCheatSheetForTopic(topicId, false);
  }

  function openCheatSheetModal(previewOnly = true) {
    const targetId = currentSession.topicId || pendingTopicId || (topicsData[0] && topicsData[0].topicId);
    openCheatSheetForTopic(targetId, previewOnly);
  }

  function openCheatSheetForTopic(topicId, previewOnly = true) {
    const topic = topicsData.find((t) => t.topicId === topicId) || topicsData[0];
    if (!topic) return;
    currentCheatTopicId = topic.topicId;

    document.getElementById("csTitle").textContent = topic.cheatSheetTitle || `${topic.topicTitle} · 秘笈筆記`;

    const csRpgEl = document.getElementById("csRpgBriefing");
    if (csRpgEl && window.P5RpgWorld) {
      const unit = CURRICULUM_ROADMAP.find((u) => u.topicId === topic.topicId);
      const lore = unit ? window.P5RpgWorld.STAGE_LORE[unit.id] : null;
      const buff = window.P5RpgWorld.getTopicSideQuestBuff(topic.topicId, userSave);
      const variantActive = !previewOnly && shouldUseTopicVariants(topic.topicId);
      if (lore || buff.hasGames || variantActive) {
        const buffText = buff.hasGames
          ? buff.level > 0
            ? `<div class="flex flex-wrap items-center gap-1.5 pt-1"><span class="rpg-buff-pill">✨ 副任應援 Lv.${buff.level} 已啟動：${escapeHtml(buff.tags.join("、"))}</span></div>`
            : `<div class="text-[11px] font-bold text-emerald-800 pt-1">💡 提示：點擊下方「先玩小遊戲熱身」通關 1 關，即可贏取免費開場護盾！</div>`
          : "";
        const variantText = variantActive
          ? `<div class="pt-1"><span class="inline-flex items-center px-2.5 py-1 rounded-full bg-purple-100 border border-purple-300 text-purple-900 text-[11px] font-black">🎲 無限變題特訓已解鎖：今場重玩將自動出全新數字與情境！</span></div>`
          : "";
        csRpgEl.innerHTML = `
          ${
            lore
              ? `<div class="flex items-start gap-2.5">
                   <span class="text-2xl shrink-0">${lore.npcIcon}</span>
                   <div class="text-xs sm:text-sm font-bold text-indigo-950">
                     <span class="font-black text-indigo-700">${escapeHtml(lore.npcName)}（${escapeHtml(lore.placeName)}）：</span>
                     「${escapeHtml(lore.preBattleLine)}」
                   </div>
                 </div>`
              : ""
          }
          ${buffText}
          ${variantText}
        `;
        csRpgEl.classList.remove("hidden");
      } else {
        csRpgEl.classList.add("hidden");
      }
    }

    // 渲染直式分數視覺口訣卡片
    const cardsContainer = document.getElementById("csVisualCards");
    const colorStyles = {
      sky: { border: "border-sky-200", badge: "bg-sky-500", title: "text-sky-900", bg: "bg-sky-50" },
      amber: { border: "border-amber-200", badge: "bg-amber-500", title: "text-amber-900", bg: "bg-amber-50" },
      pink: { border: "border-pink-200", badge: "bg-pink-500", title: "text-pink-900", bg: "bg-pink-50" }
    };

    const cards = Array.isArray(topic.cheatSheetCards) ? topic.cheatSheetCards : [];
    const cardsHtml = cards
      .map((c) => {
        const st = colorStyles[c.color] || colorStyles.sky;
        return `
          <div class="bg-white/95 rounded-2xl p-4 border-2 ${st.border} shadow-xs">
            <div class="flex items-center gap-2 mb-1.5">
              <span class="px-2.5 py-0.5 rounded-lg ${st.badge} text-white text-xs font-black shrink-0">${escapeHtml(c.badge)}</span>
              <h4 class="font-black ${st.title} text-sm sm:text-base">${formatMathHTML(c.title)}</h4>
            </div>
            <p class="text-xs sm:text-sm font-bold text-slate-700 leading-relaxed">${formatMathHTML(c.body)}</p>
            <div class="mt-2.5 ${st.bg} rounded-xl px-3 py-2 text-xs sm:text-sm font-black text-amber-800 border border-amber-200/70">
              ★ 例子：${formatMathHTML(c.example)}
            </div>
          </div>
        `;
      })
      .join("");

    // 同時附上課題 PNG 筆記卡縮圖供直接預覽 / 長按儲存
    const imgBlock = topic.cheatSheetImage
      ? `
        <div class="bg-white rounded-2xl p-3 border-2 border-dashed border-pink-200 text-center">
          <div class="text-xs font-black text-pink-700 mb-2">🖼️ 課題手繪秘笈卡原圖（${escapeHtml(topic.cheatSheetImage)}）</div>
          <img src="${escapeHtml(topic.cheatSheetImage)}" alt="${escapeHtml(topic.topicTitle)} 秘笈圖"
            class="max-h-64 mx-auto rounded-xl border border-slate-200 shadow-xs"
            onerror="this.parentElement.style.display='none'" />
        </div>
      `
      : "";

    cardsContainer.innerHTML = cardsHtml + imgBlock;

    const csMgBtn = document.getElementById("csMiniGameBtn");
    if (csMgBtn) {
      const hasGames = !!(window.P5MiniGames && window.P5MiniGames.hasTopicGames(topic.topicId));
      csMgBtn.classList.toggle("hidden", !hasGames);
    }

    const btn = document.getElementById("csStartBtn");
    if (previewOnly) {
      btn.textContent = "睇完筆記啦！關閉視窗 👍";
      btn.onclick = closeCheatSheetModal;
    } else {
      btn.textContent = "記住絕招！立即討伐怪獸 🚀";
      btn.onclick = confirmStartQuiz;
    }
    document.getElementById("cheatSheetModal").classList.remove("hidden");
  }

  function closeCheatSheetModal() {
    document.getElementById("cheatSheetModal").classList.add("hidden");
  }

  function downloadCuteNoteImage() {
    const topic = topicsData.find((t) => t.topicId === currentCheatTopicId) || topicsData[0];
    if (!topic || !topic.cheatSheetImage) {
      showToast("請直接截圖保存呢張可愛筆記卡 📸");
      return;
    }
    const link = document.createElement("a");
    link.href = topic.cheatSheetImage;
    link.download = `${topic.topicId}_秘笈筆記卡.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast("🖼️ 秘笈筆記圖片已開始下載！可於 iPad / 電腦隨時溫習！");
  }

  function shouldUseTopicVariants(topicId) {
    return Boolean(
      window.P5QuestionVariants &&
      topicId &&
      (Number(userSave.stars && userSave.stars[topicId]) || 0) >= 1
    );
  }

  function shouldUseExamVariants(examId) {
    return Boolean(
      window.P5QuestionVariants &&
      examId &&
      userSave.assessments &&
      userSave.assessments[examId] &&
      (Number(userSave.assessments[examId].bestScore) || 0) >= 60
    );
  }

  function confirmStartQuiz() {
    closeCheatSheetModal();
    const topic = topicsData.find((t) => t.topicId === pendingTopicId);
    if (!topic) return;
    const useVariants = shouldUseTopicVariants(topic.topicId);
    const ordered = window.P5QuestionVariants
      ? window.P5QuestionVariants.buildSessionQuestions(topic.questions, {
          mode: "topic",
          useVariants,
          shuffleWithinLevel: useVariants
        })
      : JSON.parse(JSON.stringify(topic.questions)).sort((a, b) => (a.level || 1) - (b.level || 1));
    startQuizSession("topic", topic.topicId, ordered, { isVariantMode: useVariants });
  }

  function startMistakeClinic() {
    const mistakeQs = getValidMistakeQuestions();
    if (mistakeQs.length === 0) {
      showToast("太棒了！目前錯題急症室無待復仇怪獸 🎉");
      return;
    }
    const firstTopic = topicsData.find((t) => !t.locked);
    const useVariants = Boolean(window.P5QuestionVariants);
    const clinicQs = useVariants
      ? window.P5QuestionVariants.buildSessionQuestions(mistakeQs, {
          mode: "clinic",
          useVariants: true,
          shuffleWithinLevel: false
        })
      : JSON.parse(JSON.stringify(mistakeQs));
    startQuizSession("clinic", firstTopic ? firstTopic.topicId : null, clinicQs, { isVariantMode: useVariants });
  }

  function applyHeroProfileToBattleHUD() {
    const rank = getCurrentHeroRank();
    const profile = window.P5RpgWorld
      ? window.P5RpgWorld.getHeroProfile(userSave, rank)
      : { icon: rank.icon, auraIcon: "", auraLabel: "" };
    const iconEl = document.getElementById("battleHeroIcon");
    if (iconEl) iconEl.textContent = profile.icon;
    const weaponEl = document.getElementById("battleHeroWeapon");
    if (weaponEl) weaponEl.textContent = profile.auraIcon ? `${profile.auraIcon}` : "";
  }

  function renderBattleBuffPills(tags) {
    const box = document.getElementById("battleActiveBuffs");
    if (!box) return;
    if (!Array.isArray(tags) || tags.length === 0) {
      box.classList.add("hidden");
      box.innerHTML = "";
      return;
    }
    box.innerHTML = tags
      .map(
        (t) =>
          `<span class="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-300/70 text-emerald-100 text-[10px] font-black">${escapeHtml(t)}</span>`
      )
      .join("");
    box.classList.remove("hidden");
  }

  function startBookAssessment(examId) {
    const exam = examsData.find((e) => e.examId === examId);
    if (!exam || !Array.isArray(exam.questions) || exam.questions.length === 0) {
      showToast("⚠️ 找不到此冊評估題庫，請稍後再試！");
      return;
    }
    const boss = exam.boss || { type: "golem", name: "冊別守護小 BOSS", maxHp: 1500 };
    const useVariants = shouldUseExamVariants(exam.examId);
    currentSession = createEmptySession();
    currentSession.mode = "assessment";
    currentSession.examId = exam.examId;
    currentSession.examConfig = exam;
    currentSession.examRecords = [];
    currentSession.isVariantMode = useVariants;
    currentSession.questions = window.P5QuestionVariants
      ? window.P5QuestionVariants.buildSessionQuestions(exam.questions, {
          mode: "assessment",
          useVariants,
          shuffleWithinLevel: useVariants
        })
      : JSON.parse(JSON.stringify(exam.questions));
    currentSession.monsterMaxHp = Number(boss.maxHp) || 1500;
    currentSession.monsterHp = currentSession.monsterMaxHp;
    currentSession.questionStartTime = Date.now();

    applyHeroProfileToBattleHUD();
    renderBattleBuffPills([]);

    if (window.P5TownLobby) window.P5TownLobby.pause();
    document.getElementById("hubView").classList.add("hidden");
    document.getElementById("resultView").classList.add("hidden");
    const assessView = document.getElementById("assessmentResultView");
    if (assessView) assessView.classList.add("hidden");
    document.getElementById("quizView").classList.remove("hidden");

    updateBattleHud();
    renderCurrentQuestion();
  }

  function retryCurrentAssessment() {
    if (currentSession.examId) {
      startBookAssessment(currentSession.examId);
    }
  }

  // =========================================================================
  // 8. 戰鬥關卡啟動與狀態更新
  // =========================================================================
  function startQuizSession(mode, topicId, questions, opts) {
    currentSession = createEmptySession();
    currentSession.mode = mode;
    currentSession.topicId = topicId;
    currentSession.isVariantMode = Boolean(opts && opts.isVariantMode);
    currentSession.questions = questions;
    currentSession.questionStartTime = Date.now();

    userSave.rpg = ensureRpgSave(userSave.rpg);
    const activeTags = [];

    if (mode === "topic" && topicId) {
      if (window.P5RpgWorld) {
        const buff = window.P5RpgWorld.getTopicSideQuestBuff(topicId, userSave);
        currentSession.activeBuff = buff;
        if (buff.freeShieldStart) {
          currentSession.shieldActive = true;
        }
        if (buff.extraShield > 0) {
          currentSession.shieldsLeft += buff.extraShield;
        }
        if (buff.extraFiftyFifty > 0) {
          currentSession.fiftyFiftyLeft += buff.extraFiftyFifty;
        }
        if (buff.coinMultiplier > 1) {
          currentSession.coinMultiplier = buff.coinMultiplier;
        }
        if (buff.bonusExpPerQ > 0) {
          currentSession.bonusExpPerQ = buff.bonusExpPerQ;
        }
        if (buff.level > 0) {
          activeTags.push(`📜 副任 Lv.${buff.level}`);
          buff.tags.forEach((t) => activeTags.push(t));
        }
      }

      const bag = userSave.rpg.bag || {};
      let bagUsed = false;
      if ((Number(bag.extraFiftyFifty) || 0) > 0) {
        bag.extraFiftyFifty -= 1;
        currentSession.fiftyFiftyLeft += 1;
        currentSession.usedBagItems.push("🔍 透視鏡補給包");
        activeTags.push("🔍 補給 +1 透視鏡");
        bagUsed = true;
      }
      if ((Number(bag.extraShield) || 0) > 0) {
        bag.extraShield -= 1;
        currentSession.shieldsLeft += 1;
        if (!currentSession.shieldActive) currentSession.shieldActive = true;
        currentSession.usedBagItems.push("🛡️ 護盾卷軸");
        activeTags.push("🛡️ 補給 +1 護盾");
        bagUsed = true;
      }
      if ((Number(bag.coinBoost) || 0) > 0) {
        bag.coinBoost -= 1;
        currentSession.coinMultiplier = Number(((currentSession.coinMultiplier || 1) * 1.5).toFixed(2));
        currentSession.usedBagItems.push("🍀 幸運金幣符");
        activeTags.push("🍀 金幣 ×1.5");
        bagUsed = true;
      }
      if (bagUsed) saveProgress();
    }

    applyHeroProfileToBattleHUD();
    renderBattleBuffPills(activeTags);

    if (window.P5TownLobby) window.P5TownLobby.pause();
    document.getElementById("hubView").classList.add("hidden");
    document.getElementById("resultView").classList.add("hidden");
    const assessView = document.getElementById("assessmentResultView");
    if (assessView) assessView.classList.add("hidden");
    document.getElementById("quizView").classList.remove("hidden");

    updateBattleHud();
    renderCurrentQuestion();

    if (activeTags.length > 0) {
      showToast(`✨ 戰前應援啟動：${activeTags.slice(0, 3).join("、")}`);
    }
  }

  function updateBattleHud() {
    document.getElementById("heroHpText").textContent = `HP ${currentSession.heroHp}/100`;
    document.getElementById("heroHpBar").style.width = `${currentSession.heroHp}%`;
    document.getElementById("shieldStatusTag").classList.toggle("hidden", !currentSession.shieldActive);
    const heroBoxEl = document.getElementById("heroBox");
    if (heroBoxEl) heroBoxEl.classList.toggle("hero-shield-active", !!currentSession.shieldActive);
    const shieldDomeEl = document.getElementById("heroShieldDome");
    if (shieldDomeEl) shieldDomeEl.classList.toggle("hidden", !currentSession.shieldActive);

    const isAssessment = currentSession.mode === "assessment";
    const ffBtn = document.getElementById("fiftyFiftyBtn");
    const shBtn = document.getElementById("shieldBtn");
    ffBtn.classList.toggle("hidden", isAssessment);
    shBtn.classList.toggle("hidden", isAssessment);

    document.getElementById("fiftyFiftyText").textContent = `透視鏡 (剩 ${currentSession.fiftyFiftyLeft} 次)`;
    ffBtn.disabled = currentSession.fiftyFiftyLeft <= 0 || currentSession.answeredCurrent;
    ffBtn.classList.toggle("opacity-50", ffBtn.disabled);

    document.getElementById("shieldBtnText").textContent = currentSession.shieldActive
      ? `🛡️ 護盾已啟動 (剩 ${currentSession.shieldsLeft} 次)`
      : `魔法護盾 (剩 ${currentSession.shieldsLeft} 次)`;
    shBtn.disabled = currentSession.shieldsLeft <= 0 || currentSession.shieldActive || currentSession.answeredCurrent;
    shBtn.classList.toggle("opacity-50", shBtn.disabled);

    const card = document.getElementById("questionCard");
    const comboBadge = document.getElementById("comboBadge");
    if (currentSession.combo >= 2) {
      comboBadge.textContent = `🔥 ${currentSession.combo} 連擊 FEVER!`;
      comboBadge.classList.remove("hidden");
      card.classList.add("fever-glow");
    } else {
      comboBadge.classList.add("hidden");
      card.classList.remove("fever-glow");
    }
  }

  function startSpeedTimer() {
    if (speedTimerInterval) clearInterval(speedTimerInterval);
    currentSession.questionStartTime = Date.now();
    const bar = document.getElementById("speedTimerBar");
    const label = document.getElementById("speedBonusLabel");
    bar.style.width = "100%";
    label.textContent = "⚡ 速攻獎勵 +50 金幣";

    speedTimerInterval = setInterval(() => {
      if (currentSession.answeredCurrent) {
        clearInterval(speedTimerInterval);
        return;
      }
      const elapsed = (Date.now() - currentSession.questionStartTime) / 1000;
      const maxBonusSec = 25;
      const pct = Math.max(0, 100 - (elapsed / maxBonusSec) * 100);
      bar.style.width = `${pct}%`;

      if (pct > 50) {
        label.textContent = "⚡ 速攻獎勵 +50 金幣";
      } else if (pct > 0) {
        label.textContent = "⚡ 速攻獎勵 +25 金幣";
      } else {
        label.textContent = "🛡️ 穩陣作答模式（無扣分）";
      }
    }, 250);
  }

  // =========================================================================
  // 9. 題目渲染與五大遊戲機制 (grid_paint, slash_cancel, common_den, shape_split, cannon_choice)
  // =========================================================================
  function renderCurrentQuestion() {
    const q = currentSession.questions[currentSession.currentIndex];
    const total = currentSession.questions.length;
    const idx = currentSession.currentIndex;
    const mechanic = q.mechanic || "cannon_choice";
    const lvl = q.level || 1;

    currentSession.hasFailedCurrent = false;
    currentSession.hitCommonMistakeCurrent = false;
    currentSession.hintsRevealed = 0;
    currentSession.answeredCurrent = false;
    currentSession.selectedBubbleKey = null;
    currentSession.slashedPairIds = [];
    currentSession.paintedRow = false;
    currentSession.paintedCol = false;
    currentSession.chosenLcm = null;
    currentSession.shapeSolved = false;
    currentSession.algebraBuiltIndices = [];
    currentSession.algebraSolved = false;
    currentSession.selectedChartBarKey = null;
    currentSession.barBuilderGrids = 0;
    currentSession.barBuilderSolved = false;
    currentSession.radarSplitOn = false;
    currentSession.radarHighlightOn = false;
    currentSession.helperLcmOpen = false;
    currentSession.helperLcmSolved = false;
    currentSession.helperBorrowOpen = false;
    currentSession.polygonSliceMode = "original";
    currentSession.polygonSlicerSolved = false;
    currentSession.circlePartSolved = false;
    currentSession.selectedCirclePartId = null;
    currentSession.compassRadius = 3;
    currentSession.compassDrawn = false;
    currentSession.compassSolved = false;
    currentSession.flippedDecodeIndices = [];
    currentSession.decodeSolved = false;

    const isAssessment = currentSession.mode === "assessment";

    // 頂部標籤與難度等級
    document.getElementById("quizLevelBadge").textContent =
      currentSession.mode === "clinic"
        ? "🩺 錯題復仇戰"
        : isAssessment
        ? `👑 小 BOSS 總評估 (${idx + 1}/${total})`
        : `第 ${idx + 1} 關`;
    document.getElementById("qNumberTag").textContent = `WAVE ${idx + 1} / ${total}`;

    const diffBadge = document.getElementById("questionDifficultyBadge");
    if (diffBadge) {
      const label = q.levelLabel || (lvl === 1 ? "Level 1（熱身）" : lvl === 2 ? "Level 2（核心）" : "Level 3（挑戰）");
      diffBadge.textContent = label;
      diffBadge.className = `inline-flex items-center px-3 py-1 rounded-full text-xs font-black level-pill-${lvl}`;
    }

    const unitBadge = document.getElementById("examUnitBadge");
    if (unitBadge) {
      if (isAssessment && q.unitLabel) {
        unitBadge.textContent = q.unitLabel;
        unitBadge.classList.remove("hidden");
      } else {
        unitBadge.classList.add("hidden");
      }
    }

    const variantBadge = document.getElementById("variantModeBadge");
    if (variantBadge) {
      if (currentSession.isVariantMode) {
        variantBadge.textContent = currentSession.mode === "clinic" ? "🩺 變題復仇特訓" : "🎲 無限變題特訓";
        variantBadge.classList.remove("hidden");
      } else {
        variantBadge.classList.add("hidden");
      }
    }

    const fxLayer = document.getElementById("battleFxLayer");
    if (fxLayer) fxLayer.innerHTML = "";
    const heroDmgOverlay = document.getElementById("heroDamageOverlay");
    if (heroDmgOverlay) heroDmgOverlay.innerHTML = "";

    const bossBadge = document.getElementById("bossPhaseBadge");
    const arenaEl = document.getElementById("battleArena");
    const monster = isAssessment
      ? (currentSession.examConfig && currentSession.examConfig.boss) || { type: "golem", name: "守護小 BOSS", taunt: "「全力以赴！」" }
      : q.monster || { type: "slime", name: "數學小怪獸", taunt: "「接招吧！」" };

    if (isAssessment) {
      const isEnraged = currentSession.monsterHp <= currentSession.monsterMaxHp / 2;
      if (bossBadge) {
        bossBadge.classList.remove("hidden");
        bossBadge.textContent = isEnraged ? "🔥 小 BOSS 狂暴形態！" : "👑 全冊守護小 BOSS";
      }
      if (arenaEl) arenaEl.classList.toggle("boss-enraged-glow", isEnraged);
      document.getElementById("monsterTaunt").innerHTML = formatMathHTML(
        isEnraged && monster.enragedTaunt ? monster.enragedTaunt : monster.taunt
      );
      if (isEnraged && !currentSession.enragedTriggered) {
        currentSession.enragedTriggered = true;
        BattleVFX.playBossEnrageAwaken();
      }
    } else {
      currentSession.monsterMaxHp = Number(monster.maxHp) > 0 ? Number(monster.maxHp) : 100;
      currentSession.monsterHp = currentSession.monsterMaxHp;
      if (bossBadge) bossBadge.classList.add("hidden");
      if (arenaEl) arenaEl.classList.remove("boss-enraged-glow");
      document.getElementById("monsterTaunt").innerHTML = formatMathHTML(monster.taunt);
    }

    const monsterSpriteEl = document.getElementById("monsterSprite");
    monsterSpriteEl.classList.remove("monster-ko");
    monsterSpriteEl.innerHTML = getMonsterVisualHTML(monster.type, false);
    document.getElementById("monsterName").textContent = monster.name;
    updateMonsterHpUI(monster.type);
    document.getElementById("damageOverlay").innerHTML = "";

    const modeNames = {
      slash_cancel: "⚔️ 模式：約簡斬擊＋能量炮",
      grid_paint: "🎨 模式：分數塗色魔法陣",
      common_den: "🧪 模式：通分母魔法鍋",
      shape_split: "✂️ 模式：圖形割補／分割機關",
      algebra_build: "🧪 模式：代數符號組裝魔法陣",
      bar_builder: "🏗️ 模式：棒形圖建造師",
      polygon_slicer: "✂️ 模式：多邊形分割／填補視圖",
      circle_parts: "🎯 模式：圓形部件識別器",
      compass_draw: "🧭 模式：互動圓規畫圓台",
      numeral_decode: "🏛️ 模式：古今石板解碼台",
      cannon_choice: "🚀 模式：能量炮極速對決"
    };
    document.getElementById("mechanicBadge").textContent = modeNames[mechanic] || modeNames.cannon_choice;

    document.getElementById("questionText").innerHTML = formatMathHTML(q.question);

    // 隱藏所有互動專區
    document.getElementById("slashArena").classList.add("hidden");
    document.getElementById("paintArena").classList.add("hidden");
    document.getElementById("commonDenArena").classList.add("hidden");
    document.getElementById("shapeSplitArena").classList.add("hidden");
    document.getElementById("algebraBuildArena").classList.add("hidden");
    document.getElementById("barChartVisualArena").classList.add("hidden");
    document.getElementById("barBuilderArena").classList.add("hidden");
    document.getElementById("digitRadarArena").classList.add("hidden");
    document.getElementById("fractionHelperArena").classList.add("hidden");
    document.getElementById("geometrySvgArena").classList.add("hidden");
    document.getElementById("circlePartsArena").classList.add("hidden");
    document.getElementById("compassDrawArena").classList.add("hidden");
    const decodeArenaEl = document.getElementById("numeralDecodeArena");
    if (decodeArenaEl) decodeArenaEl.classList.add("hidden");
    const lockHint = document.getElementById("cannonLockHint");
    lockHint.classList.add("hidden");

    if (q.visual && q.visual.type === "compound_bar_chart") {
      setupCompoundBarChart(q.visual);
    }

    if (q.visual && q.visual.type === "geometry_svg") {
      setupGeometrySvgArena(q.visual, mechanic === "polygon_slicer");
    }

    if (q.radarConfig) {
      setupDigitRadarArena(q.radarConfig);
    }

    if (q.fractionHelper) {
      setupFractionHelperArena(q.fractionHelper);
    }

    let lockCannons = false;

    if (mechanic === "slash_cancel" && q.slashConfig) {
      setupSlashArena(q.slashConfig);
      lockCannons = true;
      lockHint.textContent = "🔒 完成上方「約簡斬擊」即可解鎖炮台！";
      lockHint.classList.remove("hidden");
    } else if (mechanic === "grid_paint" && q.paintConfig) {
      setupPaintArena(q.paintConfig);
    } else if (mechanic === "common_den" && q.commonDenConfig) {
      setupCommonDenArena(q.commonDenConfig);
      lockCannons = true;
      lockHint.textContent = "🔒 先選出正確「通分母」即可解鎖炮台！";
      lockHint.classList.remove("hidden");
    } else if (mechanic === "shape_split" && q.shapeConfig) {
      setupShapeSplitArena(q.shapeConfig);
      lockCannons = true;
      lockHint.textContent = "🔒 完成上方「圖形割補／分割」即可解鎖炮台！";
      lockHint.classList.remove("hidden");
    } else if (mechanic === "algebra_build" && q.algebraConfig) {
      setupAlgebraBuildArena(q.algebraConfig);
      lockCannons = true;
      lockHint.textContent = "🔒 先組裝正確代數式即可解鎖炮台！";
      lockHint.classList.remove("hidden");
    } else if (mechanic === "bar_builder" && q.barBuilderConfig) {
      setupBarBuilderArena(q.barBuilderConfig);
      lockCannons = true;
      lockHint.textContent = "🔒 先建造正確格數棒條即可解鎖炮台！";
      lockHint.classList.remove("hidden");
    } else if (mechanic === "polygon_slicer") {
      lockCannons = true;
      lockHint.textContent = "🔒 點擊「✂️ 分割視圖」或「🧩 填補視圖」即可解鎖炮台！";
      lockHint.classList.remove("hidden");
    } else if (mechanic === "circle_parts" && q.circlePartsConfig) {
      setupCirclePartsArena(q.circlePartsConfig);
      lockCannons = true;
      lockHint.textContent = "🔒 先在上方圓形點擊正確線段即可解鎖炮台！";
      lockHint.classList.remove("hidden");
    } else if (mechanic === "compass_draw" && q.compassConfig) {
      setupCompassDrawArena(q.compassConfig);
      lockCannons = true;
      lockHint.textContent = "🔒 先用圓規畫出指定大小嘅圓即可解鎖炮台！";
      lockHint.classList.remove("hidden");
    } else if (mechanic === "numeral_decode" && q.decodeConfig) {
      setupNumeralDecodeArena(q.decodeConfig);
      lockCannons = true;
      lockHint.textContent = "🔒 先點擊翻開全部羅馬數字古石板即可解鎖炮台！";
      lockHint.classList.remove("hidden");
    }

    renderCannonOptions(q, lockCannons);

    document.getElementById("feedbackBox").classList.add("hidden");
    document.getElementById("hintsBox").classList.add("hidden");
    document.getElementById("hintsList").innerHTML = "";

    const totalHints = (q.hintSteps && q.hintSteps.length) || 0;
    const hintBtn = document.getElementById("hintBtn");
    hintBtn.disabled = totalHints === 0;
    hintBtn.classList.toggle("opacity-50", totalHints === 0);
    document.getElementById("hintBtnText").textContent = `精靈提示 (0/${totalHints})`;

    document.getElementById("nextBtn").classList.add("hidden");

    updateBattleHud();
    startSpeedTimer();
  }

  // ---------- 玩法 A：約簡斬擊模式 (slash_cancel) ----------
  function setupSlashArena(cfg) {
    document.getElementById("slashArena").classList.remove("hidden");
    const totalPairs = cfg.pairs.length;
    document.getElementById("slashStatusBadge").textContent = `已斬擊：0 / ${totalPairs} 組`;
    document.getElementById("slashHelperText").textContent = "先點一個「分子氣泡」，再點一個同佢有公因數嘅「分母氣泡」！";
    renderSlashBubbles(cfg);
  }

  function renderSlashBubbles(cfg) {
    const container = document.getElementById("slashBubblesContainer");
    container.innerHTML = "";

    cfg.fractions.forEach((frac, fIdx) => {
      if (fIdx > 0) {
        const mulSign = document.createElement("div");
        mulSign.className = "text-2xl sm:text-3xl font-black text-indigo-400 px-1";
        mulSign.textContent = "×";
        container.appendChild(mulSign);
      }

      const fracBox = document.createElement("div");
      fracBox.className = "flex flex-col items-center gap-2 bg-white px-5 py-3.5 rounded-2xl border-2 border-indigo-200 shadow-xs";

      const numKey = `f${fIdx}_num`;
      fracBox.appendChild(createBubbleButton(numKey, "num", frac.num, cfg));

      const bar = document.createElement("div");
      bar.className = "w-14 h-1 bg-slate-800 rounded-full";
      fracBox.appendChild(bar);

      const denKey = `f${fIdx}_den`;
      fracBox.appendChild(createBubbleButton(denKey, "den", frac.den, cfg));

      container.appendChild(fracBox);
    });
  }

  function createBubbleButton(key, role, origValue, cfg) {
    const mapInfo = cfg.bubbleMap[key];
    const isSlashed = mapInfo && currentSession.slashedPairIds.includes(mapInfo.pairId);
    const isSelected = currentSession.selectedBubbleKey === key;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl font-black text-xl sm:text-2xl flex items-center justify-center transition ${
      isSlashed
        ? "bg-emerald-100 border-2 border-emerald-400 text-emerald-800"
        : isSelected
        ? "bg-amber-300 border-2 border-amber-600 text-slate-900 scale-110 shadow-md"
        : "bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-300 text-indigo-950"
    }`;

    if (isSlashed) {
      btn.innerHTML = `
        <span class="opacity-40 line-through text-base">${origValue}</span>
        <span class="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-emerald-500 text-white text-sm font-black flex items-center justify-center shadow animate-pop">
          ${mapInfo.reduced}
        </span>
        <span class="slash-line absolute w-14 h-1 bg-rose-500 rounded-full"></span>
      `;
    } else {
      btn.textContent = origValue;
      btn.onclick = () => handleBubbleClick(key, role, cfg);
    }
    return btn;
  }

  function handleBubbleClick(key, role, cfg) {
    if (currentSession.answeredCurrent) return;

    if (!currentSession.selectedBubbleKey) {
      currentSession.selectedBubbleKey = key;
      renderSlashBubbles(cfg);
      return;
    }

    if (currentSession.selectedBubbleKey === key) {
      currentSession.selectedBubbleKey = null;
      renderSlashBubbles(cfg);
      return;
    }

    const firstKey = currentSession.selectedBubbleKey;
    const firstRole = firstKey.endsWith("_num") ? "num" : "den";

    if (firstRole === role) {
      playTone("wrong");
      showToast("⚠️ 約簡要揀一個「分子」配一個「分母」呀！");
      currentSession.selectedBubbleKey = key;
      renderSlashBubbles(cfg);
      return;
    }

    const infoA = cfg.bubbleMap[firstKey];
    const infoB = cfg.bubbleMap[key];

    if (infoA && infoB && infoA.pairId === infoB.pairId && !currentSession.slashedPairIds.includes(infoA.pairId)) {
      playTone("slash");
      currentSession.slashedPairIds.push(infoA.pairId);
      currentSession.selectedBubbleKey = null;
      renderSlashBubbles(cfg);

      const totalPairs = cfg.pairs.length;
      const doneCount = currentSession.slashedPairIds.length;
      document.getElementById("slashStatusBadge").textContent = `已斬擊：${doneCount} / ${totalPairs} 組`;

      if (doneCount >= totalPairs) {
        document.getElementById("slashHelperText").innerHTML =
          `<span class="text-emerald-700 font-black">⚔️ 完美約簡斬擊！能量炮台已解鎖，快發射最終答案！</span>`;
        document.getElementById("cannonLockHint").classList.add("hidden");
        unlockCannons();
      } else {
        document.getElementById("slashHelperText").textContent = "斬得好！仲有一組可以約簡，繼續搵出嚟！";
      }
    } else {
      playTone("wrong");
      showToast("🤔 呢兩個數無得約簡喎，再睇真啲邊個分子同分母有公因數！");
      currentSession.selectedBubbleKey = null;
      renderSlashBubbles(cfg);
    }
  }

  // ---------- 玩法 B：互動分數塗色魔法陣 (grid_paint) ----------
  function setupPaintArena(cfg) {
    document.getElementById("paintArena").classList.remove("hidden");
    document.getElementById("paintRowBtn").innerHTML = `🖌️ 橫向塗滿 ${formatMathHTML(cfg.labelA)}`;
    document.getElementById("paintColBtn").innerHTML = `🖌️ 縱向塗滿 ${formatMathHTML(cfg.labelB)}`;
    renderInteractiveGridSVG(cfg);
  }

  function toggleGridPaint(axis) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.paintConfig) return;
    playTone("slash");
    if (axis === "row") currentSession.paintedRow = !currentSession.paintedRow;
    if (axis === "col") currentSession.paintedCol = !currentSession.paintedCol;
    renderInteractiveGridSVG(q.paintConfig);
  }

  function renderInteractiveGridSVG(cfg) {
    const { rows, cols, targetRows, targetCols } = cfg;
    const cellW = 48;
    const cellH = 40;
    const pad = 14;
    const svgW = cols * cellW + pad * 2;
    const svgH = rows * cellH + pad * 2;

    let cells = "";
    let overlapCount = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = pad + c * cellW;
        const y = pad + r * cellH;
        const isRowPainted = currentSession.paintedRow && r < targetRows;
        const isColPainted = currentSession.paintedCol && c < targetCols;

        let fill = "#FFFFFF";
        if (isRowPainted && isColPainted) {
          fill = "#34D399";
          overlapCount++;
        } else if (isRowPainted) {
          fill = "#93C5FD";
        } else if (isColPainted) {
          fill = "#FDE047";
        }

        cells += `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="${fill}" stroke="#334155" stroke-width="2" />`;
        if (isRowPainted && isColPainted) {
          cells += `<text x="${x + cellW / 2}" y="${y + cellH / 2 + 5}" text-anchor="middle" font-size="15" font-weight="900" fill="#064E3B">★</text>`;
        }
      }
    }

    document.getElementById("interactiveGridSvgWrap").innerHTML = `
      <svg viewBox="0 0 ${svgW} ${svgH}" class="w-48 sm:w-56 h-auto">
        ${cells}
      </svg>
    `;

    const noteEl = document.getElementById("paintFeedbackNote");
    if (currentSession.paintedRow && currentSession.paintedCol) {
      const totalCells = rows * cols;
      noteEl.innerHTML = `重疊綠色有 ${overlapCount} 格（共 ${totalCells} 格），即 ${formatMathHTML(`${overlapCount}/${totalCells}`)}，記得「約至最簡」再發射答案！`;
    } else {
      noteEl.textContent = "塗滿兩種顏色後，數一數「綠色重疊格數 ÷ 總格數」並約至最簡！";
    }
  }

  // ---------- 玩法 C：通分母魔法鍋 (common_den) ----------
  function setupCommonDenArena(cfg) {
    document.getElementById("commonDenArena").classList.remove("hidden");
    renderCommonDenView(cfg);
  }

  function renderCommonDenView(cfg) {
    const exprEl = document.getElementById("commonDenExpr");
    const choicesEl = document.getElementById("commonDenChoices");
    const resultEl = document.getElementById("commonDenConverted");

    const f0 = cfg.fractions[0];
    const f1 = cfg.fractions[1];
    const f0Html = buildFracHtml(f0.num, f0.den, f0.whole || "");
    const f1Html = buildFracHtml(f1.num, f1.den, f1.whole || "");

    exprEl.innerHTML = `
      <div class="flex items-center justify-center gap-3 text-2xl sm:text-3xl font-black text-slate-900">
        ${f0Html}
        <span class="text-emerald-600">${escapeHtml(cfg.operator)}</span>
        ${f1Html}
      </div>
    `;

    const solved = currentSession.chosenLcm === cfg.correctLcm;

    choicesEl.innerHTML = cfg.lcmChoices
      .map((val) => {
        const isCorrectPicked = solved && val === cfg.correctLcm;
        return `
          <button type="button" onclick="pickCommonDenominator(${val})" ${solved ? "disabled" : ""}
            class="px-5 py-3 rounded-2xl font-black text-lg sm:text-xl border-2 btn-3d transition ${
              isCorrectPicked
                ? "bg-emerald-500 border-emerald-700 text-white scale-105"
                : solved
                ? "bg-slate-100 border-slate-200 text-slate-400 opacity-50"
                : "bg-white hover:bg-emerald-50 border-emerald-300 text-emerald-900"
            }">
            分母 ${val}
          </button>
        `;
      })
      .join("");

    if (solved && cfg.converted) {
      const c0 = cfg.converted[0];
      const c1 = cfg.converted[1];
      const c0Html = buildFracHtml(c0.num, c0.den, c0.whole || "");
      const c1Html = buildFracHtml(c1.num, c1.den, c1.whole || "");
      resultEl.classList.remove("hidden");
      resultEl.innerHTML = `
        <div class="bg-white rounded-2xl p-3.5 border-2 border-emerald-300 text-center space-y-2 animate-pop">
          <div class="text-xs font-black text-emerald-700">
            ✨ 通分成功！分子分母同乘倍數（左邊 ×${c0.factor}，右邊 ×${c1.factor}）
          </div>
          <div class="flex items-center justify-center gap-3 text-xl sm:text-2xl font-black text-slate-900">
            ${c0Html}
            <span class="text-emerald-600">${escapeHtml(cfg.operator)}</span>
            ${c1Html}
            <span class="text-slate-400">＝ ？</span>
          </div>
          <div class="text-xs font-bold text-emerald-700">炮台已解鎖！快發射最後約至最簡嘅答案！</div>
        </div>
      `;
    } else {
      resultEl.classList.add("hidden");
      resultEl.innerHTML = "";
    }
  }

  function pickCommonDenominator(val) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.commonDenConfig || currentSession.answeredCurrent) return;
    const cfg = q.commonDenConfig;

    if (val === cfg.correctLcm) {
      playTone("pop");
      currentSession.chosenLcm = val;
      renderCommonDenView(cfg);
      document.getElementById("cannonLockHint").classList.add("hidden");
      unlockCannons();
      showToast(`🧪 啱晒！最小公倍數通分母係 ${val}，炮台已解鎖！`);
    } else {
      playTone("wrong");
      const d0 = cfg.fractions[0].den;
      const d1 = cfg.fractions[1].den;
      if (val % d0 === 0 && val % d1 === 0) {
        showToast(`💡 ${val} 係公倍數，但未係「最細」喎！試下搵最小公倍數 ${cfg.correctLcm}！`);
      } else {
        showToast(`⚠️ ${val} 唔可以同時被 ${d0} 同 ${d1} 整除，唔可以做通分母呀！`);
      }
    }
  }

  // ---------- 玩法 D：圖形割補／分割拖拉互動 (shape_split) ----------
  function setupShapeSplitArena(cfg) {
    const arena = document.getElementById("shapeSplitArena");
    arena.classList.remove("hidden");
    document.getElementById("shapeSplitInstruction").textContent = cfg.instruction || "拖拉或點擊機關完成圖形變身！";
    renderShapeSplitSVG(cfg);
  }

  function completeShapeSplit() {
    if (currentSession.shapeSolved) return;
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.shapeConfig) return;
    playTone("slash");
    currentSession.shapeSolved = true;
    renderShapeSplitSVG(q.shapeConfig);
    document.getElementById("cannonLockHint").classList.add("hidden");
    unlockCannons();
    showToast("✂️ 圖形機關破解成功！睇清尺寸發射能量炮！");
  }

  function renderShapeSplitSVG(cfg) {
    const wrap = document.getElementById("shapeSplitSvgWrap");
    const statusBadge = document.getElementById("shapeSplitStatus");
    const actionBtn = document.getElementById("shapeSplitActionBtn");
    const solved = currentSession.shapeSolved;

    if (solved) {
      statusBadge.textContent = "✅ 變身完成！已解鎖炮台";
      statusBadge.className = "px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black";
      actionBtn.classList.add("hidden");
    } else {
      statusBadge.textContent = "👆 可拖拉或點擊圖形機關";
      statusBadge.className = "px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-black";
      actionBtn.classList.remove("hidden");
    }

    if (cfg.mode === "cut_move") {
      // 平行四邊形割補變長方形
      actionBtn.textContent = "✂️ 一鍵割補變長方形";
      const pieceTransform = solved ? "translate(170, 0)" : "translate(0, 0)";
      wrap.innerHTML = `
        <svg id="shapeInteractiveSvg" viewBox="0 0 360 175" class="w-full max-w-sm h-auto shape-drag-stage">
          <!-- 右側長方形補位虛線框 -->
          <polygon points="240,30 290,30 240,130" fill="${solved ? "#FEF3C7" : "none"}" stroke="#F59E0B" stroke-width="2.5" stroke-dasharray="6,4" />
          <!-- 主體梯形部分 (平行四邊形右半部) -->
          <polygon points="70,30 240,30 240,130 20,130" fill="#BAE6FD" stroke="#0284C7" stroke-width="3" style="display:none"/>
          <polygon points="70,30 240,30 190,130 70,130" fill="#BAE6FD" stroke="#0284C7" stroke-width="3" />
          <!-- 右下補完直角三角形空白處（原平行四邊形本體）-->
          <polygon points="240,30 240,130 190,130" fill="#BAE6FD" stroke="#0284C7" stroke-width="3" style="display:none"/>
          <!-- 簡潔正確幾何：平行四邊形頂 (70,30)-(240,30)，底 (20,130)-(190,130) -->
          <polygon points="70,30 240,30 190,130 70,130" fill="#BAE6FD" stroke="#0284C7" stroke-width="3" />
          <!-- 垂直高虛線與直角符號 -->
          <line x1="70" y1="30" x2="70" y2="130" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="5,3" />
          <rect x="70" y="118" width="12" height="12" fill="none" stroke="#DC2626" stroke-width="2" />
          <!-- 可拖拉／點擊的左邊三角形 (20,130)-(70,30)-(70,130) 移去右邊 (190,130)-(240,30)-(240,130) -->
          <g id="dragPieceGroup" transform="${pieceTransform}" class="${solved ? "" : "draggable-piece"}">
            <polygon points="20,130 70,30 70,130" fill="#FDBA74" stroke="#EA580C" stroke-width="3" />
            <text x="53" y="106" text-anchor="middle" font-size="12" font-weight="900" fill="#9A3412">${solved ? "✓" : "拖我"}</text>
          </g>
          <!-- 尺寸標示 -->
          <text x="80" y="84" font-size="14" font-weight="900" fill="#DC2626">高 ${cfg.height} cm</text>
          <text x="155" y="155" text-anchor="middle" font-size="14" font-weight="900" fill="#0369A1">${solved ? `長方形長 ${cfg.base} cm` : `底 ${cfg.base} cm`}</text>
          <text x="228" y="84" font-size="13" font-weight="800" fill="#64748B">${solved ? "" : `斜邊 ${cfg.slant} cm`}</text>
        </svg>
      `;
      if (!solved) attachDragOrTapHandler("dragPieceGroup", 170, 0);
    } else if (cfg.mode === "double_tri") {
      // 兩個相同三角形拼成平行四邊形
      actionBtn.textContent = "🧩 一鍵拼合兩個三角形";
      const pieceTransform = solved ? "translate(-95, 0)" : "translate(0, 0)";
      wrap.innerHTML = `
        <svg id="shapeInteractiveSvg" viewBox="0 0 360 175" class="w-full max-w-sm h-auto shape-drag-stage">
          <!-- 虛線目標框 -->
          <polygon points="105,35 235,35 195,135" fill="none" stroke="#D97706" stroke-width="2.5" stroke-dasharray="6,4" />
          <!-- 原三角形 -->
          <polygon points="45,135 105,35 195,135" fill="#A5F3FC" stroke="#0891B2" stroke-width="3" />
          <line x1="105" y1="35" x2="105" y2="135" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="5,3" />
          <rect x="105" y="123" width="12" height="12" fill="none" stroke="#DC2626" stroke-width="2" />
          <text x="114" y="96" font-size="13" font-weight="900" fill="#DC2626">高 ${cfg.height} cm</text>
          <text x="120" y="156" text-anchor="middle" font-size="14" font-weight="900" fill="#0E7490">底 ${cfg.base} cm</text>
          <!-- 可拖拉複製三角形 (初始向右偏 +95) -->
          <g id="dragPieceGroup" transform="${pieceTransform}" class="${solved ? "" : "draggable-piece"}">
            <polygon points="200,35 330,35 290,135" fill="#FDE68A" stroke="#D97706" stroke-width="3" />
            <text x="275" y="75" text-anchor="middle" font-size="12" font-weight="900" fill="#92400E">${solved ? "拼成平行四邊形!" : "拖向左邊拼合"}</text>
          </g>
        </svg>
      `;
      if (!solved) attachDragOrTapHandler("dragPieceGroup", -95, 0);
    } else {
      // split_compound: L 形多邊形分割
      actionBtn.textContent = "✂️ 點擊剪開成兩個長方形";
      wrap.innerHTML = `
        <svg id="shapeInteractiveSvg" viewBox="0 0 340 190" class="w-full max-w-sm h-auto shape-drag-stage">
          ${
            solved
              ? `
                <!-- 已分割成 A + B 兩塊清晰長方形 -->
                <rect x="50" y="25" width="76" height="125" fill="#BAE6FD" stroke="#0284C7" stroke-width="3" />
                <text x="88" y="88" text-anchor="middle" font-size="15" font-weight="900" fill="#0369A1">A: 4×10</text>
                <rect x="138" y="87" width="132" height="63" fill="#FBCFE8" stroke="#DB2777" stroke-width="3" />
                <text x="204" y="122" text-anchor="middle" font-size="14" font-weight="900" fill="#9D174D">B: (11-4)=7 × 5</text>
                <text x="88" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="#0369A1">4 cm</text>
                <text x="34" y="92" text-anchor="middle" font-size="13" font-weight="900" fill="#0369A1">10cm</text>
                <text x="204" y="170" text-anchor="middle" font-size="13" font-weight="900" fill="#9D174D">底 = 11 - 4 = 7 cm</text>
                <text x="292" y="122" text-anchor="middle" font-size="13" font-weight="900" fill="#9D174D">5cm</text>
              `
              : `
                <!-- 完整 L 形 -->
                <path d="M55,25 L131,25 L131,87 L263,87 L263,150 L55,150 Z" fill="#E0E7FF" stroke="#4338CA" stroke-width="3" />
                <!-- 虛線分割線與可點擊剪刀 -->
                <line x1="131" y1="87" x2="131" y2="150" stroke="#EF4444" stroke-width="3.5" stroke-dasharray="6,4" />
                <g id="dragPieceGroup" class="draggable-piece" style="cursor:pointer">
                  <circle cx="131" cy="118" r="18" fill="#FEF08A" stroke="#EF4444" stroke-width="2.5" />
                  <text x="131" y="124" text-anchor="middle" font-size="18">✂️</text>
                </g>
                <text x="93" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="#1E293B">4 cm</text>
                <text x="34" y="92" text-anchor="middle" font-size="13" font-weight="900" fill="#1E293B">10 cm</text>
                <text x="159" y="172" text-anchor="middle" font-size="13" font-weight="900" fill="#1E293B">總底 11 cm</text>
                <text x="288" y="122" text-anchor="middle" font-size="13" font-weight="900" fill="#1E293B">5 cm</text>
              `
          }
        </svg>
      `;
      if (!solved) {
        const scissor = document.getElementById("dragPieceGroup");
        if (scissor) scissor.addEventListener("click", completeShapeSplit);
      }
    }
  }

  function attachDragOrTapHandler(groupId, targetDx, targetDy) {
    const svg = document.getElementById("shapeInteractiveSvg");
    const piece = document.getElementById(groupId);
    if (!svg || !piece) return;

    let dragging = false;
    let movedDist = 0;
    let startClientX = 0;
    let startClientY = 0;

    piece.addEventListener("pointerdown", (e) => {
      if (currentSession.shapeSolved) return;
      dragging = true;
      movedDist = 0;
      startClientX = e.clientX;
      startClientY = e.clientY;
      piece.classList.add("dragging");
      if (piece.setPointerCapture) {
        try { piece.setPointerCapture(e.pointerId); } catch (_) {}
      }
      e.preventDefault();
    });

    piece.addEventListener("pointermove", (e) => {
      if (!dragging || currentSession.shapeSolved) return;
      const rect = svg.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      const scaleX = vb.width / rect.width;
      const dx = (e.clientX - startClientX) * scaleX;
      movedDist = Math.abs(dx);

      // 限制拖拉方向朝目標位移
      const clampedX = targetDx >= 0 ? Math.max(0, Math.min(targetDx, dx)) : Math.min(0, Math.max(targetDx, dx));
      piece.setAttribute("transform", `translate(${clampedX}, 0)`);

      if (Math.abs(clampedX - targetDx) < 35) {
        dragging = false;
        piece.classList.remove("dragging");
        completeShapeSplit();
      }
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      piece.classList.remove("dragging");
      // 若學生直接輕點該幾何塊（移動距離少於 8px），貼心支援一鍵自動割補！
      if (movedDist < 8) {
        completeShapeSplit();
      } else if (!currentSession.shapeSolved) {
        piece.setAttribute("transform", "translate(0, 0)");
      }
    };

    piece.addEventListener("pointerup", endDrag);
    piece.addEventListener("pointercancel", endDrag);
  }

  // ---------- 玩法 E：代數符號組裝模式 (algebra_build) ----------
  function setupAlgebraBuildArena(cfg) {
    document.getElementById("algebraBuildArena").classList.remove("hidden");
    document.getElementById("algebraBuildInstruction").textContent =
      cfg.instruction || "🧪 點擊下方卡牌，組裝正確代數式！";
    // 字卡隨機擺放（每題只洗牌一次；只影響顯示次序，唔影響 token 索引同答案判定）
    const n = cfg.tokens.length;
    const sameOrderOrPrefix = (ord) => {
      const isIdentity = ord.every((idx, k) => idx === k);
      const startsWithTarget =
        Array.isArray(cfg.targetTokens) &&
        cfg.targetTokens.length > 0 &&
        cfg.tokens.length >= cfg.targetTokens.length &&
        cfg.targetTokens.every((t, k) => cfg.tokens[ord[k]] === t);
      return isIdentity || startsWithTarget;
    };
    let order;
    let tries = 0;
    do {
      order = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      tries++;
    } while (n > 1 && sameOrderOrPrefix(order) && tries < 20);
    currentSession.algebraTokenOrder = order;
    renderAlgebraBuildView(cfg);
  }

  function renderAlgebraBuildView(cfg) {
    const slotsEl = document.getElementById("algebraBuildSlots");
    const tokensEl = document.getElementById("algebraBuildTokens");
    const verifyBtn = document.getElementById("algebraVerifyBtn");
    const solved = currentSession.algebraSolved;

    if (solved && cfg.previewFraction) {
      slotsEl.innerHTML = `
        <div class="flex items-center gap-2 text-emerald-700 animate-pop">
          <span>✅</span>
          ${buildFracHtml(escapeHtml(cfg.previewFraction.num), escapeHtml(cfg.previewFraction.den))}
        </div>
      `;
    } else if (currentSession.algebraBuiltIndices.length === 0) {
      slotsEl.innerHTML = `<span class="text-sm font-bold text-slate-400">👆 請依序點擊下方符號卡牌放到這裡</span>`;
    } else {
      slotsEl.innerHTML = currentSession.algebraBuiltIndices
        .map((tokenIdx, slotPos) => {
          const val = cfg.tokens[tokenIdx];
          return `
            <button type="button" translate="no" onclick="removeAlgebraSlot(${slotPos})" ${solved ? "disabled" : ""}
              class="notranslate px-4 py-2 rounded-xl border-2 font-black text-lg sm:text-xl transition ${
                solved
                  ? "bg-emerald-100 border-emerald-400 text-emerald-900"
                  : "bg-purple-100 hover:bg-rose-100 border-purple-400 text-purple-950"
              }">
              ${escapeHtml(val)}
            </button>
          `;
        })
        .join("");
    }

    const displayOrder =
      Array.isArray(currentSession.algebraTokenOrder) && currentSession.algebraTokenOrder.length === cfg.tokens.length
        ? currentSession.algebraTokenOrder
        : cfg.tokens.map((_, i) => i);
    tokensEl.innerHTML = displayOrder
      .map((idx) => {
        const val = cfg.tokens[idx];
        const used = currentSession.algebraBuiltIndices.includes(idx);
        return `
          <button type="button" translate="no" onclick="pickAlgebraToken(${idx})" ${used || solved ? "disabled" : ""}
            class="notranslate px-4 py-2.5 rounded-2xl border-2 font-black text-lg btn-3d transition ${
              used || solved
                ? "bg-slate-100 border-slate-200 text-slate-400 opacity-45 cursor-not-allowed"
                : "bg-white hover:bg-purple-50 border-purple-300 text-purple-900"
            }">
            ${escapeHtml(val)}
          </button>
        `;
      })
      .join("");

    verifyBtn.disabled = solved;
    verifyBtn.classList.toggle("opacity-50", solved);
    verifyBtn.textContent = solved ? "✅ 已解鎖能量炮！" : "✅ 確認組合並解鎖炮台";
  }

  function pickAlgebraToken(tokenIdx) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.algebraConfig || currentSession.algebraSolved || currentSession.answeredCurrent) return;
    if (currentSession.algebraBuiltIndices.includes(tokenIdx)) return;
    playTone("pop");
    currentSession.algebraBuiltIndices.push(tokenIdx);
    renderAlgebraBuildView(q.algebraConfig);
  }

  function removeAlgebraSlot(slotPos) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.algebraConfig || currentSession.algebraSolved || currentSession.answeredCurrent) return;
    currentSession.algebraBuiltIndices.splice(slotPos, 1);
    renderAlgebraBuildView(q.algebraConfig);
  }

  function resetAlgebraBuild() {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.algebraConfig || currentSession.algebraSolved || currentSession.answeredCurrent) return;
    currentSession.algebraBuiltIndices = [];
    renderAlgebraBuildView(q.algebraConfig);
  }

  function verifyAlgebraBuild() {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.algebraConfig || currentSession.algebraSolved || currentSession.answeredCurrent) return;
    const cfg = q.algebraConfig;
    const built = currentSession.algebraBuiltIndices.map((i) => cfg.tokens[i]);
    const isMatch =
      built.length === cfg.targetTokens.length &&
      built.every((v, idx) => v === cfg.targetTokens[idx]);

    if (isMatch) {
      playTone("slash");
      currentSession.algebraSolved = true;
      renderAlgebraBuildView(cfg);
      document.getElementById("cannonLockHint").classList.add("hidden");
      unlockCannons();
      showToast("🧪 代數式組裝成功！炮台已解鎖，快發射答案！");
    } else {
      playTone("wrong");
      showToast("🤔 順序好似仲未啱喎，再睇清楚題目同符號順序！");
    }
  }

  // ---------- 視覺圖表：動態複合棒形圖 SVG 渲染器 (compound_bar_chart) ----------
  function setupCompoundBarChart(visual) {
    document.getElementById("barChartVisualArena").classList.remove("hidden");
    document.getElementById("barChartTitle").textContent = visual.title || "複合棒形圖";
    document.getElementById("barChartScaleBadge").textContent = `1 格代表 ${visual.scalePerGrid} ${visual.unit || ""}`;

    const legendEl = document.getElementById("barChartLegend");
    legendEl.innerHTML = (visual.series || [])
      .map(
        (s) => `
          <div class="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
            <span class="w-3.5 h-3.5 rounded-sm inline-block" style="background:${escapeHtml(s.color)}"></span>
            <span>${escapeHtml(s.label)}</span>
          </div>
        `
      )
      .join("");

    document.getElementById("barChartAlignNote").textContent =
      "💡 提示：點擊任何一條棒條，即可畫出虛線對齊刻度讀數！";
    renderCompoundBarChartSVG(visual);
  }

  function selectChartBar(catIdx, serIdx) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.visual) return;
    playTone("pop");
    const key = `${catIdx}_${serIdx}`;
    currentSession.selectedChartBarKey = currentSession.selectedChartBarKey === key ? null : key;
    renderCompoundBarChartSVG(q.visual);

    const noteEl = document.getElementById("barChartAlignNote");
    if (currentSession.selectedChartBarKey) {
      const cat = q.visual.categories[catIdx];
      const ser = q.visual.series[serIdx];
      const grids = cat.values[serIdx];
      noteEl.textContent = `📏 已對齊【${cat.name} · ${ser.label}】：${grids} 格（共 ${grids * q.visual.scalePerGrid} ${q.visual.unit || ""}）`;
    } else {
      noteEl.textContent = "💡 提示：點擊任何一條棒條，即可畫出虛線對齊刻度讀數！";
    }
  }

  function renderCompoundBarChartSVG(visual) {
    const wrap = document.getElementById("barChartSvgWrap");
    const maxG = visual.maxGrids || 6;
    const cats = visual.categories || [];
    const sers = visual.series || [];
    const scale = visual.scalePerGrid || 1000;

    if (visual.orientation === "horizontal") {
      const padL = 78;
      const padR = 26;
      const padT = 20;
      const padB = 42;
      const plotW = 300;
      const rowH = Math.max(54, sers.length * 24 + 18);
      const plotH = cats.length * rowH;
      const svgW = padL + plotW + padR;
      const svgH = padT + plotH + padB;
      const gridPx = plotW / maxG;

      let gridLines = "";
      for (let g = 0; g <= maxG; g++) {
        const x = padL + g * gridPx;
        gridLines += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + plotH}" stroke="#CBD5E1" stroke-width="1.5" />`;
        gridLines += `<text x="${x}" y="${padT + plotH + 18}" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">${g * scale}</text>`;
      }
      gridLines += `<text x="${padL + plotW / 2}" y="${svgH - 6}" text-anchor="middle" font-size="11" font-weight="900" fill="#0F766E">${escapeHtml(visual.unit || "")}</text>`;

      let bars = "";
      let alignLine = "";
      cats.forEach((cat, cIdx) => {
        const catTop = padT + cIdx * rowH;
        bars += `<text x="${padL - 8}" y="${catTop + rowH / 2 + 4}" text-anchor="end" font-size="12" font-weight="900" fill="#1E293B">${escapeHtml(cat.name)}</text>`;
        cat.values.forEach((val, sIdx) => {
          const bh = 20;
          const y = catTop + 10 + sIdx * (bh + 4);
          const w = val * gridPx;
          const key = `${cIdx}_${sIdx}`;
          const isSel = currentSession.selectedChartBarKey === key;
          const color = (sers[sIdx] && sers[sIdx].color) || "#3B82F6";
          bars += `<rect x="${padL}" y="${y}" width="${w}" height="${bh}" rx="4" fill="${color}" stroke="${isSel ? "#0F172A" : "none"}" stroke-width="${isSel ? 2.5 : 0}" style="cursor:pointer" onclick="selectChartBar(${cIdx}, ${sIdx})" />`;
          if (isSel) {
            const ax = padL + w;
            alignLine = `<line x1="${ax}" y1="${y}" x2="${ax}" y2="${padT + plotH}" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="5,3" />
                         <circle cx="${ax}" cy="${padT + plotH}" r="4" fill="#DC2626" />`;
          }
        });
      });

      wrap.innerHTML = `<svg viewBox="0 0 ${svgW} ${svgH}" class="w-full max-w-md h-auto">${gridLines}${bars}${alignLine}</svg>`;
      return;
    }

    // 縱向複合棒形圖 (vertical)
    const padL = 62;
    const padR = 20;
    const padT = 20;
    const padB = 38;
    const plotH = 185;
    const catW = Math.max(88, sers.length * 34 + 28);
    const plotW = Math.max(240, cats.length * catW);
    const svgW = padL + plotW + padR;
    const svgH = padT + plotH + padB;
    const gridPx = plotH / maxG;

    let gridLines = "";
    for (let g = 0; g <= maxG; g++) {
      const y = padT + plotH - g * gridPx;
      gridLines += `<line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="#CBD5E1" stroke-width="1.5" />`;
      gridLines += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="800" fill="#475569">${g * scale}</text>`;
    }
    gridLines += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#334155" stroke-width="2" />`;
    gridLines += `<line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="#334155" stroke-width="2" />`;

    let bars = "";
    let alignLine = "";
    const groupSlotW = plotW / Math.max(1, cats.length);
    cats.forEach((cat, cIdx) => {
      const centerX = padL + cIdx * groupSlotW + groupSlotW / 2;
      bars += `<text x="${centerX}" y="${padT + plotH + 20}" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">${escapeHtml(cat.name)}</text>`;
      const bw = 26;
      const totalBarsW = cat.values.length * bw + (cat.values.length - 1) * 6;
      const startX = centerX - totalBarsW / 2;
      cat.values.forEach((val, sIdx) => {
        const h = val * gridPx;
        const x = startX + sIdx * (bw + 6);
        const y = padT + plotH - h;
        const key = `${cIdx}_${sIdx}`;
        const isSel = currentSession.selectedChartBarKey === key;
        const color = (sers[sIdx] && sers[sIdx].color) || "#3B82F6";
        bars += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="4" fill="${color}" stroke="${isSel ? "#0F172A" : "none"}" stroke-width="${isSel ? 2.5 : 0}" style="cursor:pointer" onclick="selectChartBar(${cIdx}, ${sIdx})" />`;
        if (isSel) {
          alignLine = `<line x1="${padL}" y1="${y}" x2="${x + bw}" y2="${y}" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="5,3" />
                       <circle cx="${padL}" cy="${y}" r="4" fill="#DC2626" />`;
        }
      });
    });

    wrap.innerHTML = `<svg viewBox="0 0 ${svgW} ${svgH}" class="w-full max-w-md h-auto">${gridLines}${bars}${alignLine}</svg>`;
  }

  // ---------- 玩法 F：棒形圖建造師 (bar_builder) ----------
  function setupBarBuilderArena(cfg) {
    document.getElementById("barBuilderArena").classList.remove("hidden");
    renderBarBuilderSVG(cfg);
  }

  function adjustBarBuilder(delta) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.barBuilderConfig || currentSession.barBuilderSolved || currentSession.answeredCurrent) return;
    const cfg = q.barBuilderConfig;
    const nextVal = Math.max(0, Math.min(cfg.maxGrids, currentSession.barBuilderGrids + delta));
    if (nextVal !== currentSession.barBuilderGrids) {
      playTone("pop");
      currentSession.barBuilderGrids = nextVal;
      renderBarBuilderSVG(cfg);
    }
  }

  function renderBarBuilderSVG(cfg) {
    const wrap = document.getElementById("barBuilderSvgWrap");
    const readout = document.getElementById("barBuilderReadout");
    const verifyBtn = document.getElementById("barBuilderVerifyBtn");
    const g = currentSession.barBuilderGrids;
    const maxG = cfg.maxGrids || 5;
    const scale = cfg.scalePerGrid || 10000;

    readout.textContent = `目前高度：${g} 格（${g * scale} ${cfg.unit || ""}）`;

    const padL = 66;
    const padR = 24;
    const padT = 20;
    const padB = 34;
    const plotW = 200;
    const plotH = 175;
    const svgW = padL + plotW + padR;
    const svgH = padT + plotH + padB;
    const gridPx = plotH / maxG;

    let gridLines = "";
    for (let i = 0; i <= maxG * 2; i++) {
      const val = i * 0.5;
      const y = padT + plotH - val * gridPx;
      const isWhole = i % 2 === 0;
      gridLines += `<line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="${isWhole ? "#94A3B8" : "#E2E8F0"}" stroke-width="${isWhole ? 1.5 : 1}" stroke-dasharray="${isWhole ? "" : "4,3"}" />`;
      if (isWhole) {
        gridLines += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="800" fill="#475569">${val * scale}</text>`;
      }
    }

    const barW = 54;
    const barX = padL + plotW / 2 - barW / 2;
    const barH = g * gridPx;
    const barY = padT + plotH - barH;
    const barColor = currentSession.barBuilderSolved ? "#10B981" : "#14B8A6";

    wrap.innerHTML = `
      <svg viewBox="0 0 ${svgW} ${svgH}" class="w-full max-w-xs h-auto">
        ${gridLines}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#334155" stroke-width="2" />
        <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="#334155" stroke-width="2" />
        <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="4" fill="${barColor}" stroke="#0F766E" stroke-width="2" />
        <text x="${padL + plotW / 2}" y="${padT + plotH + 20}" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">${escapeHtml(cfg.category || "數據")}</text>
      </svg>
    `;

    verifyBtn.disabled = currentSession.barBuilderSolved;
    verifyBtn.classList.toggle("opacity-50", currentSession.barBuilderSolved);
    verifyBtn.textContent = currentSession.barBuilderSolved ? "✅ 已鎖定棒條並解鎖炮台！" : "✅ 鎖定棒條並解鎖炮台";
  }

  function verifyBarBuilder() {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.barBuilderConfig || currentSession.barBuilderSolved || currentSession.answeredCurrent) return;
    const cfg = q.barBuilderConfig;
    if (currentSession.barBuilderGrids === cfg.targetGrids) {
      playTone("slash");
      currentSession.barBuilderSolved = true;
      renderBarBuilderSVG(cfg);
      document.getElementById("cannonLockHint").classList.add("hidden");
      unlockCannons();
      showToast(`🏗️ 太棒了！${cfg.rawValue} 湊整至千位後最接近 ${cfg.targetGrids} 格，炮台已解鎖！`);
    } else {
      playTone("wrong");
      showToast(`🤔 仲差少少！先將 ${cfg.rawValue} 湊整至千位，再睇下最接近幾多格！`);
    }
  }

  // ---------- 輔助互動 G：多位數分級雷達與四捨五入觀察位高亮 (radarConfig) ----------
  const PLACE_NAMES = ["個", "十", "百", "千", "萬", "十萬", "百萬", "千萬", "億", "十億"];

  function setupDigitRadarArena(cfg) {
    document.getElementById("digitRadarArena").classList.remove("hidden");
    const hlBtn = document.getElementById("radarHighlightBtn");
    const hasHighlight =
      cfg.roundTargetPos !== undefined || cfg.observePos !== undefined || cfg.focusPos !== undefined;
    hlBtn.classList.toggle("hidden", !hasHighlight);
    if (hasHighlight) {
      document.getElementById("radarHighlightBtnText").textContent =
        cfg.roundTargetPos !== undefined ? "四捨五入觀察位高亮" : "關鍵數位高亮";
    }
    renderDigitRadarBoard(cfg);
  }

  function toggleDigitRadarSplit() {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.radarConfig) return;
    playTone("pop");
    currentSession.radarSplitOn = !currentSession.radarSplitOn;
    renderDigitRadarBoard(q.radarConfig);
  }

  function toggleDigitRadarHighlight() {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.radarConfig) return;
    playTone("pop");
    currentSession.radarHighlightOn = !currentSession.radarHighlightOn;
    renderDigitRadarBoard(q.radarConfig);
  }

  function renderDigitRadarBoard(cfg) {
    const board = document.getElementById("digitRadarBoard");
    const legend = document.getElementById("radarTierLegend");
    const noteEl = document.getElementById("digitRadarNote");
    const splitOn = currentSession.radarSplitOn;
    const hlOn = currentSession.radarHighlightOn;

    legend.classList.toggle("hidden", !splitOn);
    document.getElementById("radarSplitBtnText").textContent = splitOn
      ? "隱藏 億｜萬｜個 分級線"
      : "數位分級雷達（顯示 億｜萬｜個）";

    const rowsHtml = (cfg.items || [])
      .map((item) => {
        const chars = String(item.digits || "").split("");
        const len = chars.length;
        const tiles = chars
          .map((ch, idx) => {
            const posFromRight = len - 1 - idx;
            const placeLabel = PLACE_NAMES[posFromRight] || "";
            const isTarget = hlOn && cfg.roundTargetPos === posFromRight;
            const isObserve =
              hlOn && (cfg.observePos === posFromRight || cfg.focusPos === posFromRight);

            let tileCls = "bg-slate-50 border-slate-200 text-slate-900";
            let badgeTag = "";
            if (isTarget) {
              tileCls = "digit-round-target";
              badgeTag = `<span class="text-[9px] font-black text-blue-700">目標位</span>`;
            } else if (isObserve) {
              tileCls = "digit-round-observe";
              badgeTag = `<span class="text-[9px] font-black text-rose-700">👀觀察</span>`;
            }

            const dividerAfter =
              splitOn && (posFromRight === 8 || posFromRight === 4)
                ? `<div class="radar-group-divider" title="分級線"></div>`
                : "";

            return `
              <div class="flex flex-col items-center">
                ${badgeTag}
                <div class="w-9 h-11 sm:w-10 sm:h-12 rounded-xl border-2 ${tileCls} flex flex-col items-center justify-center transition">
                  <span class="text-base sm:text-lg font-black leading-none">${escapeHtml(ch)}</span>
                  ${
                    splitOn
                      ? `<span class="text-[9px] font-extrabold text-slate-500 mt-0.5">${placeLabel}</span>`
                      : ""
                  }
                </div>
              </div>
              ${dividerAfter}
            `;
          })
          .join("");

        return `
          <div class="flex flex-wrap items-center justify-center gap-1.5">
            ${
              item.label
                ? `<span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 text-xs font-black mr-1">${escapeHtml(item.label)}</span>`
                : ""
            }
            <div class="flex items-center gap-1">${tiles}</div>
          </div>
        `;
      })
      .join("");

    board.innerHTML = rowsHtml;

    if (hlOn && (cfg.roundNote || cfg.focusNote)) {
      noteEl.textContent = `🎯 ${cfg.roundNote || cfg.focusNote}`;
    } else if (splitOn) {
      noteEl.textContent = "📏 已畫出紅色分級虛線：每 4 個位一級（億級 ｜ 萬級 ｜ 個級），讀寫同比較大小超清晰！";
    } else {
      noteEl.textContent = "💡 點擊上方「🔢 數位分級雷達」，即可為大數加上「億｜萬｜個」紅色虛線分級！";
    }
  }

  // ---------- 輔助互動 H：通分母配對鎖 & 向整數借 1 切餅動畫 (fractionHelper) ----------
  function setupFractionHelperArena(helper) {
    document.getElementById("fractionHelperArena").classList.remove("hidden");
    document.getElementById("lcmLockToggleBtn").classList.toggle("hidden", !helper.lcmLock);
    document.getElementById("borrowPizzaToggleBtn").classList.toggle("hidden", !helper.borrowAnim);
    renderFractionHelperView(helper);
  }

  function toggleLcmLockPanel() {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.fractionHelper || !q.fractionHelper.lcmLock) return;
    playTone("pop");
    currentSession.helperLcmOpen = !currentSession.helperLcmOpen;
    renderFractionHelperView(q.fractionHelper);
  }

  function pickHelperLcm(val) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.fractionHelper || !q.fractionHelper.lcmLock) return;
    const cfg = q.fractionHelper.lcmLock;
    if (val === cfg.correctLcm) {
      playTone("slash");
      currentSession.helperLcmSolved = true;
      renderFractionHelperView(q.fractionHelper);
      showToast(`🔓 通分母配對成功！最小公倍數係 ${val}！`);
    } else {
      playTone("wrong");
      showToast(`🤔 ${val} 未係最啱嘅最小公倍數喎，再試另一個！`);
    }
  }

  function toggleBorrowPizzaPanel() {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.fractionHelper || !q.fractionHelper.borrowAnim) return;
    playTone("pop");
    currentSession.helperBorrowOpen = !currentSession.helperBorrowOpen;
    renderFractionHelperView(q.fractionHelper);
  }

  function buildPizzaSvg(slices, slicedMode) {
    const cx = 30;
    const cy = 30;
    const r = 25;
    let lines = "";
    if (slicedMode && slices > 1 && slices <= 20) {
      for (let i = 0; i < slices; i++) {
        const angle = (i * 2 * Math.PI) / slices - Math.PI / 2;
        const x2 = (cx + r * Math.cos(angle)).toFixed(1);
        const y2 = (cy + r * Math.sin(angle)).toFixed(1);
        lines += `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="3,1.5" />`;
      }
    }
    return `
      <svg width="58" height="58" viewBox="0 0 60 60" class="animate-pop">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${slicedMode ? "#FEF08A" : "#FBBF24"}" stroke="#B45309" stroke-width="3" />
        <circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="none" stroke="#F59E0B" stroke-width="1.5" />
        ${lines}
      </svg>
    `;
  }

  function renderFractionHelperView(helper) {
    const lcmPanel = document.getElementById("lcmLockPanel");
    const borrowPanel = document.getElementById("borrowPizzaPanel");

    if (helper.lcmLock && currentSession.helperLcmOpen) {
      const cfg = helper.lcmLock;
      lcmPanel.classList.remove("hidden");
      document.getElementById("lcmLockPrompt").textContent = cfg.prompt || "點選最小公倍數解開通分提示：";
      const solved = currentSession.helperLcmSolved;
      document.getElementById("lcmLockChoices").innerHTML = (cfg.choices || [])
        .map((c) => {
          const isWin = solved && c === cfg.correctLcm;
          return `
            <button type="button" onclick="pickHelperLcm(${c})" ${solved ? "disabled" : ""}
              class="px-4 py-2 rounded-xl border-2 font-black text-sm sm:text-base btn-3d transition ${
                isWin
                  ? "bg-emerald-500 border-emerald-700 text-white"
                  : solved
                  ? "bg-slate-100 border-slate-200 text-slate-400 opacity-50"
                  : "bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-900"
              }">
              最小公倍數 ${c}
            </button>
          `;
        })
        .join("");

      const expEl = document.getElementById("lcmLockExpansion");
      if (solved) {
        expEl.classList.remove("hidden");
        expEl.innerHTML = `🔓 ${formatMathHTML(cfg.expansionText)}`;
      } else {
        expEl.classList.add("hidden");
      }
    } else {
      lcmPanel.classList.add("hidden");
    }

    if (helper.borrowAnim && currentSession.helperBorrowOpen) {
      const b = helper.borrowAnim;
      borrowPanel.classList.remove("hidden");
      const beforeHtml =
        b.beforeNum > 0
          ? buildFracHtml(b.beforeNum, b.den, b.beforeWhole)
          : `<span class="text-2xl font-black">${b.beforeWhole}</span>`;
      const afterHtml = buildFracHtml(b.afterNum, b.den, b.afterWhole);

      let wholePizzas = "";
      const displayWholes = Math.min(b.afterWhole, 4);
      for (let i = 0; i < displayWholes; i++) {
        wholePizzas += buildPizzaSvg(1, false);
      }
      const slicedPizza = buildPizzaSvg(b.den, true);

      document.getElementById("borrowPizzaVisual").innerHTML = `
        <div class="flex flex-wrap items-center justify-center gap-2.5 text-lg sm:text-xl font-black text-slate-900">
          <div class="px-3 py-1.5 rounded-xl bg-slate-100">${beforeHtml}</div>
          <span class="text-amber-600">➔ 借 1 切開 ${b.den} 份 ➔</span>
          <div class="flex items-center gap-1">${wholePizzas}${slicedPizza}</div>
          <span class="text-amber-600">＝</span>
          <div class="px-3 py-1.5 rounded-xl bg-amber-100 border-2 border-amber-400 text-amber-950">${afterHtml}</div>
        </div>
      `;
      document.getElementById("borrowPizzaSummary").innerHTML = formatMathHTML(b.summary || "");
    } else {
      borrowPanel.classList.add("hidden");
    }
  }

  // ---------- 幾何圖形渲染器 (geometry_svg) & L 形分割／填補視圖 (polygon_slicer) ----------
  function setupGeometrySvgArena(visual, isSlicer) {
    document.getElementById("geometrySvgArena").classList.remove("hidden");
    document.getElementById("polygonSlicerControls").classList.toggle("hidden", !isSlicer);
    renderGeometrySvg(visual);
  }

  function setPolygonSliceMode(mode) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.visual) return;
    playTone("pop");
    currentSession.polygonSliceMode = mode;
    if ((mode === "split" || mode === "fill") && !currentSession.polygonSlicerSolved) {
      currentSession.polygonSlicerSolved = true;
      document.getElementById("cannonLockHint").classList.add("hidden");
      unlockCannons();
      showToast("✂️ 視圖已切換！睇清楚各部分尺寸再發射答案！");
    }
    renderGeometrySvg(q.visual);
  }

  function renderGeometrySvg(v) {
    const wrap = document.getElementById("geometrySvgWrap");
    const noteEl = document.getElementById("geometrySvgNote");
    const mode = currentSession.polygonSliceMode || "original";
    let svgContent = "";
    let noteText = "💡 認準帶「直角符號」的紅色垂直虛線，先至係真正嘅「高」！";

    if (v.shape === "parallelogram") {
      svgContent = `
        <svg viewBox="0 0 320 165" class="w-full max-w-sm h-auto">
          <polygon points="85,28 275,28 235,128 45,128" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
          <line x1="85" y1="28" x2="85" y2="128" stroke="#DC2626" stroke-width="2.8" stroke-dasharray="5,3"/>
          <rect x="85" y="116" width="12" height="12" fill="none" stroke="#DC2626" stroke-width="2"/>
          <text x="93" y="82" font-size="13" font-weight="900" fill="#DC2626">${escapeHtml(v.heightText || "")}</text>
          <text x="145" y="150" text-anchor="middle" font-size="14" font-weight="900" fill="#92400E">${escapeHtml(v.baseText || "")}</text>
          ${v.slantText ? `<text x="266" y="82" font-size="12" font-weight="800" fill="#64748B">${escapeHtml(v.slantText)}</text>` : ""}
          ${v.areaText ? `<text x="180" y="82" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">${escapeHtml(v.areaText)}</text>` : ""}
        </svg>
      `;
    } else if (v.shape === "triangle") {
      svgContent = `
        <svg viewBox="0 0 300 165" class="w-full max-w-sm h-auto">
          <polygon points="50,128 150,24 250,128" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>
          <line x1="150" y1="24" x2="150" y2="128" stroke="#DC2626" stroke-width="2.8" stroke-dasharray="5,3"/>
          <rect x="150" y="116" width="12" height="12" fill="none" stroke="#DC2626" stroke-width="2"/>
          <text x="158" y="80" font-size="13" font-weight="900" fill="#DC2626">${escapeHtml(v.heightText || "")}</text>
          <text x="150" y="150" text-anchor="middle" font-size="14" font-weight="900" fill="#0369A1">${escapeHtml(v.baseText || "")}</text>
          ${v.areaText ? `<text x="108" y="102" text-anchor="middle" font-size="12" font-weight="900" fill="#0F172A">${escapeHtml(v.areaText)}</text>` : ""}
        </svg>
      `;
    } else if (v.shape === "obtuse_triangle") {
      svgContent = `
        <svg viewBox="0 0 340 165" class="w-full max-w-sm h-auto">
          <line x1="170" y1="128" x2="290" y2="128" stroke="#64748B" stroke-width="2" stroke-dasharray="5,4"/>
          <polygon points="55,128 175,128 280,26" fill="#DDD6FE" stroke="#6D28D9" stroke-width="3"/>
          <line x1="280" y1="26" x2="280" y2="128" stroke="#DC2626" stroke-width="2.8" stroke-dasharray="5,3"/>
          <rect x="268" y="116" width="12" height="12" fill="none" stroke="#DC2626" stroke-width="2"/>
          <text x="286" y="82" font-size="13" font-weight="900" fill="#DC2626">${escapeHtml(v.heightText || "")}</text>
          <text x="115" y="150" text-anchor="middle" font-size="14" font-weight="900" fill="#5B21B6">${escapeHtml(v.baseText || "")}</text>
          <text x="152" y="68" text-anchor="middle" font-size="12" font-weight="800" fill="#64748B">${escapeHtml(v.slantText || "")}</text>
        </svg>
      `;
    } else if (v.shape === "trapezoid" || v.shape === "right_trapezoid") {
      const isRight = v.shape === "right_trapezoid";
      const pts = isRight ? "75,30 205,30 265,128 75,128" : "90,30 210,30 265,128 45,128";
      const hx = isRight ? 75 : 105;
      svgContent = `
        <svg viewBox="0 0 320 170" class="w-full max-w-sm h-auto">
          <polygon points="${pts}" fill="#FED7AA" stroke="#EA580C" stroke-width="3"/>
          <line x1="${hx}" y1="30" x2="${hx}" y2="128" stroke="#DC2626" stroke-width="2.8" stroke-dasharray="5,3"/>
          <rect x="${hx}" y="116" width="12" height="12" fill="none" stroke="#DC2626" stroke-width="2"/>
          <text x="150" y="20" text-anchor="middle" font-size="13" font-weight="900" fill="#9A3412">${escapeHtml(v.topText || "")}</text>
          <text x="155" y="152" text-anchor="middle" font-size="13" font-weight="900" fill="#9A3412">${escapeHtml(v.bottomText || "")}</text>
          <text x="${hx + 8}" y="82" font-size="13" font-weight="900" fill="#DC2626">${escapeHtml(v.heightText || "")}</text>
          ${v.slantText ? `<text x="246" y="76" font-size="12" font-weight="800" fill="#64748B">${escapeHtml(v.slantText)}</text>` : ""}
          ${v.areaText ? `<text x="175" y="88" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">${escapeHtml(v.areaText)}</text>` : ""}
        </svg>
      `;
    } else if (v.shape === "l_shape") {
      const topW = (v.outerW || 12) - (v.cutW || 7);
      const botH = (v.outerH || 10) - (v.cutH || 6);
      if (mode === "split") {
        noteText = `✂️ 分割視圖：上方長方形（${topW} × ${v.cutH}）＋ 下方長方形（${v.outerW} × ${botH}）！`;
        svgContent = `
          <svg viewBox="0 0 320 185" class="w-full max-w-sm h-auto">
            <rect x="65" y="25" width="75" height="72" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>
            <text x="102" y="65" text-anchor="middle" font-size="13" font-weight="900" fill="#0369A1">${topW} × ${v.cutH}</text>
            <rect x="65" y="97" width="180" height="48" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
            <text x="155" y="126" text-anchor="middle" font-size="13" font-weight="900" fill="#92400E">${v.outerW} × ${botH}</text>
            <line x1="65" y1="97" x2="245" y2="97" stroke="#DC2626" stroke-width="3" stroke-dasharray="6,3"/>
            <text x="102" y="18" text-anchor="middle" font-size="12" font-weight="900" fill="#0369A1">${v.outerW} - ${v.cutW} = ${topW} cm</text>
            <text x="155" y="166" text-anchor="middle" font-size="13" font-weight="900" fill="#1E293B">底 ${v.outerW} cm</text>
            <text x="38" y="88" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">總高 ${v.outerH}cm</text>
          </svg>
        `;
      } else if (mode === "fill") {
        noteText = `🧩 填補視圖：完整大長方形（${v.outerW} × ${v.outerH}）－ 右上角缺口（${v.cutW} × ${v.cutH}）！`;
        svgContent = `
          <svg viewBox="0 0 320 185" class="w-full max-w-sm h-auto">
            <rect x="65" y="25" width="180" height="120" fill="#DDD6FE" stroke="#6D28D9" stroke-width="3"/>
            <rect x="140" y="25" width="105" height="72" fill="#FFF1F2" stroke="#EF4444" stroke-width="2.5" stroke-dasharray="6,4"/>
            <text x="192" y="65" text-anchor="middle" font-size="13" font-weight="900" fill="#DC2626">缺口 ${v.cutW} × ${v.cutH}</text>
            <text x="102" y="90" text-anchor="middle" font-size="12" font-weight="900" fill="#4C1D95">大框 ${v.outerW}×${v.outerH}</text>
            <text x="155" y="166" text-anchor="middle" font-size="13" font-weight="900" fill="#1E293B">總底 ${v.outerW} cm</text>
            <text x="38" y="88" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">總高 ${v.outerH}cm</text>
          </svg>
        `;
      } else {
        noteText = "💡 提示：切換上方「✂️ 分割視圖」或「🧩 填補視圖」，即刻睇清計算方法！";
        svgContent = `
          <svg viewBox="0 0 320 185" class="w-full max-w-sm h-auto">
            <path d="M65,25 L140,25 L140,97 L245,97 L245,145 L65,145 Z" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
            <line x1="140" y1="25" x2="245" y2="25" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4,4"/>
            <line x1="245" y1="25" x2="245" y2="97" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4,4"/>
            <text x="192" y="20" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">缺口寬 ${v.cutW} cm</text>
            <text x="275" y="65" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">缺口高 ${v.cutH} cm</text>
            <text x="36" y="88" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">總高 ${v.outerH}cm</text>
            <text x="155" y="166" text-anchor="middle" font-size="13" font-weight="900" fill="#1E293B">總底 ${v.outerW} cm</text>
          </svg>
        `;
      }
    } else if (v.shape === "rect_minus_tri") {
      noteText = "💡 大長方形減去中間三角形水池（記得三角形面積要 ÷ 2）！";
      svgContent = `
        <svg viewBox="0 0 320 175" class="w-full max-w-sm h-auto">
          <rect x="55" y="24" width="210" height="120" rx="6" fill="#BBF7D0" stroke="#15803D" stroke-width="3"/>
          <polygon points="115,118 205,118 160,54" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.5"/>
          <line x1="160" y1="54" x2="160" y2="118" stroke="#DC2626" stroke-width="2" stroke-dasharray="4,3"/>
          <text x="160" y="16" text-anchor="middle" font-size="13" font-weight="900" fill="#166534">長 ${v.rectW} m</text>
          <text x="28" y="88" text-anchor="middle" font-size="13" font-weight="900" fill="#166534">闊 ${v.rectH}m</text>
          <text x="160" y="135" text-anchor="middle" font-size="12" font-weight="900" fill="#0369A1">底 ${v.triBase} m</text>
          <text x="166" y="92" font-size="11" font-weight="900" fill="#DC2626">高 ${v.triHeight} m</text>
        </svg>
      `;
    } else if (v.shape === "circle_radii") {
      noteText = "💡 圓心 O 到圓周上任何一點的距離（半徑）都相等！";
      svgContent = `
        <svg viewBox="0 0 280 180" class="w-full max-w-xs h-auto">
          <circle cx="140" cy="90" r="66" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/>
          <line x1="140" y1="90" x2="206" y2="90" stroke="#EF4444" stroke-width="3"/>
          <line x1="140" y1="90" x2="100" y2="38" stroke="#10B981" stroke-width="3"/>
          <circle cx="140" cy="90" r="4.5" fill="#0F172A"/>
          <text x="132" y="106" font-size="13" font-weight="900" fill="#0F172A">O</text>
          <text x="212" y="94" font-size="13" font-weight="900" fill="#DC2626">A</text>
          <text x="90" y="34" font-size="13" font-weight="900" fill="#047857">B</text>
          <text x="173" y="82" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">${escapeHtml(v.radiusA || "OA")}</text>
          <text x="150" y="56" font-size="12" font-weight="900" fill="#047857">${escapeHtml(v.radiusB || "OB")}</text>
        </svg>
      `;
    } else if (v.shape === "circles_row") {
      noteText = "💡 每個圓的闊度等於它的「直徑」，求半徑記得再除以 2！";
      svgContent = `
        <svg viewBox="0 0 320 155" class="w-full max-w-sm h-auto">
          <circle cx="75" cy="70" r="42" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>
          <circle cx="159" cy="70" r="42" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>
          <circle cx="243" cy="70" r="42" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>
          <line x1="33" y1="70" x2="285" y2="70" stroke="#DC2626" stroke-width="2" stroke-dasharray="5,3"/>
          <line x1="33" y1="126" x2="285" y2="126" stroke="#1E293B" stroke-width="2.5"/>
          <line x1="33" y1="119" x2="33" y2="133" stroke="#1E293B" stroke-width="2.5"/>
          <line x1="285" y1="119" x2="285" y2="133" stroke="#1E293B" stroke-width="2.5"/>
          <text x="159" y="146" text-anchor="middle" font-size="13" font-weight="900" fill="#1E293B">${escapeHtml(v.totalText || "")}</text>
        </svg>
      `;
    } else if (v.shape === "circle_in_rect") {
      noteText = "💡 長方形內剪出最大圓，圓的「直徑」受較短的邊（闊度）限制！";
      svgContent = `
        <svg viewBox="0 0 320 175" class="w-full max-w-sm h-auto">
          <rect x="65" y="25" width="190" height="115" fill="#FEF3C7" stroke="#D97706" stroke-width="3"/>
          <circle cx="160" cy="82.5" r="57.5" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/>
          <line x1="160" y1="25" x2="160" y2="140" stroke="#DC2626" stroke-width="2.2" stroke-dasharray="5,3"/>
          <circle cx="160" cy="82.5" r="4" fill="#0F172A"/>
          <text x="160" y="160" text-anchor="middle" font-size="13" font-weight="900" fill="#92400E">${escapeHtml(v.rectWText || "")}</text>
          <text x="34" y="88" text-anchor="middle" font-size="13" font-weight="900" fill="#DC2626">${escapeHtml(v.rectHText || "")}</text>
        </svg>
      `;
    } else if (v.shape === "two_circles_tangent") {
      noteText = "💡 兩圓外切並排時，兩圓圓心距離 ＝ 大圓半徑 ＋ 小圓半徑！";
      svgContent = `
        <svg viewBox="0 0 330 165" class="w-full max-w-sm h-auto">
          <circle cx="105" cy="80" r="58" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
          <circle cx="205" cy="80" r="42" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>
          <line x1="105" y1="80" x2="205" y2="80" stroke="#DC2626" stroke-width="3"/>
          <circle cx="105" cy="80" r="4.5" fill="#0F172A"/>
          <circle cx="205" cy="80" r="4.5" fill="#0F172A"/>
          <text x="105" y="154" text-anchor="middle" font-size="12" font-weight="900" fill="#92400E">${escapeHtml(v.leftText || "")}</text>
          <text x="225" y="154" text-anchor="middle" font-size="12" font-weight="900" fill="#0369A1">${escapeHtml(v.rightText || "")}</text>
          <text x="155" y="70" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">圓心距 ?</text>
        </svg>
      `;
    } else if (v.shape === "roman_clock") {
      noteText = v.caption || "💡 觀察羅馬鐘面時針同分針指向嘅符號！";
      const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
      const cx = 110;
      const cy = 110;
      const ticksSvg = numerals
        .map((num, idx) => {
          const rad = ((idx * 30 - 90) * Math.PI) / 180;
          const tx = cx + Math.cos(rad) * 76;
          const ty = cy + Math.sin(rad) * 76 + 5;
          return `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="#78350F" class="notranslate">${num}</text>`;
        })
        .join("");

      const hr = Number(v.hour) || 12;
      const mn = Number(v.minute) || 0;
      const hrAngle = (((hr % 12) + mn / 60) * 30 - 90) * (Math.PI / 180);
      const mnAngle = (mn * 6 - 90) * (Math.PI / 180);
      const hx = cx + Math.cos(hrAngle) * 44;
      const hy = cy + Math.sin(hrAngle) * 44;
      const mx = cx + Math.cos(mnAngle) * 60;
      const my = cy + Math.sin(mnAngle) * 60;

      svgContent = `
        <svg viewBox="0 0 220 220" class="w-56 sm:w-64 h-auto notranslate">
          <circle cx="${cx}" cy="${cy}" r="98" fill="#FEF3C7" stroke="#B45309" stroke-width="6" />
          <circle cx="${cx}" cy="${cy}" r="90" fill="#FFFDF7" stroke="#F59E0B" stroke-width="2" />
          ${ticksSvg}
          <line x1="${cx}" y1="${cy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#0F172A" stroke-width="3.5" stroke-linecap="round" />
          <line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#DC2626" stroke-width="5.5" stroke-linecap="round" />
          <circle cx="${cx}" cy="${cy}" r="5.5" fill="#B45309" />
        </svg>
      `;
    }

    wrap.innerHTML = svgContent;
    noteEl.textContent = noteText;
  }

  // ---------- 玩法 J：圓形部件識別器 (circle_parts) ----------
  function setupCirclePartsArena(cfg) {
    document.getElementById("circlePartsArena").classList.remove("hidden");
    document.getElementById("circlePartsInstruction").textContent =
      cfg.instruction || "🎯 請點擊圖中正確的圓形線段！";
    document.getElementById("circlePartsBadge").textContent = "👆 直接點擊圓內彩色線段";
    document.getElementById("circlePartsBadge").className =
      "px-3 py-1 rounded-full bg-white border border-sky-300 text-sky-900 text-xs font-black";
    document.getElementById("circlePartsFeedback").textContent =
      "提示：先觀察線段有沒有連接「圓心 O」及「圓周」！";
    renderCirclePartsSVG(cfg);
  }

  function renderCirclePartsSVG(cfg) {
    const wrap = document.getElementById("circlePartsSvgWrap");
    const palette = ["#2563EB", "#D97706", "#9333EA", "#EC4899"];
    const solved = currentSession.circlePartSolved;

    const orderedSegs = [...(cfg.segments || [])].sort((a, b) =>
      a.id === cfg.targetId ? 1 : b.id === cfg.targetId ? -1 : 0
    );

    const segsSvg = orderedSegs
      .map((seg, idx) => {
        const isTarget = seg.id === cfg.targetId;
        const isSelected = currentSession.selectedCirclePartId === seg.id;
        let strokeColor = palette[idx % palette.length];
        let strokeW = 4;
        if (solved && isTarget) {
          strokeColor = "#10B981";
          strokeW = 6;
        } else if (isSelected && !solved) {
          strokeColor = "#EF4444";
          strokeW = 5;
        }

        const midX = (seg.x1 + seg.x2) / 2;
        const midY = (seg.y1 + seg.y2) / 2 - 8;

        return `
          <g class="circle-hit-line" onclick="pickCirclePart('${escapeHtml(seg.id)}')">
            <line x1="${seg.x1}" y1="${seg.y1}" x2="${seg.x2}" y2="${seg.y2}" stroke="${strokeColor}" stroke-width="${strokeW}" stroke-linecap="round" />
            <line x1="${seg.x1}" y1="${seg.y1}" x2="${seg.x2}" y2="${seg.y2}" stroke="transparent" stroke-width="20" />
            <circle cx="${seg.x1}" cy="${seg.y1}" r="3.5" fill="${strokeColor}" />
            <circle cx="${seg.x2}" cy="${seg.y2}" r="3.5" fill="${strokeColor}" />
            <rect x="${midX - 15}" y="${midY - 12}" width="30" height="16" rx="6" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="1.5" />
            <text x="${midX}" y="${midY}" text-anchor="middle" font-size="11" font-weight="900" fill="${strokeColor}">${escapeHtml(seg.label)}</text>
          </g>
        `;
      })
      .join("");

    const centerHtml =
      cfg.showCenter !== false
        ? `<g style="pointer-events:none">
             <circle cx="150" cy="100" r="5" fill="#0F172A" />
             <text x="142" y="116" font-size="13" font-weight="900" fill="#0F172A">O</text>
           </g>`
        : "";

    wrap.innerHTML = `
      <svg viewBox="0 0 300 200" class="w-full max-w-xs sm:max-w-sm h-auto">
        <circle cx="150" cy="100" r="75" fill="#F0F9FF" stroke="#0284C7" stroke-width="3" />
        ${segsSvg}
        ${centerHtml}
      </svg>
    `;
  }

  function pickCirclePart(segId) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.circlePartsConfig || currentSession.circlePartSolved || currentSession.answeredCurrent) return;
    const cfg = q.circlePartsConfig;
    const seg = (cfg.segments || []).find((s) => s.id === segId);
    if (!seg) return;

    currentSession.selectedCirclePartId = segId;
    const fbEl = document.getElementById("circlePartsFeedback");
    const badgeEl = document.getElementById("circlePartsBadge");

    if (segId === cfg.targetId) {
      playTone("slash");
      currentSession.circlePartSolved = true;
      badgeEl.textContent = `✅ 已識別 ${seg.label}！`;
      badgeEl.className = "px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black";
      fbEl.innerHTML = `<span class="text-emerald-700">🎯 啱晒！線段 ${escapeHtml(seg.label)} 就係正確目標，能量炮台已解鎖！</span>`;
      renderCirclePartsSVG(cfg);
      document.getElementById("cannonLockHint").classList.add("hidden");
      unlockCannons();
    } else {
      playTone("wrong");
      const hint = seg.wrongHint || `線段 ${seg.label} 唔符合條件喎，再試下另一條！`;
      fbEl.innerHTML = `<span class="text-rose-600">⚠️ ${escapeHtml(hint)}</span>`;
      renderCirclePartsSVG(cfg);
      showToast(hint);
    }
  }

  // ---------- 玩法 K：互動圓規畫圓台 (compass_draw) ----------
  function setupCompassDrawArena(cfg) {
    document.getElementById("compassDrawArena").classList.remove("hidden");
    currentSession.compassRadius = Number(cfg.initialRadius) || 3;
    currentSession.compassDrawn = false;
    currentSession.compassSolved = false;

    document.getElementById("compassDrawInstruction").textContent =
      cfg.instruction || "🧭 調整圓規兩腳距離（半徑），再點擊旋轉畫圓！";
    document.getElementById("compassPromptSpec").textContent = cfg.promptSpec || "目標：畫圓";
    document.getElementById("compassDrawFeedback").textContent =
      "提示：圓規兩腳之間的距離等於圓的「半徑」！";

    const slider = document.getElementById("compassRadiusSlider");
    if (slider) {
      slider.min = String(cfg.minRadius || 1);
      slider.max = String(cfg.maxRadius || 8);
      slider.value = String(currentSession.compassRadius);
      slider.disabled = false;
    }
    const drawBtn = document.getElementById("compassDrawBtn");
    if (drawBtn) {
      drawBtn.disabled = false;
      drawBtn.classList.remove("opacity-50");
      drawBtn.textContent = "🧭 旋轉畫圓";
    }
    renderCompassDrawSVG(cfg);
  }

  function adjustCompassRadius(delta) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.compassConfig || currentSession.compassSolved || currentSession.answeredCurrent) return;
    const cfg = q.compassConfig;
    const minR = cfg.minRadius || 1;
    const maxR = cfg.maxRadius || 8;
    const nextR = Math.max(minR, Math.min(maxR, currentSession.compassRadius + delta));
    if (nextR !== currentSession.compassRadius) {
      playTone("pop");
      currentSession.compassRadius = nextR;
      currentSession.compassDrawn = false;
      const slider = document.getElementById("compassRadiusSlider");
      if (slider) slider.value = String(nextR);
      renderCompassDrawSVG(cfg);
    }
  }

  function setCompassRadius(val) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.compassConfig || currentSession.compassSolved || currentSession.answeredCurrent) return;
    const cfg = q.compassConfig;
    const minR = cfg.minRadius || 1;
    const maxR = cfg.maxRadius || 8;
    const nextR = Math.max(minR, Math.min(maxR, Number(val) || minR));
    currentSession.compassRadius = nextR;
    currentSession.compassDrawn = false;
    renderCompassDrawSVG(cfg);
  }

  function drawCompassCircle() {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.compassConfig || currentSession.compassSolved || currentSession.answeredCurrent) return;
    const cfg = q.compassConfig;
    currentSession.compassDrawn = true;
    const fbEl = document.getElementById("compassDrawFeedback");

    if (currentSession.compassRadius === cfg.targetRadius) {
      playTone("slash");
      currentSession.compassSolved = true;
      renderCompassDrawSVG(cfg);
      fbEl.innerHTML = `<span class="text-emerald-700">🎉 畫圓成功！圓規張開半徑 ${currentSession.compassRadius} cm，能量炮台已解鎖！</span>`;
      const slider = document.getElementById("compassRadiusSlider");
      if (slider) slider.disabled = true;
      const drawBtn = document.getElementById("compassDrawBtn");
      if (drawBtn) {
        drawBtn.disabled = true;
        drawBtn.classList.add("opacity-50");
        drawBtn.textContent = "✅ 已畫出正確圓形";
      }
      document.getElementById("cannonLockHint").classList.add("hidden");
      unlockCannons();
    } else {
      playTone("wrong");
      renderCompassDrawSVG(cfg);
      const hint = cfg.wrongRadiusHint || "圓規半徑未符合題目要求，再調校一次！";
      fbEl.innerHTML = `<span class="text-rose-600">⚠️ ${escapeHtml(hint)}</span>`;
      showToast(hint);
    }
  }

  function renderCompassDrawSVG(cfg) {
    const wrap = document.getElementById("compassDrawSvgWrap");
    const rCm = currentSession.compassRadius;
    const pxPerCm = 11;
    const rPx = rCm * pxPerCm;
    const cx = 150;
    const cy = 105;
    const legX = cx + rPx;

    const circleColor = currentSession.compassSolved ? "#10B981" : "#EC4899";
    const drawnCircleSvg = currentSession.compassDrawn
      ? `<circle cx="${cx}" cy="${cy}" r="${rPx}" fill="${currentSession.compassSolved ? "rgba(16,185,129,0.12)" : "rgba(236,72,153,0.1)"}" stroke="${circleColor}" stroke-width="3" class="animate-circle-draw" />`
      : `<circle cx="${cx}" cy="${cy}" r="${rPx}" fill="none" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="4,4" />`;

    wrap.innerHTML = `
      <svg viewBox="0 0 300 220" class="w-full max-w-xs sm:max-w-sm h-auto">
        ${drawnCircleSvg}
        <!-- 圓規兩腳 -->
        <line x1="${(cx + legX) / 2}" y1="30" x2="${cx}" y2="${cy}" stroke="#475569" stroke-width="4" stroke-linecap="round" />
        <line x1="${(cx + legX) / 2}" y1="30" x2="${legX}" y2="${cy}" stroke="#EC4899" stroke-width="4" stroke-linecap="round" />
        <circle cx="${(cx + legX) / 2}" cy="28" r="7" fill="#F59E0B" stroke="#92400E" stroke-width="2" />
        <!-- 半徑測量線 -->
        <line x1="${cx}" y1="${cy}" x2="${legX}" y2="${cy}" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="4,2" />
        <circle cx="${cx}" cy="${cy}" r="4" fill="#0F172A" />
        <circle cx="${legX}" cy="${cy}" r="4" fill="#EC4899" />
        <text x="${(cx + legX) / 2}" y="${cy - 8}" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">半徑 r = ${rCm} cm</text>
        <!-- 底部直尺刻度 -->
        <rect x="60" y="192" width="180" height="20" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5" />
        <text x="150" y="206" text-anchor="middle" font-size="11" font-weight="900" fill="#92400E">目前圓規兩腳張開：${rCm} cm（對應直徑 ${rCm * 2} cm）</text>
      </svg>
    `;
  }

  // ---------- 玩法 L：古今石板解碼台 (numeral_decode) ----------
  function setupNumeralDecodeArena(cfg) {
    const arena = document.getElementById("numeralDecodeArena");
    if (!arena) return;
    arena.classList.remove("hidden");
    currentSession.flippedDecodeIndices = [];
    currentSession.decodeSolved = false;
    document.getElementById("numeralDecodeInstruction").textContent =
      cfg.instruction || "🏛️ 點擊翻開全部古石板，拆解羅馬數字再解鎖炮台！";
    renderNumeralDecodeArena(cfg);
  }

  function renderNumeralDecodeArena(cfg) {
    const blocks = Array.isArray(cfg.blocks) ? cfg.blocks : [];
    const flipped = currentSession.flippedDecodeIndices;
    const blocksEl = document.getElementById("numeralDecodeBlocks");
    const badgeEl = document.getElementById("numeralDecodeBadge");
    const sumEl = document.getElementById("numeralDecodeSum");

    badgeEl.textContent = `已翻開：${flipped.length} ／ ${blocks.length} 塊`;

    blocksEl.innerHTML = blocks
      .map((b, idx) => {
        const isOpen = flipped.includes(idx);
        return `
          <button type="button" translate="no" data-decode-idx="${idx}" onclick="flipNumeralBlock(${idx})" ${isOpen ? "disabled" : ""}
            class="numeral-slab notranslate rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-1 transition btn-3d ${
              isOpen
                ? "bg-emerald-50 border-emerald-400 text-emerald-950 animate-pop"
                : "bg-white hover:bg-amber-100 border-amber-300 text-amber-950"
            }">
            <span class="text-2xl font-black tracking-wide">${escapeHtml(b.symbol)}</span>
            ${
              isOpen
                ? `<span class="text-sm font-black text-emerald-700">＝ ${b.value}</span>
                   <span class="text-[11px] font-bold text-slate-600">${escapeHtml(b.hint || "")}</span>`
                : `<span class="text-xs font-bold text-amber-600">👆 點擊翻開</span>`
            }
          </button>
        `;
      })
      .join("");

    if (flipped.length === 0) {
      sumEl.textContent = "👆 逐塊點擊翻開石板，睇清每段數值！";
    } else {
      const openedVals = blocks.filter((_, idx) => flipped.includes(idx)).map((b) => b.value);
      const total = openedVals.reduce((s, n) => s + Number(n || 0), 0);
      sumEl.textContent =
        flipped.length >= blocks.length
          ? `✅ 全數翻開：${openedVals.join(" + ")} ＝ ${total}！能量炮台已解鎖！`
          : `🔍 已翻開部分總和：${openedVals.join(" + ")} ＝ ${total}`;
    }
  }

  function flipNumeralBlock(idx) {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q || !q.decodeConfig || currentSession.answeredCurrent) return;
    if (currentSession.flippedDecodeIndices.includes(idx)) return;

    playTone("pop");
    currentSession.flippedDecodeIndices.push(idx);
    const blocks = q.decodeConfig.blocks || [];
    renderNumeralDecodeArena(q.decodeConfig);

    if (currentSession.flippedDecodeIndices.length >= blocks.length && !currentSession.decodeSolved) {
      currentSession.decodeSolved = true;
      playTone("magic");
      document.getElementById("cannonLockHint").classList.add("hidden");
      unlockCannons();
      showToast("🏛️ 石板密碼解鎖！快發射正確答案！");
    }
  }

  // ---------- 能量炮選項渲染與解鎖 ----------
  function renderCannonOptions(q, locked) {
    const shuffledOptions = [...q.options].sort(() => Math.random() - 0.5);
    const optGrid = document.getElementById("optionsGrid");
    optGrid.innerHTML = "";

    const letters = ["A", "B", "C", "D"];
    shuffledOptions.forEach((optText, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("translate", "no");
      btn.dataset.value = optText;
      btn.disabled = locked;
      btn.className = `option-btn notranslate w-full p-4 rounded-2xl border-2 text-left flex items-center gap-3.5 transition btn-3d ${
        locked
          ? "bg-slate-100 border-slate-200 opacity-50 cursor-not-allowed"
          : "bg-slate-50 hover:bg-indigo-50 border-slate-200 hover:border-indigo-400"
      }`;
      btn.innerHTML = `
        <span class="w-9 h-9 rounded-xl bg-white border border-slate-300 text-slate-700 font-black flex items-center justify-center shrink-0 text-sm">
          ${letters[i]}
        </span>
        <span class="text-lg sm:text-xl font-black text-slate-900">
          ${formatMathHTML(optText)}
        </span>
      `;
      btn.onclick = () => handleOptionSelect(btn, optText);
      optGrid.appendChild(btn);
    });
  }

  function unlockCannons() {
    document.querySelectorAll(".option-btn").forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove("bg-slate-100", "border-slate-200", "opacity-50", "cursor-not-allowed");
      btn.classList.add("bg-slate-50", "hover:bg-indigo-50", "border-slate-200", "hover:border-indigo-400", "animate-pop");
    });
  }

  // =========================================================================
  // 10. 作答攻擊判定與勇者道具技能
  // =========================================================================
  function normalizeAnswer(val) {
    return String(val ?? "").replace(/\s+/g, " ").trim();
  }

  function updateMonsterHpUI(monsterType) {
    const maxHp = Math.max(1, Number(currentSession.monsterMaxHp) || 100);
    const hp = Math.max(0, Math.min(maxHp, Number(currentSession.monsterHp) || 0));
    const pct = Math.round((hp / maxHp) * 100);

    const hpBar = document.getElementById("monsterHpBar");
    const hpText = document.getElementById("monsterHpText");
    if (hpBar) {
      hpBar.style.width = `${pct}%`;
    }
    if (hpText) {
      hpText.textContent = hp <= 0 ? `0/${maxHp} (0% 擊倒!)` : `${hp}/${maxHp} (${pct}%)`;
    }
    if (hp <= 0) {
      const spriteEl = document.getElementById("monsterSprite");
      if (spriteEl) {
        spriteEl.innerHTML = getMonsterVisualHTML(monsterType || "slime", true);
      }
    }
  }

  // =========================================================================
  // 10A. 戰鬥與道具沉浸視覺特效 (BattleVFX)
  // =========================================================================
  const BattleVFX = {
    triggerClass(el, className, durationMs) {
      if (!el) return;
      el.classList.remove(className);
      void el.offsetWidth;
      el.classList.add(className);
      if (durationMs > 0) {
        setTimeout(() => el.classList.remove(className), durationMs);
      }
    },

    spawnSparks(layer, xPct, yPct, colors, count) {
      if (!layer) return;
      for (let i = 0; i < count; i++) {
        const spark = document.createElement("span");
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 24 + Math.random() * 44;
        const tx = Math.round(Math.cos(angle) * dist);
        const ty = Math.round(Math.sin(angle) * dist);
        spark.className = "fx-spark";
        spark.style.left = `${xPct}%`;
        spark.style.top = `${yPct}%`;
        spark.style.background = colors[i % colors.length];
        spark.style.boxShadow = `0 0 8px ${colors[i % colors.length]}`;
        spark.style.setProperty("--tx", `${tx}px`);
        spark.style.setProperty("--ty", `${ty}px`);
        layer.appendChild(spark);
        setTimeout(() => spark.remove(), 600);
      }
    },

    playHeroAttack(isFever, isKO, comboCount) {
      const heroIcon = document.getElementById("battleHeroIcon");
      const monsterBox = document.getElementById("monsterBox");
      const monsterSprite = document.getElementById("monsterSprite");
      const fxLayer = document.getElementById("battleFxLayer");

      this.triggerClass(heroIcon, "hero-lunge", 380);

      if (fxLayer) {
        const beam = document.createElement("div");
        beam.className = isFever ? "fx-projectile-fever" : "fx-projectile";
        fxLayer.appendChild(beam);
        setTimeout(() => beam.remove(), 420);

        if (isFever) {
          const banner = document.createElement("div");
          banner.className = "fx-combo-banner";
          banner.textContent = `🔥 x${comboCount} COMBO FEVER!`;
          fxLayer.appendChild(banner);
          setTimeout(() => banner.remove(), 880);
        }
      }

      setTimeout(() => {
        this.triggerClass(monsterBox, "monster-hit-flash", 440);
        const sparkColors = isFever
          ? ["#FACC15", "#F97316", "#EF4444", "#FFFFFF"]
          : ["#38BDF8", "#818CF8", "#FDE047", "#FFFFFF"];
        this.spawnSparks(fxLayer, 82, 50, sparkColors, isFever ? 12 : 8);

        if (isKO && monsterSprite) {
          monsterSprite.classList.add("monster-ko");
          this.spawnSparks(fxLayer, 82, 50, ["#FACC15", "#34D399", "#F472B6", "#38BDF8"], 14);
        }
      }, 150);
    },

    playMonsterCounter(blockedByShield) {
      const monsterSprite = document.getElementById("monsterSprite");
      const heroBox = document.getElementById("heroBox");
      const arena = document.getElementById("battleArena");
      const fxLayer = document.getElementById("battleFxLayer");
      const heroDmgOverlay = document.getElementById("heroDamageOverlay");

      this.triggerClass(monsterSprite, "monster-lunge", 400);

      if (fxLayer) {
        const bolt = document.createElement("div");
        bolt.className = "fx-projectile-enemy";
        fxLayer.appendChild(bolt);
        setTimeout(() => bolt.remove(), 420);
      }

      setTimeout(() => {
        if (blockedByShield) {
          if (fxLayer) {
            const wave = document.createElement("div");
            wave.className = "fx-shield-block";
            wave.style.left = "18%";
            wave.style.top = "50%";
            fxLayer.appendChild(wave);
            setTimeout(() => wave.remove(), 680);
            this.spawnSparks(fxLayer, 18, 50, ["#38BDF8", "#7DD3FC", "#FFFFFF"], 10);
          }
          if (heroDmgOverlay) {
            heroDmgOverlay.innerHTML = `<div class="damage-floater text-lg sm:text-xl font-black text-sky-300 drop-shadow-md">🛡️ BLOCKED!</div>`;
            setTimeout(() => {
              if (heroDmgOverlay) heroDmgOverlay.innerHTML = "";
            }, 950);
          }
        } else {
          this.triggerClass(heroBox, "hero-hit-flash", 440);
          this.triggerClass(arena, "animate-shake", 400);
          this.spawnSparks(fxLayer, 18, 50, ["#EF4444", "#F43F5E", "#C084FC"], 8);
          if (heroDmgOverlay) {
            heroDmgOverlay.innerHTML = `<div class="damage-floater text-xl sm:text-2xl font-black text-rose-300 drop-shadow-md">-20 HP</div>`;
            setTimeout(() => {
              if (heroDmgOverlay) heroDmgOverlay.innerHTML = "";
            }, 950);
          }
        }
      }, 170);
    },

    playBossEnrageAwaken() {
      const fxLayer = document.getElementById("battleFxLayer");
      const arena = document.getElementById("battleArena");
      this.triggerClass(arena, "animate-shake", 420);
      if (fxLayer) {
        const wave = document.createElement("div");
        wave.className = "fx-boss-enrage-wave";
        fxLayer.appendChild(wave);
        setTimeout(() => wave.remove(), 750);

        const banner = document.createElement("div");
        banner.className = "fx-combo-banner";
        banner.textContent = "⚡ 小 BOSS 狂暴覺醒！";
        fxLayer.appendChild(banner);
        setTimeout(() => banner.remove(), 900);
      }
    },

    playFiftyFiftyScan(eliminatedBtns) {
      const scanner = document.getElementById("scannerOverlay");
      if (scanner) {
        scanner.classList.remove("hidden");
        this.triggerClass(scanner, "scanner-sweep", 540);
        setTimeout(() => scanner.classList.add("hidden"), 550);
      }
      (eliminatedBtns || []).forEach((btn) => {
        btn.classList.add("option-eliminated");
        if (!btn.querySelector(".fx-lock-tag")) {
          const tag = document.createElement("span");
          tag.className = "fx-lock-tag ml-auto text-xs font-black text-purple-600 shrink-0";
          tag.textContent = "🎯 已鎖定";
          btn.appendChild(tag);
        }
      });
    },

    playShieldActivate() {
      const fxLayer = document.getElementById("battleFxLayer");
      if (!fxLayer) return;
      const wave = document.createElement("div");
      wave.className = "fx-shield-block";
      wave.style.left = "18%";
      wave.style.top = "50%";
      fxLayer.appendChild(wave);
      setTimeout(() => wave.remove(), 680);
      this.spawnSparks(fxLayer, 18, 50, ["#38BDF8", "#22D3EE", "#FFFFFF"], 8);
    },

    playFairyHint(hintLi) {
      playTone("magic");
      if (hintLi) {
        hintLi.classList.add("hint-glow-pop");
      }
      const hintsBox = document.getElementById("hintsBox");
      if (hintsBox) {
        const fairy = document.createElement("span");
        fairy.className = "fx-fairy-fly";
        fairy.textContent = "🧚✨";
        hintsBox.appendChild(fairy);
        setTimeout(() => fairy.remove(), 800);
      }
    }
  };

  function applyMonsterDamage(damageAmount, monsterType) {
    const beforeHp = Number(currentSession.monsterHp) || 0;
    const dmg = Math.max(0, Number(damageAmount) || 0);
    currentSession.monsterHp = Math.max(0, beforeHp - dmg);
    console.log(`[P5MQ] 怪獸扣血：${beforeHp} -> ${currentSession.monsterHp} (傷害 -${dmg})`);
    updateMonsterHpUI(monsterType);

    const monsterBox = document.getElementById("monsterBox");
    if (monsterBox) {
      monsterBox.classList.remove("animate-shake");
      void monsterBox.offsetWidth;
      monsterBox.classList.add("animate-shake");
      setTimeout(() => monsterBox.classList.remove("animate-shake"), 400);
    }
  }

  function handleOptionSelect(btnEl, selectedValue) {
    if (currentSession.answeredCurrent) return;
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q) return;

    const feedbackBox = document.getElementById("feedbackBox");
    const fbIcon = document.getElementById("feedbackIcon");
    const fbTitle = document.getElementById("feedbackTitle");
    const fbBody = document.getElementById("feedbackBody");

    const normSelected = normalizeAnswer(selectedValue);
    const normAnswer = normalizeAnswer(q.answer);
    const isCorrect = normSelected === normAnswer;
    console.log(`[P5MQ] 答案比對 [${q.id}]: 學生="${normSelected}" vs 正解="${normAnswer}" => ${isCorrect ? "正確" : "錯誤"}`);

    if (isCorrect) {
      currentSession.answeredCurrent = true;
      if (speedTimerInterval) clearInterval(speedTimerInterval);

      btnEl.classList.remove("bg-slate-50", "border-slate-200", "hover:bg-indigo-50");
      btnEl.classList.add("bg-emerald-100", "border-emerald-500", "text-emerald-950");
      document.querySelectorAll(".option-btn").forEach((b) => (b.disabled = true));

      const elapsed = (Date.now() - currentSession.questionStartTime) / 1000;
      const speedBonus = elapsed <= 12.5 ? 50 : elapsed <= 25 ? 25 : 0;
      let earnedCoins = 50 + speedBonus;

      if (!currentSession.hasFailedCurrent) {
        currentSession.firstTryCorrect++;
        currentSession.combo++;
        if (currentSession.combo > currentSession.maxCombo) {
          currentSession.maxCombo = currentSession.combo;
        }
        if (currentSession.combo >= 2) {
          earnedCoins += currentSession.combo * 15;
        }
        if (currentSession.mode === "clinic") {
          userSave.mistakes = userSave.mistakes.filter((id) => id !== q.id);
        }
      }

      earnedCoins = Math.round(earnedCoins * (currentSession.coinMultiplier || 1));

      const isFever = currentSession.combo >= 2;
      playTone(isFever ? "crit" : "laser");

      currentSession.sessionCoins += earnedCoins;
      grantCoins(earnedCoins);
      let qExp = 15 + (!currentSession.hasFailedCurrent ? 5 : 0) + (currentSession.bonusExpPerQ || 0);
      if (currentSession.mode === "clinic" && !currentSession.hasFailedCurrent) {
        qExp += 10;
      }
      currentSession.sessionExp = (Number(currentSession.sessionExp) || 0) + qExp;
      grantExp(qExp, "答對題目");
      saveProgress();
      document.getElementById("headerCoins").textContent = userSave.coins;

      const isAssessment = currentSession.mode === "assessment";
      const bossType = isAssessment && currentSession.examConfig && currentSession.examConfig.boss
        ? currentSession.examConfig.boss.type
        : (q.monster && q.monster.type) || "slime";
      const damage = isAssessment
        ? Math.ceil((currentSession.monsterMaxHp || 1500) / Math.max(1, currentSession.questions.length))
        : currentSession.monsterMaxHp || 100;

      applyMonsterDamage(damage, bossType);
      BattleVFX.playHeroAttack(isFever, currentSession.monsterHp <= 0, currentSession.combo);

      if (isAssessment) {
        currentSession.examRecords.push({
          id: q.id,
          unitCode: q.unitCode || "",
          unitLabel: q.unitLabel || "",
          question: q.question,
          answer: q.answer,
          usedHint: currentSession.hintsRevealed > 0,
          failedBefore: currentSession.hasFailedCurrent,
          hitCommonMistake: currentSession.hitCommonMistakeCurrent,
          mistakeFeedback: q.mistakeFeedback || ""
        });
      }

      const dmgOverlay = document.getElementById("damageOverlay");
      dmgOverlay.innerHTML = `<div class="damage-floater text-2xl sm:text-3xl font-black text-amber-300 drop-shadow-md">-${damage} HP! (+${earnedCoins}🪙)</div>`;

      feedbackBox.className = "mt-5 rounded-2xl p-4 sm:p-5 border-2 bg-emerald-50 border-emerald-300 text-emerald-950 animate-pop";
      fbIcon.textContent = "💥";
      fbTitle.textContent = isAssessment
        ? `命中要害！小 BOSS 受到 -${damage} HP 傷害！（+${earnedCoins} 金幣）`
        : `漂亮一擊！討伐成功！（獲得 +${earnedCoins} 金幣）`;
      fbBody.innerHTML = q.hintSteps && q.hintSteps.length > 0
        ? formatMathHTML(q.hintSteps[q.hintSteps.length - 1])
        : "完美命中弱點！繼續向前推進！";

      const nextBtn = document.getElementById("nextBtn");
      const isLast = currentSession.currentIndex === currentSession.questions.length - 1;
      document.getElementById("nextBtnText").textContent = isLast
        ? (isAssessment ? "查看雷達圖診斷報告" : "領取討伐戰利品")
        : (isAssessment ? "繼續攻擊小 BOSS" : "追擊下一隻怪獸");
      nextBtn.classList.remove("hidden");

      updateBattleHud();
    } else {
      currentSession.hasFailedCurrent = true;
      currentSession.combo = 0;
      if (q.commonMistake && normSelected === normalizeAnswer(q.commonMistake)) {
        currentSession.hitCommonMistakeCurrent = true;
      }

      if (!userSave.mistakes.includes(q.id)) {
        userSave.mistakes.push(q.id);
        saveProgress();
      }

      btnEl.disabled = true;
      btnEl.classList.remove("bg-slate-50", "border-slate-200", "hover:bg-indigo-50");
      btnEl.classList.add("bg-rose-100", "border-rose-400", "opacity-70", "animate-shake");

      if (currentSession.shieldActive) {
        playTone("block");
        currentSession.shieldActive = false;
        BattleVFX.playMonsterCounter(true);
        showToast("🛡️ 魔法護盾成功抵擋咗怪獸嘅反擊！無扣血！");
      } else {
        playTone("wrong");
        currentSession.heroHp = Math.max(20, currentSession.heroHp - 20);
        BattleVFX.playMonsterCounter(false);
      }

      updateBattleHud();

      if (q.commonMistake && normSelected === normalizeAnswer(q.commonMistake) && q.mistakeFeedback) {
        feedbackBox.className = "mt-5 rounded-2xl p-4 sm:p-5 border-2 bg-amber-50 border-amber-400 text-amber-950 animate-pop";
        fbIcon.textContent = "⚠️";
        fbTitle.textContent = "差少少就中怪獸陷阱啦！老師一對一防伏提醒：";
        fbBody.innerHTML = formatMathHTML(q.mistakeFeedback);
      } else {
        feedbackBox.className = "mt-5 rounded-2xl p-4 sm:p-5 border-2 bg-rose-50 border-rose-300 text-rose-950 animate-pop";
        fbIcon.textContent = "💥";
        fbTitle.textContent = "炮彈射偏咗！再瞄準一次！";
        fbBody.textContent = "可以用「💡 精靈提示」或者「🔍 透視鏡」幫手鎖定目標！";
      }
    }
  }

  function revealNextHint() {
    const q = currentSession.questions[currentSession.currentIndex];
    if (!q.hintSteps || currentSession.hintsRevealed >= q.hintSteps.length) return;

    const stepText = q.hintSteps[currentSession.hintsRevealed];
    currentSession.hintsRevealed++;

    document.getElementById("hintsBox").classList.remove("hidden");
    const li = document.createElement("li");
    li.className = "p-2.5 rounded-xl bg-white border border-sky-100 shadow-2xs";
    li.innerHTML = formatMathHTML(stepText);
    document.getElementById("hintsList").appendChild(li);
    BattleVFX.playFairyHint(li);

    const total = q.hintSteps.length;
    const hintBtn = document.getElementById("hintBtn");
    document.getElementById("hintBtnText").textContent = `精靈提示 (${currentSession.hintsRevealed}/${total})`;
    if (currentSession.hintsRevealed >= total) {
      hintBtn.disabled = true;
      hintBtn.classList.add("opacity-50");
    }
  }

  function useFiftyFifty() {
    if (currentSession.fiftyFiftyLeft <= 0 || currentSession.answeredCurrent) return;
    const q = currentSession.questions[currentSession.currentIndex];
    const wrongBtns = Array.from(document.querySelectorAll(".option-btn")).filter(
      (btn) => !btn.disabled && btn.dataset.value !== q.answer
    );
    if (wrongBtns.length === 0) {
      showToast("炮台尚未解鎖或已無多餘干擾項！");
      return;
    }

    playTone("slash");
    currentSession.fiftyFiftyLeft--;
    const toRemove = wrongBtns.sort(() => Math.random() - 0.5).slice(0, 2);
    toRemove.forEach((btn) => {
      btn.disabled = true;
      btn.classList.add("opacity-30", "line-through");
    });
    BattleVFX.playFiftyFiftyScan(toRemove);

    updateBattleHud();
    showToast("🔍 透視鏡發動！已幫你消除兩個干擾選項！");
  }

  function useShieldItem() {
    if (currentSession.shieldsLeft <= 0 || currentSession.shieldActive || currentSession.answeredCurrent) return;
    playTone("shield");
    currentSession.shieldsLeft--;
    currentSession.shieldActive = true;
    BattleVFX.playShieldActivate();
    updateBattleHud();
    showToast("🛡️ 魔法護盾已啟動！下次答錯唔會扣血！");
  }

  function nextQuestion() {
    if (currentSession.currentIndex < currentSession.questions.length - 1) {
      currentSession.currentIndex++;
      renderCurrentQuestion();
    } else if (currentSession.mode === "assessment") {
      finishAssessmentSession();
    } else {
      finishQuizSession();
    }
  }

  // =========================================================================
  // 11. 關卡結算、小 BOSS 雷達圖診斷報告 & 返回大廳
  // =========================================================================
  function finishAssessmentSession() {
    if (speedTimerInterval) clearInterval(speedTimerInterval);
    playTone("win");

    document.getElementById("quizView").classList.add("hidden");
    document.getElementById("assessmentResultView").classList.remove("hidden");

    const exam = currentSession.examConfig || { title: "單元評估", units: [] };
    const records = currentSession.examRecords || [];
    const total = Math.max(1, records.length);

    function scoreRecord(rec) {
      if (!rec.failedBefore && !rec.usedHint) return 1.0;
      if (!rec.failedBefore && rec.usedHint) return 0.7;
      if (rec.failedBefore && !rec.usedHint) return 0.35;
      return 0.2;
    }

    const totalAdj = records.reduce((s, r) => s + scoreRecord(r), 0);
    const overallScore = Math.round((totalAdj / total) * 100);
    const rawFirstTry = records.filter((r) => !r.failedBefore).length;
    const rawPct = Math.round((rawFirstTry / total) * 100);
    const independentCount = records.filter((r) => !r.failedBefore && !r.usedHint).length;
    const hintUsedCount = records.filter((r) => r.usedHint).length;
    const noHintCount = records.filter((r) => !r.usedHint).length;
    const trapAvoidCount = records.filter((r) => !r.hitCommonMistake).length;

    const unitStats = (exam.units || []).map((u) => {
      const uRecs = records.filter((r) => r.unitCode === u.code);
      const avg = uRecs.length > 0 ? uRecs.reduce((s, r) => s + scoreRecord(r), 0) / uRecs.length : 0;
      const pct = Math.round(avg * 100);
      const uHints = uRecs.filter((r) => r.usedHint).length;
      const uFails = uRecs.filter((r) => r.failedBefore).length;
      return { ...u, pct, count: uRecs.length, hints: uHints, fails: uFails };
    });

    const independencePct = Math.round((noHintCount / total) * 100);
    const alertnessPct = Math.round((trapAvoidCount / total) * 100);

    const radarAxes = [
      ...unitStats.map((u) => ({ label: u.name, value: u.pct })),
      { label: "獨立解題力", value: independencePct },
      { label: "防伏警覺力", value: alertnessPct }
    ];

    document.getElementById("examReportTitle").textContent = `${exam.semesterLabel || ""} · 能力診斷雷達圖報告`;
    document.getElementById("examGradeBadge").textContent =
      overallScore >= 85 ? "🏆 S 級數學大師" : overallScore >= 65 ? "⭐ A 級穩健勇者" : "💪 潛力見習勇者（建議重點重溫）";
    document.getElementById("examAdjustedScore").textContent = `${overallScore} / 100`;
    document.getElementById("examIndependentCount").textContent = `${independentCount} / ${records.length}`;
    document.getElementById("examHintUsedCount").textContent = `${hintUsedCount} 題`;
    document.getElementById("examCoinsEarned").textContent = `+${currentSession.sessionCoins} 🪙`;

    document.getElementById("radarChartWrap").innerHTML = renderRadarChartSVG(radarAxes);

    // 強弱項排序與學習建議
    const sortedUnits = [...unitStats].sort((a, b) => b.pct - a.pct);
    const strongest = sortedUnits[0];
    const weakest = sortedUnits[sortedUnits.length - 1];

    const strengthsBox = document.getElementById("strengthsBox");
    const strongUnits = unitStats.filter((u) => u.pct >= 80);
    strengthsBox.innerHTML = `
      <div class="font-black text-emerald-900 text-sm sm:text-base">🌟 學習強項</div>
      ${
        strongUnits.length > 0
          ? `<p class="text-xs sm:text-sm font-bold text-emerald-950 leading-relaxed">
               你在 ${strongUnits.map((u) => `<strong>《${escapeHtml(u.name)}》(${u.pct}%)</strong>`).join("、")} 表現非常出色！
               ${alertnessPct >= 85 ? "同時你對題目陷阱警覺性極高！" : ""}
             </p>`
          : `<p class="text-xs sm:text-sm font-bold text-emerald-950 leading-relaxed">
               相對最好單元為 <strong>《${escapeHtml(strongest ? strongest.name : "")}》(${strongest ? strongest.pct : 0}%)</strong>，繼續保持每題先睇清題目關鍵字！
             </p>`
      }
    `;

    const weaknessesBox = document.getElementById("weaknessesBox");
    const weakUnits = unitStats.filter((u) => u.pct < 80);
    const targetWeak = weakUnits.length > 0 ? weakest : null;
    weaknessesBox.innerHTML = `
      <div class="font-black text-rose-900 text-sm sm:text-base">🔧 待加強之處與學習建議</div>
      ${
        targetWeak
          ? `<p class="text-xs sm:text-sm font-bold text-rose-950 leading-relaxed">
               最需優先鞏固：<strong>《${escapeHtml(targetWeak.name)}》(${targetWeak.pct}%)</strong>（曾錯 ${targetWeak.fails} 題、提示 ${targetWeak.hints} 題）。<br/>
               👉 ${escapeHtml(targetWeak.advice)}
             </p>
             <div class="pt-1 flex flex-wrap gap-2">
               <button type="button" onclick="openCheatSheetForTopic('${escapeHtml(targetWeak.topicId)}', true)"
                 class="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 font-black text-xs transition">
                 📖 重溫《${escapeHtml(targetWeak.name)}》秘笈
               </button>
             </div>`
          : `<p class="text-xs sm:text-sm font-bold text-rose-950 leading-relaxed">
               太棒了！全部 3 個單元均達 80% 以上高水準！建議偶爾到「🩺 錯題急症室」或再挑戰一次零提示衝擊 100 分！
             </p>`
      }
    `;

    document.getElementById("hintAdjustmentBox").innerHTML = `
      <div class="font-black text-sky-900 text-sm sm:text-base">💡 精靈提示調節分析</div>
      <p class="text-xs sm:text-sm font-bold text-sky-950 leading-relaxed">
        首次答對率為 <strong>${rawPct}%</strong>；本次共於 <strong>${hintUsedCount}</strong> 題開啟「精靈提示」（獨立解題力 ${independencePct}%），經調節後綜合能力分為 <strong>${overallScore} / 100</strong>。
      </p>
    `;

    // 15 題逐題檢討清單
    document.getElementById("examReviewList").innerHTML = records
      .map((r, i) => {
        const badge = !r.failedBefore && !r.usedHint
          ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">✅ 獨立秒殺</span>`
          : !r.failedBefore && r.usedHint
          ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-black">💡 提示輔助</span>`
          : `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-black">⚠️ 曾答錯</span>`;
        return `
          <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-slate-700">第 ${i + 1} 題 · ${escapeHtml(r.unitLabel)}</span>
              ${badge}
            </div>
            <div class="text-xs font-bold text-slate-600">正解：${formatMathHTML(r.answer)}</div>
          </div>
        `;
      })
      .join("");

    // 儲存最高分紀錄（向下相容）
    if (!userSave.assessments || typeof userSave.assessments !== "object") {
      userSave.assessments = {};
    }
    const prevBest = (userSave.assessments[exam.examId] && userSave.assessments[exam.examId].bestScore) || 0;
    if (overallScore >= prevBest) {
      userSave.assessments[exam.examId] = {
        bestScore: overallScore,
        lastUpdated: new Date().toISOString()
      };
      saveProgress();
    }

    const bossExp = 120 + (overallScore >= 85 ? 80 : 0);
    grantExp(bossExp, "章節小 BOSS 總評估");
    if (prevBest < 60 && overallScore >= 60 && window.P5QuestionVariants) {
      showToast("🎲 已解鎖本冊「無限變題特訓」：下次重戰小 BOSS 將自動出全新題目！");
    }
  }

  function renderRadarChartSVG(axes) {
    const cx = 175;
    const cy = 155;
    const maxR = 92;
    const n = axes.length;

    const getPoint = (idx, ratio) => {
      const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
      return {
        x: cx + maxR * ratio * Math.cos(angle),
        y: cy + maxR * ratio * Math.sin(angle),
        angle
      };
    };

    const rings = [0.2, 0.4, 0.6, 0.8, 1.0]
      .map((r) => {
        const pts = axes.map((_, i) => {
          const p = getPoint(i, r);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(" ");
        return `<polygon points="${pts}" fill="none" stroke="#CBD5E1" stroke-width="${r === 1 ? 2 : 1}" />`;
      })
      .join("");

    const spokes = axes
      .map((_, i) => {
        const p = getPoint(i, 1);
        return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#CBD5E1" stroke-width="1.2" />`;
      })
      .join("");

    const dataPts = axes
      .map((ax, i) => {
        const p = getPoint(i, Math.max(0.08, Math.min(1, ax.value / 100)));
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(" ");

    const dotsAndLabels = axes
      .map((ax, i) => {
        const p = getPoint(i, Math.max(0.08, Math.min(1, ax.value / 100)));
        const lp = getPoint(i, 1.26);
        const anchor = Math.abs(lp.x - cx) < 12 ? "middle" : lp.x > cx ? "start" : "end";
        return `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#4F46E5" stroke="#FFF" stroke-width="2" />
          <text x="${lp.x.toFixed(1)}" y="${(lp.y - 4).toFixed(1)}" text-anchor="${anchor}" font-size="11.5" font-weight="900" fill="#1E293B">${escapeHtml(ax.label)}</text>
          <text x="${lp.x.toFixed(1)}" y="${(lp.y + 11).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="900" fill="#4F46E5">${ax.value}%</text>
        `;
      })
      .join("");

    return `
      <svg viewBox="0 0 350 310" class="w-full max-w-sm h-auto">
        ${rings}
        ${spokes}
        <polygon points="${dataPts}" class="radar-data-poly" fill="rgba(99, 102, 241, 0.28)" stroke="#4F46E5" stroke-width="3" stroke-linejoin="round" />
        ${dotsAndLabels}
      </svg>
    `;
  }

  let resultNextTarget = null;

  function finishQuizSession() {
    if (speedTimerInterval) clearInterval(speedTimerInterval);
    playTone("win");

    document.getElementById("quizView").classList.add("hidden");
    document.getElementById("resultView").classList.remove("hidden");

    const total = currentSession.questions.length;
    const correct = currentSession.firstTryCorrect;
    const ratio = total > 0 ? correct / total : 0;

    let starsEarned = 1;
    if (ratio >= 0.85) starsEarned = 3;
    else if (ratio >= 0.5) starsEarned = 2;

    userSave.rpg = ensureRpgSave(userSave.rpg);
    let bonusExp = 50 + (starsEarned === 3 ? 40 : 0);

    if (currentSession.mode === "topic" && currentSession.topicId) {
      const prev = userSave.stars[currentSession.topicId] || 0;
      const wasFirstClear = !userSave.rpg.firstClearTopics.includes(currentSession.topicId);
      if (starsEarned > prev) {
        userSave.stars[currentSession.topicId] = starsEarned;
      }
      if (wasFirstClear) {
        userSave.rpg.firstClearTopics.push(currentSession.topicId);
        bonusExp += 60;
      }
      saveProgress();
      if (prev < 1 && starsEarned >= 1 && window.P5QuestionVariants) {
        showToast("🎲 首次通關解鎖「無限變題特訓」：下次重玩此關會自動出全新題目！");
      }
    }

    const totalRunExp = (Number(currentSession.sessionExp) || 0) + bonusExp;
    const expRes = grantExp(bonusExp, "副本通關");

    document.getElementById("resultStarsDisplay").textContent =
      "⭐".repeat(starsEarned) + "☆".repeat(3 - starsEarned);

    document.getElementById("resultHeadline").textContent =
      starsEarned === 3
        ? "傳說級大勝利！三星完美討伐！"
        : starsEarned === 2
        ? "精彩勝利！距離三星只差一步！"
        : "討伐完成！睇完秘笈再挑戰一次會更勁！";

    document.getElementById("resultSubtext").textContent =
      currentSession.mode === "clinic"
        ? "錯題急症室復仇成功，一擊必殺嘅怪獸已經從錯題本移除！"
        : "金幣、星星同冒險經驗已經存入你嘅勇者檔案！";

    document.getElementById("statFirstTry").textContent = `${correct} / ${total}`;
    document.getElementById("statMaxCombo").textContent = `${currentSession.maxCombo} 🔥`;
    document.getElementById("statEarnedCoins").textContent = `+${currentSession.sessionCoins} 🪙`;
    document.getElementById("statEarnedStars").textContent = `${starsEarned} ⭐`;

    const expPanel = document.getElementById("resultExpPanel");
    if (expPanel && expRes && expRes.levelInfo) {
      const lv = expRes.levelInfo;
      expPanel.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-xs font-black">Lv.${lv.level}</span>
            <span class="font-black text-indigo-950 text-sm sm:text-base">${escapeHtml(lv.title)}</span>
          </div>
          <span class="px-3 py-1 rounded-full bg-purple-600 text-white text-xs font-black">本場總計 +${totalRunExp} EXP</span>
        </div>
        <div class="w-full h-3 bg-white rounded-full overflow-hidden border border-indigo-200">
          <div class="rpg-exp-bar h-full rounded-full" style="width: ${lv.pct}%"></div>
        </div>
        <div class="text-xs font-bold text-slate-600">
          ${lv.isMax ? "👑 已達勇者最高等級！" : `目前 ${lv.exp} ／ ${lv.nextMin} EXP（再拎 ${lv.expToNext} EXP 升級）`}
        </div>
      `;
    }

    // 下一關主線按鈕
    const nextMainBtn = document.getElementById("resultNextMainBtn");
    resultNextTarget = getActiveMainQuest();
    if (nextMainBtn) {
      if (currentSession.mode === "topic" && resultNextTarget && !resultNextTarget.allCleared && resultNextTarget.id !== currentSession.topicId) {
        nextMainBtn.classList.remove("hidden");
        nextMainBtn.textContent =
          resultNextTarget.type === "exam"
            ? `👑 挑戰章節 BOSS：${resultNextTarget.examMeta.bossName}`
            : `⚔️ 下一關主線：${resultNextTarget.unit.id}`;
      } else {
        nextMainBtn.classList.add("hidden");
      }
    }

    // 副任按鈕
    const sideBtn = document.getElementById("resultSideQuestBtn");
    if (sideBtn) {
      const hasSide = Boolean(
        currentSession.mode === "topic" &&
          currentSession.topicId &&
          window.P5MiniGames &&
          window.P5MiniGames.hasTopicGames(currentSession.topicId)
      );
      sideBtn.classList.toggle("hidden", !hasSide);
      if (hasSide && window.P5RpgWorld) {
        const b = window.P5RpgWorld.getTopicSideQuestBuff(currentSession.topicId, userSave);
        sideBtn.textContent = `📜 本關副任（Buff Lv.${b.level} · ${b.cleared}／${b.total}）`;
      }
    }
  }

  function goToNextMainQuest() {
    const target = resultNextTarget || getActiveMainQuest();
    if (!target) {
      goHome();
      return;
    }
    document.getElementById("resultView").classList.add("hidden");
    if (target.type === "exam") {
      startBookAssessment(target.id);
    } else {
      prepareTopic(target.id);
    }
  }

  function openCurrentTopicSideQuests() {
    const tId = currentSession.topicId;
    goHome();
    if (tId) {
      guildTopicFilter = tId;
    }
    setHubTab("sidequests");
  }

  function retryCurrentTopic() {
    if (currentSession.mode === "clinic") {
      startMistakeClinic();
    } else if (currentSession.topicId) {
      const topic = topicsData.find((t) => t.topicId === currentSession.topicId);
      if (topic) {
        const useVariants = shouldUseTopicVariants(topic.topicId);
        const ordered = window.P5QuestionVariants
          ? window.P5QuestionVariants.buildSessionQuestions(topic.questions, {
              mode: "topic",
              useVariants,
              shuffleWithinLevel: useVariants
            })
          : JSON.parse(JSON.stringify(topic.questions)).sort((a, b) => (a.level || 1) - (b.level || 1));
        startQuizSession("topic", topic.topicId, ordered, { isVariantMode: useVariants });
      }
    }
  }

  let mgScoreAnimRaf = null;

  function unmountActiveMiniGame() {
    if (mgScoreAnimRaf !== null) {
      cancelAnimationFrame(mgScoreAnimRaf);
      mgScoreAnimRaf = null;
    }
    const fxEl = document.getElementById("mgFxLayer");
    if (fxEl) fxEl.innerHTML = "";
    const confEl = document.getElementById("mgConfettiLayer");
    if (confEl) confEl.innerHTML = "";
    const timerWrap = document.getElementById("mgPlayTimerWrap");
    if (timerWrap) timerWrap.classList.remove("mg-timer-urgent");
    if (activeMiniGame && typeof activeMiniGame.unmount === "function") {
      try {
        activeMiniGame.unmount();
      } catch (e) {
        console.warn("MiniGame unmount warn:", e);
      }
    }
    activeMiniGame = null;
  }

  let activeMiniGameTopicId = null;
  let activeMiniGameMode = "explore";
  let activeMiniGame = null;
  let activeMiniGameId = null;

  function openMiniGameHub(topicId) {
    unmountActiveMiniGame();
    if (speedTimerInterval) clearInterval(speedTimerInterval);

    const games = window.P5MiniGames ? window.P5MiniGames.getTopicGames(topicId) : [];
    if (games.length === 0) {
      showToast("此課題的互動小遊戲即將推出！");
      return;
    }

    lastMiniGameReturn = "hub";
    activeMiniGameTopicId = topicId;
    const roadmapMeta = CURRICULUM_ROADMAP.find((u) => u.topicId === topicId);
    document.getElementById("mgHubTitle").textContent = `${roadmapMeta ? roadmapMeta.unitTitle : "數學課題"} · 數學遊樂場`;
    document.getElementById("mgHubSubtitle").textContent =
      "完成探索模式仲可以為對應主線副本解鎖戰前應援 Buff（護盾／透視鏡／金幣加成）！";

    if (window.P5TownLobby) window.P5TownLobby.pause();
    document.getElementById("hubView").classList.add("hidden");
    document.getElementById("quizView").classList.add("hidden");
    document.getElementById("resultView").classList.add("hidden");
    const assessView = document.getElementById("assessmentResultView");
    if (assessView) assessView.classList.add("hidden");
    document.getElementById("miniGamePlayView").classList.add("hidden");
    document.getElementById("miniGameHubView").classList.remove("hidden");

    setMiniGameMode(activeMiniGameMode);
  }

  function openMiniGameFromCheatSheet() {
    closeCheatSheetModal();
    if (currentCheatTopicId) {
      openMiniGameHub(currentCheatTopicId);
    }
  }

  function setMiniGameMode(mode) {
    activeMiniGameMode = mode === "arcade" ? "arcade" : "explore";
    const expBtn = document.getElementById("mgModeExploreBtn");
    const arcBtn = document.getElementById("mgModeArcadeBtn");
    if (expBtn && arcBtn) {
      expBtn.classList.toggle("active", activeMiniGameMode === "explore");
      expBtn.classList.toggle("text-slate-700", activeMiniGameMode !== "explore");
      arcBtn.classList.toggle("active", activeMiniGameMode === "arcade");
      arcBtn.classList.toggle("text-slate-700", activeMiniGameMode !== "arcade");
    }
    renderMiniGameCards();
  }

  function renderMiniGameCards() {
    const grid = document.getElementById("miniGameCardsGrid");
    if (!grid || !activeMiniGameTopicId) return;
    const games = window.P5MiniGames ? window.P5MiniGames.getTopicGames(activeMiniGameTopicId) : [];
    grid.innerHTML = "";

    const themeMap = {
      emerald: { bg: "from-emerald-50 to-teal-50", border: "border-emerald-300", btn: "from-emerald-600 to-teal-600" },
      amber: { bg: "from-amber-50 to-orange-50", border: "border-amber-300", btn: "from-amber-500 to-orange-500" },
      indigo: { bg: "from-indigo-50 to-purple-50", border: "border-indigo-300", btn: "from-indigo-600 to-purple-600" }
    };

    games.forEach((g) => {
      const rec = (userSave.minigames && userSave.minigames[g.gameId]) || {};
      const st = themeMap[g.themeColor] || themeMap.indigo;
      const card = document.createElement("div");
      card.className = `game-card rounded-3xl p-5 sm:p-6 border-2 ${st.border} bg-gradient-to-br ${st.bg} flex flex-col justify-between shadow-sm`;

      const statusText = rec.exploreCleared
        ? `<span class="px-2.5 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-black">✅ 探索已通關</span>`
        : `<span class="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600 text-xs font-black">尚未通關</span>`;
      const bestArcadeText =
        typeof rec.bestArcadeScore === "number" && rec.bestArcadeScore > 0
          ? `<span class="text-xs font-black text-amber-700">⚡ 60s 最高：${rec.bestArcadeScore} 分</span>`
          : `<span class="text-xs font-bold text-slate-400">⚡ 60s 尚未挑戰</span>`;

      card.innerHTML = `
        <div>
          <div class="flex items-start justify-between gap-2 mb-3">
            <span class="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-3xl shrink-0">
              ${escapeHtml(g.icon || "🎮")}
            </span>
            <span class="px-2.5 py-1 rounded-full bg-white/90 border border-slate-200 text-slate-700 text-[11px] font-black">
              ${escapeHtml(g.badge || "互動練習")}
            </span>
          </div>
          <h3 class="text-lg sm:text-xl font-black text-slate-900">${escapeHtml(g.title)}</h3>
          <p class="text-xs sm:text-sm text-slate-600 font-bold mt-1.5 leading-relaxed">${escapeHtml(g.shortDesc)}</p>
        </div>

        <div class="mt-5 pt-4 border-t border-slate-200/70 space-y-3">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            ${statusText}
            ${bestArcadeText}
          </div>
          <button type="button" data-launch-mg="${escapeHtml(g.gameId)}"
            onclick="launchMiniGame('${escapeHtml(activeMiniGameTopicId)}', '${escapeHtml(g.gameId)}')"
            class="w-full py-3 rounded-2xl bg-gradient-to-r ${st.btn} text-white font-black text-sm sm:text-base btn-3d">
            ${activeMiniGameMode === "explore" ? "🧩 開始探索（5 關）" : "⚡ 開始 60 秒挑戰"}
          </button>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function launchMiniGame(topicId, gameId) {
    const game = window.P5MiniGames ? window.P5MiniGames.getGame(topicId, gameId) : null;
    if (!game) {
      showToast("⚠️ 找不到呢款小遊戲，請重新整理再試！");
      return;
    }

    unmountActiveMiniGame();
    activeMiniGameTopicId = topicId;
    activeMiniGameId = gameId;
    activeMiniGame = game;

    const prevBuffLevel = window.P5RpgWorld
      ? window.P5RpgWorld.getTopicSideQuestBuff(topicId, userSave).level
      : 0;
    let mgExpGained = 0;

    document.getElementById("miniGameHubView").classList.add("hidden");
    document.getElementById("hubView").classList.add("hidden");
    document.getElementById("miniGamePlayView").classList.remove("hidden");
    document.getElementById("miniGameResultPanel").classList.add("hidden");

    const stageEl = document.getElementById("miniGameStage");
    stageEl.classList.remove("hidden", "mg-stage-shake");
    stageEl.innerHTML = "";
    const fxLayer = document.getElementById("mgFxLayer");
    if (fxLayer) fxLayer.innerHTML = "";
    const confLayer = document.getElementById("mgConfettiLayer");
    if (confLayer) confLayer.innerHTML = "";

    document.getElementById("mgPlayTitle").textContent = `${game.icon || "🎮"} ${game.title}`;
    document.getElementById("mgPlayModePill").textContent =
      activeMiniGameMode === "explore" ? "🧩 探索闖關" : "⚡ 60 秒限時挑戰";
    const timerWrapEl = document.getElementById("mgPlayTimerWrap");
    timerWrapEl.classList.toggle("hidden", activeMiniGameMode !== "arcade");
    timerWrapEl.classList.remove("mg-timer-urgent");
    document.getElementById("mgPlayTimer").textContent = "60";
    document.getElementById("mgPlayCombo").classList.add("hidden");
    document.getElementById("mgPlayScore").textContent = "0 分";

    let prevScoreText = "0 分";
    let prevComboText = "";

    const vfx = {
      burst(xPct = 50, yPct = 45, colors, count = 10) {
        const layer = document.getElementById("mgFxLayer");
        if (!layer) return;
        const palette = Array.isArray(colors) && colors.length > 0
          ? colors
          : ["#FACC15", "#34D399", "#38BDF8", "#F472B6"];
        for (let i = 0; i < count; i++) {
          const spark = document.createElement("span");
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
          const dist = 26 + Math.random() * 48;
          spark.className = "fx-spark";
          spark.style.left = `${xPct}%`;
          spark.style.top = `${yPct}%`;
          spark.style.background = palette[i % palette.length];
          spark.style.boxShadow = `0 0 8px ${palette[i % palette.length]}`;
          spark.style.setProperty("--tx", `${Math.round(Math.cos(angle) * dist)}px`);
          spark.style.setProperty("--ty", `${Math.round(Math.sin(angle) * dist)}px`);
          layer.appendChild(spark);
          setTimeout(() => spark.remove(), 600);
        }
      },
      floatText(text, tone = "gold") {
        const layer = document.getElementById("mgFxLayer");
        if (!layer || !text) return;
        const tones = {
          gold: "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-2 border-yellow-200",
          emerald: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-2 border-emerald-200",
          indigo: "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-2 border-indigo-200",
          rose: "bg-gradient-to-r from-rose-500 to-pink-600 text-white border-2 border-rose-200"
        };
        const pill = document.createElement("div");
        pill.className = `mg-fx-float ${tones[tone] || tones.gold}`;
        pill.textContent = text;
        layer.appendChild(pill);
        setTimeout(() => pill.remove(), 900);
      },
      shakeStage() {
        const st = document.getElementById("miniGameStage");
        if (!st) return;
        st.classList.remove("mg-stage-shake");
        void st.offsetWidth;
        st.classList.add("mg-stage-shake");
        setTimeout(() => st.classList.remove("mg-stage-shake"), 400);
      },
      confetti() {
        const layer = document.getElementById("mgConfettiLayer");
        if (!layer) return;
        layer.innerHTML = "";
        const colors = ["#FACC15", "#34D399", "#38BDF8", "#F472B6", "#A78BFA", "#FB923C"];
        for (let i = 0; i < 24; i++) {
          const piece = document.createElement("span");
          piece.className = "mg-confetti-piece";
          piece.style.left = `${4 + Math.round(Math.random() * 92)}%`;
          piece.style.background = colors[i % colors.length];
          piece.style.setProperty("--cx", `${Math.round((Math.random() - 0.5) * 140)}px`);
          piece.style.setProperty("--cr", `${Math.round((Math.random() - 0.5) * 720)}deg`);
          piece.style.setProperty("--cd", `${Math.round(Math.random() * 260)}ms`);
          layer.appendChild(piece);
          setTimeout(() => piece.remove(), 1850);
        }
      }
    };

    const ctx = {
      mode: activeMiniGameMode,
      formatMathHTML,
      escapeHtml,
      playTone,
      showToast,
      vfx,
      awardCoins(amount) {
        grantCoins(amount);
        saveProgress();
        document.getElementById("headerCoins").textContent = userSave.coins;
        return userSave.coins;
      },
      setHud(hud) {
        if (!hud) return;
        if (hud.stageText !== undefined) {
          document.getElementById("mgPlayStage").textContent = hud.stageText;
        }
        if (hud.scoreText !== undefined) {
          const scoreEl = document.getElementById("mgPlayScore");
          scoreEl.textContent = hud.scoreText;
          if (hud.scoreText !== prevScoreText && hud.scoreText !== "0 分") {
            scoreEl.classList.remove("mg-hud-pop");
            void scoreEl.offsetWidth;
            scoreEl.classList.add("mg-hud-pop");
          }
          prevScoreText = hud.scoreText;
        }
        const comboEl = document.getElementById("mgPlayCombo");
        if (hud.comboText) {
          comboEl.textContent = hud.comboText;
          comboEl.classList.remove("hidden");
          if (hud.comboText !== prevComboText) {
            comboEl.classList.remove("mg-hud-pop");
            void comboEl.offsetWidth;
            comboEl.classList.add("mg-hud-pop");
          }
          prevComboText = hud.comboText;
        } else {
          comboEl.classList.add("hidden");
          prevComboText = "";
        }
        if (typeof hud.timeLeft === "number") {
          const sec = Math.max(0, Math.floor(hud.timeLeft));
          document.getElementById("mgPlayTimer").textContent = String(sec);
          timerWrapEl.classList.toggle("mg-timer-urgent", sec > 0 && sec <= 10);
        }
      },
      getRecord(gId) {
        return (userSave.minigames && userSave.minigames[gId]) || { exploreCleared: false, bestArcadeScore: 0, plays: 0 };
      },
      recordResult(gId, mode, score, cleared) {
        if (!userSave.minigames || typeof userSave.minigames !== "object") {
          userSave.minigames = {};
        }
        userSave.rpg = ensureRpgSave(userSave.rpg);
        const prev = userSave.minigames[gId] || { exploreCleared: false, bestArcadeScore: 0, plays: 0 };
        userSave.minigames[gId] = {
          exploreCleared: Boolean(prev.exploreCleared || (mode === "explore" && cleared)),
          bestArcadeScore:
            mode === "arcade"
              ? Math.max(Number(prev.bestArcadeScore) || 0, Number(score) || 0)
              : Number(prev.bestArcadeScore) || 0,
          plays: (Number(prev.plays) || 0) + 1
        };

        let gained = 0;
        if (mode === "explore" && cleared) {
          gained = 50;
          if (!userSave.rpg.firstClearGames.includes(gId)) {
            userSave.rpg.firstClearGames.push(gId);
            gained += 80;
          }
        } else if (mode === "arcade") {
          gained = Math.min(60, Math.max(20, Math.round((Number(score) || 0) / 10)));
        } else {
          gained = 15;
        }
        mgExpGained += gained;
        grantExp(gained, "副任小遊戲");
        saveProgress();
      },
      finishRun(summary) {
        playTone("win");
        stageEl.classList.add("hidden");
        const panel = document.getElementById("miniGameResultPanel");
        const targetScore = Math.max(0, Math.round(Number(summary.score) || 0));
        const scoreEl = document.getElementById("mgResultScore");
        const trophyEl = document.getElementById("mgResultTrophy");
        document.getElementById("mgResultHeadline").textContent = summary.title || "挑戰完成！";
        document.getElementById("mgResultSubtext").textContent = summary.subtitle || "";
        scoreEl.textContent = targetScore <= 0 ? "0 分" : "0 分";
        document.getElementById("mgResultCoins").textContent = `+${summary.coinsEarned || 0} 🪙`;
        document.getElementById("mgResultStatus").textContent = summary.cleared ? "已通關 ✅" : "繼續加油 💪";
        document.getElementById("mgResultDetail").textContent = summary.detailText || "";

        const expRow = document.getElementById("mgExpGainedRow");
        if (expRow) {
          expRow.textContent = `+${mgExpGained} EXP`;
        }

        const buffBanner = document.getElementById("mgBuffUnlockBanner");
        if (buffBanner && window.P5RpgWorld) {
          const newBuff = window.P5RpgWorld.getTopicSideQuestBuff(topicId, userSave);
          if (newBuff.hasGames) {
            buffBanner.classList.remove("hidden");
            if (newBuff.level > prevBuffLevel) {
              buffBanner.innerHTML = `🎉 主線應援 Buff 升級至 <strong>Lv.${newBuff.level}</strong>！下次進入主線副本自動享有：${escapeHtml(newBuff.tags.join("、"))}`;
            } else if (newBuff.level > 0) {
              buffBanner.innerHTML = `✅ 主線應援 <strong>Lv.${newBuff.level}</strong> 已啟動（${escapeHtml(newBuff.tags.join("、"))}）· ${escapeHtml(newBuff.nextGoalText)}`;
            } else {
              buffBanner.innerHTML = `💡 完成「探索模式」通關，即可為對應主線副本解鎖開場護盾 Buff！`;
            }
          } else {
            buffBanner.classList.add("hidden");
          }
        }

        const mainBtn = document.getElementById("mgGoMainQuestBtn");
        if (mainBtn) {
          const unit = CURRICULUM_ROADMAP.find((u) => u.topicId === topicId && u.status === "unlocked");
          const canGo = Boolean(unit && topicsData.some((t) => t.topicId === topicId) && isUnitPlayableInMode(unit).playable);
          mainBtn.classList.toggle("hidden", !canGo);
        }

        panel.classList.remove("hidden");

        if (trophyEl) {
          trophyEl.classList.remove("mg-trophy-bounce");
          void trophyEl.offsetWidth;
          trophyEl.classList.add("mg-trophy-bounce");
        }
        vfx.confetti();

        if (targetScore > 0) {
          const startTs = performance.now();
          const duration = 450;
          const stepRoll = (now) => {
            const prog = Math.min(1, (now - startTs) / duration);
            scoreEl.textContent = `${Math.round(targetScore * prog)} 分`;
            if (prog < 1) {
              mgScoreAnimRaf = requestAnimationFrame(stepRoll);
            } else {
              mgScoreAnimRaf = null;
            }
          };
          mgScoreAnimRaf = requestAnimationFrame(stepRoll);
        }
      }
    };

    game.mount(stageEl, ctx);
  }

  function closeMiniGamePlay() {
    unmountActiveMiniGame();
    document.getElementById("miniGamePlayView").classList.add("hidden");
    if (lastMiniGameReturn === "guild") {
      goHome();
      setHubTab("sidequests");
    } else if (activeMiniGameTopicId) {
      openMiniGameHub(activeMiniGameTopicId);
    } else {
      goHome();
    }
  }

  function retryCurrentMiniGame() {
    if (activeMiniGameTopicId && activeMiniGameId) {
      launchMiniGame(activeMiniGameTopicId, activeMiniGameId);
    }
  }

  function goMainQuestFromMiniGame() {
    const targetTopicId = activeMiniGameTopicId;
    unmountActiveMiniGame();
    document.getElementById("miniGamePlayView").classList.add("hidden");
    if (targetTopicId && topicsData.some((t) => t.topicId === targetTopicId)) {
      prepareTopic(targetTopicId);
    } else {
      goHome();
    }
  }

  function goHome() {
    unmountActiveMiniGame();
    if (speedTimerInterval) clearInterval(speedTimerInterval);
    document.getElementById("quizView").classList.add("hidden");
    document.getElementById("resultView").classList.add("hidden");
    const assessView = document.getElementById("assessmentResultView");
    if (assessView) assessView.classList.add("hidden");
    const mgHubView = document.getElementById("miniGameHubView");
    if (mgHubView) mgHubView.classList.add("hidden");
    const mgPlayView = document.getElementById("miniGamePlayView");
    if (mgPlayView) mgPlayView.classList.add("hidden");
    document.getElementById("hubView").classList.remove("hidden");
    renderHub();
    if (window.P5TownLobby) window.P5TownLobby.resume();
  }

  // =========================================================================
  // 12. 教師題庫 JSON 檢視、匯入與即時熱更新工具
  // =========================================================================
  function openTeacherModal() {
    document.getElementById("jsonEditorArea").value = JSON.stringify(topicsData, null, 2);
    document.getElementById("jsonStatusMsg").textContent =
      "提示：JSON 內可用 \"2/3\" 或 \"2 1/4\"，引擎會自動轉為標準上下直式分數。亦可直接匯入單張新課題卡帶 JSON！";
    document.getElementById("jsonStatusMsg").className = "text-xs font-bold mt-2 text-slate-500";
    document.getElementById("teacherModal").classList.remove("hidden");
  }

  function closeTeacherModal() {
    document.getElementById("teacherModal").classList.add("hidden");
  }

  function applyCustomJson() {
    const raw = document.getElementById("jsonEditorArea").value;
    const statusEl = document.getElementById("jsonStatusMsg");
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        topicsData = parsed;
      } else if (parsed && typeof parsed === "object" && parsed.topicId && Array.isArray(parsed.questions)) {
        // 若老師貼入單張卡帶物件，自動新增或替換對應 topicId
        const idx = topicsData.findIndex((t) => t.topicId === parsed.topicId);
        if (idx >= 0) topicsData[idx] = parsed;
        else topicsData.push(parsed);
      } else {
        throw new Error("格式必須為課題陣列 Array，或含 topicId 與 questions 之單張課題物件。");
      }
      closeTeacherModal();
      goHome();
      showToast("✅ 題庫卡帶已成功載入並更新！");
    } catch (err) {
      statusEl.textContent = `❌ JSON 格式錯誤：${err.message}`;
      statusEl.className = "text-xs font-bold mt-2 text-rose-600";
    }
  }

  function handleJsonFileUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      document.getElementById("jsonEditorArea").value = e.target.result;
      document.getElementById("jsonStatusMsg").textContent = `已讀取檔案：${file.name}，請點擊「套用 JSON 並更新」。`;
      document.getElementById("jsonStatusMsg").className = "text-xs font-bold mt-2 text-indigo-600";
    };
    reader.readAsText(file, "UTF-8");
  }

  async function resetDefaultJson() {
    await loadAllCartridges();
    document.getElementById("jsonEditorArea").value = JSON.stringify(topicsData, null, 2);
    const statusEl = document.getElementById("jsonStatusMsg");
    statusEl.textContent = "已重新從課題卡帶檔案還原預設題庫。";
    statusEl.className = "text-xs font-bold mt-2 text-emerald-600";
  }

  function resetStudentProgress() {
    userSave = {
      stars: {},
      mistakes: [],
      coins: 0,
      assessments: {},
      minigames: {},
      rpg: createDefaultRpgState()
    };
    selectedMapNode = null;
    saveProgress();
    closeTeacherModal();
    goHome();
    showToast("🧹 已清除學生金幣、星星、RPG 經驗與錯題紀錄");
  }

  function showToast(msg) {
    const toast = document.createElement("div");
    toast.className =
      "fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl font-bold text-sm animate-pop text-center max-w-[90vw]";
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 2600);
  }

  // =========================================================================
  // 13. 進度傳送門：跨裝置備份碼匯出與還原 (P5MQ- Base64)
  // =========================================================================
  function generateSaveCode() {
    const payload = {
      v: 3,
      stars: userSave.stars || {},
      coins: Number(userSave.coins) || 0,
      mistakes: Array.isArray(userSave.mistakes) ? userSave.mistakes : [],
      assessments: userSave.assessments && typeof userSave.assessments === "object" ? userSave.assessments : {},
      minigames: userSave.minigames && typeof userSave.minigames === "object" ? userSave.minigames : {},
      rpg: ensureRpgSave(userSave.rpg),
      items: {
        fiftyFiftyPerRun: 2,
        shieldsPerRun: 1
      },
      exportedAt: new Date().toISOString()
    };
    return "P5MQ-" + btoa(encodeURIComponent(JSON.stringify(payload)));
  }

  function openSavePortalModal() {
    pendingRestoreData = null;
    const totalStars = Object.values(userSave.stars || {}).reduce((sum, n) => sum + (Number(n) || 0), 0);
    document.getElementById("saveExportSummary").textContent = `⭐ ${totalStars} 星 · 🪙 ${userSave.coins}`;
    document.getElementById("saveCodeExportArea").value = generateSaveCode();

    const copyBtn = document.getElementById("copySaveCodeBtn");
    copyBtn.textContent = "📋 一鍵複製進度碼";
    copyBtn.className =
      "w-full py-3.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm sm:text-base btn-3d transition";

    document.getElementById("saveCodeImportArea").value = "";
    document.getElementById("saveImportError").classList.add("hidden");
    document.getElementById("saveImportError").textContent = "";
    document.getElementById("saveRestoreConfirmBox").classList.add("hidden");
    document.getElementById("savePortalModal").classList.remove("hidden");
  }

  function closeSavePortalModal() {
    pendingRestoreData = null;
    document.getElementById("savePortalModal").classList.add("hidden");
  }

  async function copySaveCode() {
    const textarea = document.getElementById("saveCodeExportArea");
    const code = textarea.value;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        textarea.select();
        document.execCommand("copy");
      }
    } catch (_) {
      textarea.select();
      try { document.execCommand("copy"); } catch (__) {}
    }

    playTone("pop");
    const copyBtn = document.getElementById("copySaveCodeBtn");
    copyBtn.textContent = "✅ 已複製！快貼到筆記或訊息保存吧！";
    copyBtn.className =
      "w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm sm:text-base btn-3d transition";
  }

  function requestRestoreSaveCode() {
    const rawInput = (document.getElementById("saveCodeImportArea").value || "").trim();
    const errEl = document.getElementById("saveImportError");
    const confirmBox = document.getElementById("saveRestoreConfirmBox");

    errEl.classList.add("hidden");
    confirmBox.classList.add("hidden");
    pendingRestoreData = null;

    const invalidMsg = "⚠️ 進度碼唔完整或格式不正確，請重新複製整串 P5MQ- 開頭嘅文字再試！";

    if (!rawInput.startsWith("P5MQ-") || rawInput.length <= 5) {
      playTone("wrong");
      errEl.textContent = invalidMsg;
      errEl.classList.remove("hidden");
      return;
    }

    try {
      const encodedPart = rawInput.slice(5);
      const jsonStr = decodeURIComponent(atob(encodedPart));
      const parsed = JSON.parse(jsonStr);

      if (
        !parsed ||
        typeof parsed !== "object" ||
        !parsed.stars ||
        typeof parsed.stars !== "object" ||
        Array.isArray(parsed.stars) ||
        typeof parsed.coins !== "number" ||
        !Number.isFinite(parsed.coins)
      ) {
        throw new Error("Invalid save payload");
      }

      const normalized = {
        stars: parsed.stars,
        coins: Math.max(0, Math.floor(parsed.coins)),
        mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
        assessments: parsed.assessments && typeof parsed.assessments === "object" ? parsed.assessments : {},
        minigames: parsed.minigames && typeof parsed.minigames === "object" ? parsed.minigames : {}
      };
      normalized.rpg = ensureRpgSave(parsed.rpg, normalized);

      const decodedStars = Object.values(normalized.stars).reduce((sum, n) => sum + (Number(n) || 0), 0);
      const lvInfo = window.P5RpgWorld ? window.P5RpgWorld.getLevelInfo(normalized.rpg.exp) : { level: 1 };
      pendingRestoreData = normalized;
      document.getElementById("saveRestoreConfirmText").textContent =
        `🔍 驗證成功！包含：Lv.${lvInfo.level}、⭐ ${decodedStars} 星、🪙 金幣 ${normalized.coins} 個（錯題 ${normalized.mistakes.length} 題）。確定要還原嗎？`;
      confirmBox.classList.remove("hidden");
      playTone("pop");
    } catch (_) {
      playTone("wrong");
      errEl.textContent = invalidMsg;
      errEl.classList.remove("hidden");
    }
  }

  function confirmRestoreSaveCode() {
    if (!pendingRestoreData) return;
    userSave = {
      stars: pendingRestoreData.stars,
      coins: pendingRestoreData.coins,
      mistakes: pendingRestoreData.mistakes,
      assessments: pendingRestoreData.assessments || {},
      minigames: pendingRestoreData.minigames || {},
      rpg: ensureRpgSave(pendingRestoreData.rpg)
    };
    saveProgress();
    pendingRestoreData = null;
    closeSavePortalModal();
    goHome();
    playTone("win");
    showToast(`🎉 進度已成功還原！歡迎返嚟，勇者（🪙 ${userSave.coins} 金幣）！`);
  }

  function cancelRestoreSaveCode() {
    pendingRestoreData = null;
    document.getElementById("saveRestoreConfirmBox").classList.add("hidden");
  }

  // =========================================================================
  // 14. 2D 五方元素冒險世界整合橋接（assets/town_lobby.js）
  // =========================================================================
  const ELEMENT_ZONE_META = [
    { mapId: "east", semester: "sem1_a", dirLabel: "東・木", elementName: "木屬性", elementIcon: "🌿", bookShort: "上A", examId: "exam_sem1_a", badgeCls: "bg-emerald-100 text-emerald-900" },
    { mapId: "south", semester: "sem1_b", dirLabel: "南・火", elementName: "火屬性", elementIcon: "🔥", bookShort: "上B", examId: "exam_sem1_b", badgeCls: "bg-orange-100 text-orange-900" },
    { mapId: "north", semester: "sem2_a", dirLabel: "北・水", elementName: "水屬性", elementIcon: "💧", bookShort: "下A", examId: "exam_sem2_a", badgeCls: "bg-sky-100 text-sky-900" },
    { mapId: "west", semester: "sem2_b", dirLabel: "西・金", elementName: "金屬性", elementIcon: "⚙️", bookShort: "下B", examId: "exam_sem2_b", badgeCls: "bg-amber-100 text-amber-900" }
  ];

  function getActiveQuestLabel(active) {
    if (!active) return "";
    if (active.type === "exam") {
      return (active.examMeta && active.examMeta.title) || "冊別小 BOSS 總評估";
    }
    return (active.unit && active.unit.unitTitle) || "";
  }

  function getTownSnapshot() {
    userSave.rpg = ensureRpgSave(userSave.rpg);
    const rank = getCurrentHeroRank();
    const profile = window.P5RpgWorld
      ? window.P5RpgWorld.getHeroProfile(userSave, rank)
      : { icon: rank.icon, auraIcon: "🗡️", auraLabel: "初心者木劍", levelInfo: { level: 1, title: rank.title } };
    const allGames = window.P5MiniGames ? window.P5MiniGames.getAllGames() : [];
    const clearedGamesCount = allGames.filter(
      (g) => userSave.minigames && userSave.minigames[g.gameId] && userSave.minigames[g.gameId].exploreCleared
    ).length;
    const unlockedUnits = CURRICULUM_ROADMAP.filter((u) => u.status === "unlocked" && u.topicId);
    const clearedTopicsCount = unlockedUnits.filter(
      (u) => (Number(userSave.stars && userSave.stars[u.topicId]) || 0) >= 1
    ).length;
    const availableExams = BOOK_ASSESSMENTS.filter((ex) => examsData.some((e) => e.examId === ex.examId));
    const clearedExamsCount = availableExams.filter(
      (ex) =>
        userSave.assessments &&
        userSave.assessments[ex.examId] &&
        (Number(userSave.assessments[ex.examId].bestScore) || 0) >= 60
    ).length;
    const bag = userSave.rpg.bag || {};
    const bagCount =
      (Number(bag.extraFiftyFifty) || 0) + (Number(bag.extraShield) || 0) + (Number(bag.coinBoost) || 0);
    const strictMode = Boolean(userSave.rpg.strictMode);
    const activeQuest = getActiveMainQuest();
    const activeQuestTitle = getActiveQuestLabel(activeQuest);

    const units = {};
    CURRICULUM_ROADMAP.forEach((u) => {
      const unlocked = u.status === "unlocked" && Boolean(u.topicId);
      const playCheck = unlocked ? isUnitPlayableInMode(u) : { playable: false, reason: "籌備中" };
      const stars = unlocked ? Number(userSave.stars && userSave.stars[u.topicId]) || 0 : 0;
      const lore = window.P5RpgWorld && window.P5RpgWorld.STAGE_LORE ? window.P5RpgWorld.STAGE_LORE[u.id] : null;
      const buff = unlocked && window.P5RpgWorld
        ? window.P5RpgWorld.getTopicSideQuestBuff(u.topicId, userSave)
        : { level: 0, cleared: 0, total: 0 };
      units[u.id] = {
        id: u.id,
        topicId: u.topicId || null,
        unitTitle: u.unitTitle,
        placeName: (lore && lore.placeName) || u.unitTitle,
        icon: u.icon,
        unlocked,
        playable: playCheck.playable,
        stars,
        cleared: stars >= 1,
        buffLevel: buff.level || 0,
        gamesCount: buff.total || 0,
        clearedGamesCount: buff.cleared || 0
      };
    });

    const zones = {};
    ELEMENT_ZONE_META.forEach((zm) => {
      const coreUnits = CURRICULUM_ROADMAP.filter((u) => !u.isBonus && u.semester === zm.semester);
      const coreStates = coreUnits.map((u) => units[u.id]).filter(Boolean);
      const litCrystals = coreStates.filter((cs) => cs.cleared).length;
      const totalCrystals = coreUnits.length || 3;
      const allLit = litCrystals >= totalCrystals;
      const hasExam = examsData.some((e) => e.examId === zm.examId);
      const saved = (userSave.assessments && userSave.assessments[zm.examId]) || null;
      const bestScore = saved ? Number(saved.bestScore) || 0 : null;
      const bossCleared = bestScore !== null && bestScore >= 60;
      zones[zm.mapId] = {
        mapId: zm.mapId,
        semester: zm.semester,
        dirLabel: zm.dirLabel,
        elementName: zm.elementName,
        elementIcon: zm.elementIcon,
        bookShort: zm.bookShort,
        examId: zm.examId,
        badgeCls: zm.badgeCls,
        coreUnitIds: coreUnits.map((u) => u.id),
        litCrystals,
        totalCrystals,
        allLit,
        hasExam,
        bestScore,
        bossCleared,
        canChallengeBoss: hasExam && (allLit || !strictMode)
      };
    });

    return {
      heroIcon: profile.icon,
      auraIcon: profile.auraIcon || "🗡️",
      auraLabel: profile.auraLabel || "初心者木劍",
      level: profile.levelInfo.level,
      rankTitle: profile.levelInfo.title,
      coins: Number(userSave.coins) || 0,
      mistakesCount: getValidMistakeQuestions().length,
      clearedGamesCount,
      totalGamesCount: allGames.length,
      clearedTopicsCount,
      unlockedTopicsCount: unlockedUnits.length,
      clearedExamsCount,
      totalExamsCount: availableExams.length,
      bagCount,
      strictMode,
      activeQuest: activeQuest && !activeQuest.allCleared ? activeQuest : null,
      activeQuestTitle: activeQuest && !activeQuest.allCleared ? activeQuestTitle : "",
      units,
      zones
    };
  }

  function syncTownCompassUI(mapId) {
    const activeId = mapId || (window.P5TownLobby ? window.P5TownLobby.getState().currentMap : "center");
    const snap = getTownSnapshot();
    const backBtn = document.getElementById("townBackCenterBtn");
    if (backBtn) backBtn.classList.toggle("hidden", activeId === "center");

    document.querySelectorAll("[data-town-map]").forEach((btn) => {
      const m = btn.getAttribute("data-town-map");
      btn.classList.toggle("active", m === activeId);
      if (m === "center") {
        btn.textContent = "🏠 中央主鎮";
      } else {
        const z = snap.zones[m];
        if (z) {
          const tail = z.bossCleared ? "👑" : `${z.litCrystals}/${z.totalCrystals}`;
          btn.textContent = `${z.elementIcon} ${z.dirLabel} ${tail}`;
        }
      }
    });
  }

  function switchTownMap(mapId) {
    closeTownNpcBubble();
    if (window.P5TownLobby && typeof window.P5TownLobby.switchMap === "function") {
      window.P5TownLobby.switchMap(mapId);
    }
    syncTownCompassUI(mapId);
  }

  function closeTownFacilityModal() {
    const modal = document.getElementById("townFacilityModal");
    if (modal) modal.classList.add("hidden");
  }

  function openTownUnitModal(unitId) {
    const modal = document.getElementById("townFacilityModal");
    if (!modal) return;
    closeTownNpcBubble();
    const unit = CURRICULUM_ROADMAP.find((u) => u.id === unitId);
    if (!unit) return;
    const lore = window.P5RpgWorld && window.P5RpgWorld.STAGE_LORE ? window.P5RpgWorld.STAGE_LORE[unit.id] : null;
    const snap = getTownSnapshot();
    const uState = snap.units[unit.id] || {};
    const unlocked = Boolean(uState.unlocked);
    const playCheck = unlocked ? isUnitPlayableInMode(unit) : { playable: false, reason: "老師正在為你打造呢個課題嘅秘笈、怪獸同小遊戲，敬請期待！" };
    const zm = ELEMENT_ZONE_META.find((z) => z.semester === unit.semester);

    document.getElementById("townFacilityBadge").textContent = zm
      ? `${zm.elementIcon} ${zm.elementName}據點 · ${unit.semesterLabel}`
      : `📍 ${unit.semesterLabel}`;
    document.getElementById("townFacilityBadge").className = `px-2.5 py-0.5 rounded-full text-[11px] font-black ${zm ? zm.badgeCls : "bg-indigo-100 text-indigo-900"}`;
    document.getElementById("townFacilityTitle").textContent = `${unit.icon} ${lore ? lore.placeName : unit.unitTitle}`;
    document.getElementById("townFacilitySubtitle").textContent = `${unit.unitTitle}｜${unit.subtitle || ""}`;

    const starsHtml = unlocked
      ? `<span class="px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-xs font-black">${"★".repeat(uState.stars || 0)}${"☆".repeat(3 - (uState.stars || 0))}${(uState.stars || 0) >= 1 ? " · 已解鎖無限變題" : ""}</span>`
      : `<span class="px-3 py-1 rounded-full bg-slate-100 border border-slate-300 text-slate-600 text-xs font-black">🔒 尚未開放</span>`;

    const buffHtml = unlocked && uState.gamesCount > 0
      ? `<span class="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-black">📜 副任應援 Lv.${uState.buffLevel}（${uState.clearedGamesCount}/${uState.gamesCount}）</span>`
      : "";

    const loreHtml = lore
      ? `<div class="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-start gap-2.5">
           <span class="text-2xl shrink-0">${lore.npcIcon}</span>
           <div class="text-xs sm:text-sm font-bold text-slate-700 leading-relaxed">
             <span class="font-black text-indigo-900">${escapeHtml(lore.npcName)}：</span>「${escapeHtml(lore.preBattleLine)}」
           </div>
         </div>`
      : "";

    const actionsHtml = unlocked
      ? `<div class="flex flex-wrap gap-2.5 pt-1">
           <button type="button" ${playCheck.playable ? `onclick="closeTownFacilityModal(); prepareTopic('${escapeHtml(unit.topicId)}')"` : "disabled"}
             class="flex-1 py-3 px-4 rounded-2xl font-black text-sm ${
               playCheck.playable
                 ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white btn-3d"
                 : "bg-slate-200 text-slate-500"
             }">
             ${playCheck.playable ? ((uState.stars || 0) >= 1 ? "🎲 無限變題再戰主線" : "⚔️ 開始主線副本") : "🔒 先通關上一關"}
           </button>
           ${
             uState.gamesCount > 0
               ? `<button type="button" onclick="closeTownFacilityModal(); openMiniGameHub('${escapeHtml(unit.topicId)}')"
                    class="py-3 px-4 rounded-2xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900 font-black text-sm">
                    🎮 小遊戲熱身（${uState.clearedGamesCount}/${uState.gamesCount}）
                  </button>`
               : ""
           }
           <button type="button" onclick="closeTownFacilityModal(); openCheatSheetForTopic('${escapeHtml(unit.topicId)}', true)"
             class="py-3 px-4 rounded-2xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 font-black text-sm">
             📖 溫習秘笈
           </button>
         </div>`
      : `<div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-600">
           ${escapeHtml(playCheck.reason)}
         </div>`;

    document.getElementById("townFacilityBody").innerHTML = `
      <div class="flex flex-wrap items-center gap-2">${starsHtml}${buffHtml}</div>
      ${loreHtml}
      ${actionsHtml}
    `;
    modal.classList.remove("hidden");
  }

  function openTownElementBossModal(examId) {
    const modal = document.getElementById("townFacilityModal");
    if (!modal) return;
    closeTownNpcBubble();
    const meta = BOOK_ASSESSMENTS.find((e) => e.examId === examId);
    const zm = ELEMENT_ZONE_META.find((z) => z.examId === examId);
    if (!meta || !zm) return;
    const snap = getTownSnapshot();
    const z = snap.zones[zm.mapId];

    document.getElementById("townFacilityBadge").textContent = `${zm.elementIcon} ${zm.elementName}守護祭壇 · ${meta.semesterLabel}`;
    document.getElementById("townFacilityBadge").className = `px-2.5 py-0.5 rounded-full text-[11px] font-black ${zm.badgeCls}`;
    document.getElementById("townFacilityTitle").textContent = `${meta.bossIcon} ${meta.bossName}`;
    document.getElementById("townFacilitySubtitle").textContent = `${meta.title}（${meta.subtitle}）`;

    const crystalCards = z.coreUnitIds.map((uid) => {
      const u = snap.units[uid] || {};
      const lit = Boolean(u.cleared);
      return `
        <div class="town-crystal-card ${lit ? "is-lit" : ""}">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="text-xl shrink-0">${lit ? zm.elementIcon : "⚪"}</span>
            <div class="min-w-0">
              <div class="text-xs sm:text-sm font-black text-slate-900 truncate">${escapeHtml(u.unitTitle || uid)}</div>
              <div class="text-[11px] font-bold ${lit ? "text-emerald-700" : "text-slate-500"}">
                ${lit ? `✅ 已點亮（${"★".repeat(u.stars || 0)}）` : u.unlocked ? "⬜ 未點亮（至少通關拎 1 星）" : "🔒 課題籌備中"}
              </div>
            </div>
          </div>
          ${
            !lit && u.unlocked && u.topicId
              ? `<button type="button" onclick="closeTownFacilityModal(); prepareTopic('${escapeHtml(u.topicId)}')"
                   class="px-3 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-black text-xs shrink-0">
                   前往 →
                 </button>`
              : ""
          }
        </div>
      `;
    }).join("");

    let actionBtnHtml = "";
    let hintNote = "";
    if (!z.hasExam) {
      actionBtnHtml = `<button type="button" disabled class="w-full py-3 rounded-2xl bg-slate-200 text-slate-500 font-black text-sm">🔒 本冊小 BOSS 評估籌備中（須先開放全部 3 個核心單元）</button>`;
    } else if (z.allLit) {
      const btnText = z.bestScore !== null && z.bestScore >= 60
        ? `🎲 變題再戰 ${meta.bossName}（最高 ${z.bestScore} 分）`
        : `👑 封印已解除！攻略 ${meta.bossName}（15 題）`;
      actionBtnHtml = `<button type="button" onclick="closeTownFacilityModal(); startBookAssessment('${escapeHtml(examId)}')"
        class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm sm:text-base btn-3d">${btnText}</button>`;
    } else if (snap.strictMode) {
      actionBtnHtml = `<button type="button" disabled class="w-full py-3 rounded-2xl bg-slate-200 text-slate-500 font-black text-sm">🔒 嚴格闖關：須先點亮全部 3 顆屬性水晶 (${z.litCrystals}/${z.totalCrystals})</button>`;
      hintNote = `<p class="text-xs font-bold text-rose-700 text-center">提示：可先通關上方未點亮課題，或於主畫面切換至「🔓 自由冒險」提早挑戰！</p>`;
    } else {
      actionBtnHtml = `<button type="button" onclick="closeTownFacilityModal(); startBookAssessment('${escapeHtml(examId)}')"
        class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm sm:text-base btn-3d">🔓 自由冒險模式：提早挑戰小 BOSS（水晶 ${z.litCrystals}/${z.totalCrystals}）</button>`;
      hintNote = `<p class="text-xs font-bold text-amber-800 text-center">建議先點亮全部 3 顆屬性水晶再攻略，贏面會更高！</p>`;
    }

    document.getElementById("townFacilityBody").innerHTML = `
      <div class="space-y-2.5">
        <div class="flex items-center justify-between">
          <div class="text-xs sm:text-sm font-black text-slate-800">💎 屬性封印水晶進度</div>
          <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-xs font-black">${z.litCrystals} / ${z.totalCrystals} 顆已點亮</span>
        </div>
        ${crystalCards}
      </div>
      <div class="space-y-2 pt-2">${actionBtnHtml}${hintNote}</div>
    `;
    modal.classList.remove("hidden");
  }

  function openTownPortalModal() {
    const modal = document.getElementById("townFacilityModal");
    if (!modal) return;
    closeTownNpcBubble();
    const active = getActiveMainQuest();
    const activeLabel = getActiveQuestLabel(active);
    document.getElementById("townFacilityBadge").textContent = "⚔️ 主線冒險傳送門";
    document.getElementById("townFacilityBadge").className = "px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 text-[11px] font-black";
    document.getElementById("townFacilityTitle").textContent = "選擇你要出發嘅主線課題！";
    document.getElementById("townFacilitySubtitle").textContent = "首次通關後重玩會自動解鎖「🎲 無限變題特訓」！";

    const recHtml = active && !active.allCleared && activeLabel
      ? `<div class="rounded-2xl bg-purple-50 border-2 border-purple-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
           <div>
             <div class="text-xs font-black text-purple-700">🎯 奧利導師推薦下一關</div>
             <div class="text-base font-black text-slate-900 mt-0.5">${escapeHtml(activeLabel)}</div>
           </div>
           <button type="button" onclick="closeTownFacilityModal(); startActiveMainQuest()"
             class="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm btn-3d shrink-0">
             🚀 立即出發
           </button>
         </div>`
      : "";

    const unitsHtml = CURRICULUM_ROADMAP.map((u) => {
      const unlocked = u.status === "unlocked" && u.topicId;
      const playCheck = unlocked ? isUnitPlayableInMode(u) : { playable: false };
      const stars = unlocked ? Number(userSave.stars && userSave.stars[u.topicId]) || 0 : 0;
      const starStr = unlocked ? "★".repeat(stars) + "☆".repeat(3 - stars) : "🔒";
      return `
        <button type="button" ${unlocked && playCheck.playable ? `onclick="closeTownFacilityModal(); prepareTopic('${escapeHtml(u.topicId)}')"` : "disabled"}
          class="text-left p-3.5 rounded-2xl border-2 transition ${
            unlocked && playCheck.playable
              ? "bg-white hover:bg-indigo-50 border-indigo-200 cursor-pointer"
              : "bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed"
          }">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xl">${u.icon}</span>
            <span class="text-xs font-black ${stars > 0 ? "text-amber-500" : "text-slate-400"}">${starStr}</span>
          </div>
          <div class="text-sm font-black text-slate-900 mt-1">${escapeHtml(u.unitTitle)}</div>
          <div class="text-[11px] font-bold text-slate-500 mt-0.5">${escapeHtml(u.semesterLabel)}</div>
        </button>
      `;
    }).join("");

    document.getElementById("townFacilityBody").innerHTML = `${recHtml}<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${unitsHtml}</div>`;
    modal.classList.remove("hidden");
  }

  function openTownBossModal() {
    const modal = document.getElementById("townFacilityModal");
    if (!modal) return;
    closeTownNpcBubble();
    const snap = getTownSnapshot();
    document.getElementById("townFacilityBadge").textContent = "👑 四方屬性小 BOSS 殿堂";
    document.getElementById("townFacilityBadge").className = "px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-900 text-[11px] font-black";
    document.getElementById("townFacilityTitle").textContent = "金・木・水・火守關小 BOSS";
    document.getElementById("townFacilitySubtitle").textContent = "點亮各區 3 顆屬性水晶，解封 15 題雷達圖總評估！";

    const cardsHtml = BOOK_ASSESSMENTS.map((meta) => {
      const zm = ELEMENT_ZONE_META.find((e) => e.examId === meta.examId);
      const z = zm ? snap.zones[zm.mapId] : { litCrystals: 0, totalCrystals: 3, hasExam: false };
      return `
        <div class="p-4 rounded-2xl border-2 ${z.hasExam ? "bg-orange-50/50 border-orange-200" : "bg-slate-50 border-slate-200 opacity-65"} flex flex-col justify-between gap-3">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-3xl">${meta.bossIcon}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-white border border-orange-200 text-orange-900 text-xs font-black">
                ${zm ? `${zm.elementIcon} ${z.litCrystals}/${z.totalCrystals}` : ""}
              </span>
            </div>
            <div class="text-base font-black text-slate-900 mt-2">${escapeHtml(meta.title)}</div>
            <div class="text-xs font-bold text-slate-600 mt-0.5">${escapeHtml(meta.subtitle)}</div>
          </div>
          <button type="button" onclick="openTownElementBossModal('${escapeHtml(meta.examId)}')"
            class="w-full py-2.5 rounded-2xl font-black text-sm ${
              z.hasExam
                ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white btn-3d"
                : "bg-slate-200 text-slate-500"
            }">
            ${zm ? `前往檢視${zm.elementName}封印` : "檢視"}
          </button>
        </div>
      `;
    }).join("");

    document.getElementById("townFacilityBody").innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${cardsHtml}</div>`;
    modal.classList.remove("hidden");
  }

  function openTownLibraryModal() {
    const modal = document.getElementById("townFacilityModal");
    if (!modal) return;
    closeTownNpcBubble();
    document.getElementById("townFacilityBadge").textContent = "🎨 秘笈圖書館";
    document.getElementById("townFacilityBadge").className = "px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[11px] font-black";
    document.getElementById("townFacilityTitle").textContent = "可愛手繪秘笈筆記收藏館";
    document.getElementById("townFacilitySubtitle").textContent = "隨時打開溫習口訣，仲可以下載 PNG 儲存喺 iPad！";

    const unlockedUnits = CURRICULUM_ROADMAP.filter((u) => u.status === "unlocked" && u.topicId);
    const itemsHtml = unlockedUnits.map((u) => `
      <button type="button" onclick="closeTownFacilityModal(); openCheatSheetForTopic('${escapeHtml(u.topicId)}', true)"
        class="text-left p-3.5 rounded-2xl bg-sky-50/70 hover:bg-sky-100 border-2 border-sky-200 transition">
        <div class="text-2xl">${u.icon}</div>
        <div class="text-sm font-black text-slate-900 mt-1">${escapeHtml(u.unitTitle)}</div>
        <div class="text-xs font-bold text-sky-700 mt-0.5">📖 開啟秘笈卡 →</div>
      </button>
    `).join("");

    document.getElementById("townFacilityBody").innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${itemsHtml}</div>`;
    modal.classList.remove("hidden");
  }

  function openTownNpcBubble() {
    const bubble = document.getElementById("townNpcBubble");
    const textEl = document.getElementById("townNpcBubbleText");
    if (!bubble || !textEl) return;
    const s = getTownSnapshot();
    const zSummary = ELEMENT_ZONE_META.map((zm) => {
      const z = s.zones[zm.mapId];
      return `${zm.elementIcon}${z ? `${z.litCrystals}/${z.totalCrystals}` : "0/3"}`;
    }).join("・");
    const lines = [
      `哈囉 Lv.${s.level} 勇者！四方屬性水晶：${zSummary}（東木上A・南火上B・北水下A・西金下B）！`
    ];
    if (s.mistakesCount > 0) {
      lines.push(`🩺 左下「復仇急症室」有 ${s.mistakesCount} 隻錯題怪獸待復仇！`);
    }
    if (s.activeQuestTitle) {
      lines.push(`推薦下一站：《${s.activeQuestTitle}》！`);
    } else {
      lines.push("試下重玩已通關課題，體驗「🎲 無限變題特訓」啦！");
    }
    textEl.textContent = lines.join(" ");
    bubble.classList.remove("hidden");
    playTone("pop");
  }

  function closeTownNpcBubble() {
    const bubble = document.getElementById("townNpcBubble");
    if (bubble) bubble.classList.add("hidden");
  }

  function scrollToTownStage() {
    const wrap = document.getElementById("hubTownStageWrap");
    if (wrap && typeof wrap.scrollIntoView === "function") {
      wrap.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleTownInteract(targetId) {
    if (!targetId) return;
    if (targetId.startsWith("unit:")) {
      openTownUnitModal(targetId.slice(5));
    } else if (targetId.startsWith("boss:")) {
      openTownElementBossModal(targetId.slice(5));
    } else if (targetId === "portal") {
      openTownPortalModal();
    } else if (targetId === "guild") {
      closeTownNpcBubble();
      setHubTab("sidequests");
      const panel = document.getElementById("hubSideQuestsPanel");
      if (panel && typeof panel.scrollIntoView === "function") {
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else if (targetId === "boss") {
      openTownBossModal();
    } else if (targetId === "shop") {
      closeTownNpcBubble();
      setHubTab("shop");
      const panel = document.getElementById("hubShopPanel");
      if (panel && typeof panel.scrollIntoView === "function") {
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else if (targetId === "clinic") {
      closeTownNpcBubble();
      if (getValidMistakeQuestions().length > 0) {
        startMistakeClinic();
      } else {
        playTone("win");
        showToast("🎉 復仇急症室清空晒啦！目前 0 隻錯題怪獸，繼續保持！");
      }
    } else if (targetId === "library") {
      openTownLibraryModal();
    } else if (targetId === "npc_oliver") {
      openTownNpcBubble();
    }
  }

  // 匯出全域 API 供 HTML onclick 呼叫
  window.setSemesterTab = setSemesterTab;
  window.setHubTab = setHubTab;
  window.toggleStrictMode = toggleStrictMode;
  window.selectMapNode = selectMapNode;
  window.startActiveMainQuest = startActiveMainQuest;
  window.goToNextMainQuest = goToNextMainQuest;
  window.openCurrentTopicSideQuests = openCurrentTopicSideQuests;
  window.openSideQuestsForTopic = openSideQuestsForTopic;
  window.goMainQuestFromMiniGame = goMainQuestFromMiniGame;
  window.setGuildTopicFilter = setGuildTopicFilter;
  window.setGuildMode = setGuildMode;
  window.launchSideQuest = launchSideQuest;
  window.buyShopItem = buyShopItem;
  window.equipShopItem = equipShopItem;
  window.goHome = goHome;
  window.toggleSound = toggleSound;
  window.prepareTopic = prepareTopic;
  window.openCheatSheetModal = openCheatSheetModal;
  window.openCheatSheetForTopic = openCheatSheetForTopic;
  window.closeCheatSheetModal = closeCheatSheetModal;
  window.openMiniGameHub = openMiniGameHub;
  window.openMiniGameFromCheatSheet = openMiniGameFromCheatSheet;
  window.setMiniGameMode = setMiniGameMode;
  window.launchMiniGame = launchMiniGame;
  window.closeMiniGamePlay = closeMiniGamePlay;
  window.retryCurrentMiniGame = retryCurrentMiniGame;
  window.downloadCuteNoteImage = downloadCuteNoteImage;
  window.confirmStartQuiz = confirmStartQuiz;
  window.startBookAssessment = startBookAssessment;
  window.retryCurrentAssessment = retryCurrentAssessment;
  window.startMistakeClinic = startMistakeClinic;
  window.toggleGridPaint = toggleGridPaint;
  window.pickCommonDenominator = pickCommonDenominator;
  window.completeShapeSplit = completeShapeSplit;
  window.pickAlgebraToken = pickAlgebraToken;
  window.removeAlgebraSlot = removeAlgebraSlot;
  window.resetAlgebraBuild = resetAlgebraBuild;
  window.verifyAlgebraBuild = verifyAlgebraBuild;
  window.selectChartBar = selectChartBar;
  window.adjustBarBuilder = adjustBarBuilder;
  window.verifyBarBuilder = verifyBarBuilder;
  window.toggleDigitRadarSplit = toggleDigitRadarSplit;
  window.toggleDigitRadarHighlight = toggleDigitRadarHighlight;
  window.toggleLcmLockPanel = toggleLcmLockPanel;
  window.pickHelperLcm = pickHelperLcm;
  window.toggleBorrowPizzaPanel = toggleBorrowPizzaPanel;
  window.setPolygonSliceMode = setPolygonSliceMode;
  window.pickCirclePart = pickCirclePart;
  window.adjustCompassRadius = adjustCompassRadius;
  window.setCompassRadius = setCompassRadius;
  window.drawCompassCircle = drawCompassCircle;
  window.flipNumeralBlock = flipNumeralBlock;
  window.revealNextHint = revealNextHint;
  window.useFiftyFifty = useFiftyFifty;
  window.useShieldItem = useShieldItem;
  window.nextQuestion = nextQuestion;
  window.retryCurrentTopic = retryCurrentTopic;
  window.openTeacherModal = openTeacherModal;
  window.closeTeacherModal = closeTeacherModal;
  window.applyCustomJson = applyCustomJson;
  window.handleJsonFileUpload = handleJsonFileUpload;
  window.resetDefaultJson = resetDefaultJson;
  window.resetStudentProgress = resetStudentProgress;
  window.openSavePortalModal = openSavePortalModal;
  window.closeSavePortalModal = closeSavePortalModal;
  window.copySaveCode = copySaveCode;
  window.requestRestoreSaveCode = requestRestoreSaveCode;
  window.confirmRestoreSaveCode = confirmRestoreSaveCode;
  window.cancelRestoreSaveCode = cancelRestoreSaveCode;
  window.handleTownInteract = handleTownInteract;
  window.switchTownMap = switchTownMap;
  window.openTownPortalModal = openTownPortalModal;
  window.openTownBossModal = openTownBossModal;
  window.openTownUnitModal = openTownUnitModal;
  window.openTownElementBossModal = openTownElementBossModal;
  window.openTownLibraryModal = openTownLibraryModal;
  window.closeTownFacilityModal = closeTownFacilityModal;
  window.openTownNpcBubble = openTownNpcBubble;
  window.closeTownNpcBubble = closeTownNpcBubble;
  window.scrollToTownStage = scrollToTownStage;

  // 啟動初始化
  window.addEventListener("DOMContentLoaded", async () => {
    loadProgress();
    await loadAllCartridges();
    renderHub();
    if (window.P5TownLobby) {
      window.P5TownLobby.init({
        canvasId: "rpgTownCanvas",
        onInteract: handleTownInteract,
        onMapChange: syncTownCompassUI,
        getSnapshot: getTownSnapshot
      });
    }
    syncTownCompassUI("center");
  });
})();
