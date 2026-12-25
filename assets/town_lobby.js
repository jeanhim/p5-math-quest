/* ============================================================================
 * P5-Math-Quest 5 幅「金・木・水・火」元素連通 2D 世界地圖（assets/town_lobby.js）
 * ----------------------------------------------------------------------------
 * - 5 幅連通地圖：中央主鎮（center）＋ 東木（east/上A）＋ 南火（south/上B）
 *                 ＋ 北水（north/下A）＋ 西金（west/下B）。
 * - 純 HTML5 Canvas 2D 繪製（60fps、HiDPI 清晰、零外部圖片延遲、離線可用）。
 * - 支援三合一操控：點擊地面／建築／傳送門自動尋路、下方獨立 iPad 觸控方向掣、鍵盤 WASD / 方向鍵。
 * - 行入地圖邊界傳送門即觸發平滑轉場過圖，並附冷卻保護防止來回彈跳。
 * - 絕不直接讀寫 localStorage，所有進度與造型皆由 engine.js syncState() 傳入。
 * ============================================================================ */
(function (global) {
  "use strict";

  const WORLD_W = 960;
  const WORLD_H = 580;
  const HERO_SPEED = 235;
  const HERO_RADIUS = 18;
  const EXIT_COOLDOWN_SEC = 0.65;
  const TRANSITION_DECAY = 3.2;

  const ELEMENT_PALETTES = {
    hub: {
      accent: "#4F46E5",
      crystal: "#6366F1",
      bgTop: "#DCFCE7",
      bgMid: "#BBF7D0",
      bgBot: "#86EFAC",
      roadOuter: "#E7D5B4",
      roadInner: "#FEF3C7"
    },
    wood: {
      accent: "#059669",
      crystal: "#10B981",
      bgTop: "#D1FAE5",
      bgMid: "#A7F3D0",
      bgBot: "#6EE7B7",
      roadOuter: "#D6C3A5",
      roadInner: "#FEF3C7"
    },
    fire: {
      accent: "#EA580C",
      crystal: "#F97316",
      bgTop: "#FFEDD5",
      bgMid: "#FED7AA",
      bgBot: "#FDBA74",
      roadOuter: "#9A3412",
      roadInner: "#FDE68A"
    },
    water: {
      accent: "#0284C7",
      crystal: "#38BDF8",
      bgTop: "#E0F2FE",
      bgMid: "#BAE6FD",
      bgBot: "#7DD3FC",
      roadOuter: "#93C5FD",
      roadInner: "#F0F9FF"
    },
    metal: {
      accent: "#B45309",
      crystal: "#F59E0B",
      bgTop: "#FEF9C3",
      bgMid: "#FEF3C7",
      bgBot: "#FDE68A",
      roadOuter: "#D97706",
      roadInner: "#FFFBEB"
    }
  };

  // ---------------------------------------------------------------------------
  // 5 幅地圖完整定義
  // ---------------------------------------------------------------------------
  const MAPS = {
    center: {
      id: "center",
      name: "勇者星光小鎮",
      shortName: "中央主鎮",
      element: "hub",
      elementIcon: "🏠",
      semester: null,
      examId: null,
      defaultSpawn: { x: 480, y: 376 },
      fountain: { x: 480, y: 290, r: 38 },
      exits: [
        {
          id: "exit_north",
          dir: "north",
          toMap: "north",
          spawnX: 480,
          spawnY: 454,
          x: 410,
          y: 0,
          w: 140,
          h: 58,
          arrow: "▲",
          label: "💧 北・水之雪域（下A）",
          bg: "#E0F2FE",
          fg: "#075985",
          border: "#38BDF8",
          doorX: 480,
          doorY: 44
        },
        {
          id: "exit_south",
          dir: "south",
          toMap: "south",
          spawnX: 480,
          spawnY: 126,
          x: 410,
          y: 522,
          w: 140,
          h: 58,
          arrow: "▼",
          label: "🔥 南・火之火山（上B）",
          bg: "#FFEDD5",
          fg: "#9A3412",
          border: "#FB923C",
          doorX: 480,
          doorY: 536
        },
        {
          id: "exit_west",
          dir: "west",
          toMap: "west",
          spawnX: 832,
          spawnY: 290,
          x: 0,
          y: 235,
          w: 64,
          h: 110,
          arrow: "◀",
          label: "⚙️ 西・金（下B）",
          bg: "#FEF3C7",
          fg: "#92400E",
          border: "#F59E0B",
          doorX: 46,
          doorY: 290
        },
        {
          id: "exit_east",
          dir: "east",
          toMap: "east",
          spawnX: 128,
          spawnY: 290,
          x: 896,
          y: 235,
          w: 64,
          h: 110,
          arrow: "▶",
          label: "🌿 東・木（上A）",
          bg: "#D1FAE5",
          fg: "#065F46",
          border: "#10B981",
          doorX: 914,
          doorY: 290
        }
      ],
      landmarks: [
        {
          id: "shop",
          kind: "facility",
          name: "裝備道具商店",
          shortName: "裝備道具店",
          icon: "🎒",
          cx: 184,
          cy: 152,
          col: { x: 118, y: 96, w: 132, h: 102 },
          hitPad: { x: 102, y: 66, w: 164, h: 150 },
          doorX: 184,
          doorY: 224,
          triggerRadius: 52,
          accent: "#D97706",
          labelOffsetY: -78
        },
        {
          id: "guild",
          kind: "facility",
          name: "副任小遊戲公會",
          shortName: "副任公會",
          icon: "📜",
          cx: 776,
          cy: 152,
          col: { x: 708, y: 94, w: 136, h: 106 },
          hitPad: { x: 692, y: 64, w: 168, h: 154 },
          doorX: 776,
          doorY: 224,
          triggerRadius: 52,
          accent: "#059669",
          labelOffsetY: -82
        },
        {
          id: "clinic",
          kind: "facility",
          name: "復仇急症室",
          shortName: "復仇急症室",
          icon: "🩺",
          cx: 184,
          cy: 428,
          col: { x: 120, y: 380, w: 128, h: 98 },
          hitPad: { x: 104, y: 352, w: 160, h: 144 },
          doorX: 184,
          doorY: 358,
          triggerRadius: 52,
          accent: "#E11D48",
          labelOffsetY: 64
        },
        {
          id: "library",
          kind: "facility",
          name: "秘笈圖書館",
          shortName: "秘笈圖書館",
          icon: "🎨",
          cx: 776,
          cy: 428,
          col: { x: 706, y: 380, w: 140, h: 98 },
          hitPad: { x: 690, y: 352, w: 172, h: 144 },
          doorX: 776,
          doorY: 358,
          triggerRadius: 52,
          accent: "#0284C7",
          labelOffsetY: 64
        },
        {
          id: "npc_oliver",
          kind: "npc",
          name: "奧利導師",
          shortName: "奧利導師",
          icon: "🦉",
          cx: 568,
          cy: 294,
          doorX: 548,
          doorY: 332,
          triggerRadius: 50,
          accent: "#4F46E5",
          isNpc: true
        }
      ],
      trees: [
        { x: 64, y: 74, s: 0.95, c1: "#22C55E", c2: "#16A34A" },
        { x: 320, y: 66, s: 0.85, c1: "#4ADE80", c2: "#16A34A" },
        { x: 640, y: 66, s: 0.85, c1: "#4ADE80", c2: "#16A34A" },
        { x: 896, y: 74, s: 0.95, c1: "#22C55E", c2: "#16A34A" },
        { x: 64, y: 506, s: 0.95, c1: "#22C55E", c2: "#16A34A" },
        { x: 320, y: 514, s: 0.85, c1: "#4ADE80", c2: "#16A34A" },
        { x: 640, y: 514, s: 0.85, c1: "#4ADE80", c2: "#16A34A" },
        { x: 896, y: 506, s: 0.95, c1: "#22C55E", c2: "#16A34A" }
      ],
      flowers: [
        { x: 310, y: 186, c: "#FDE047" }, { x: 650, y: 186, c: "#F9A8D4" },
        { x: 310, y: 394, c: "#93C5FD" }, { x: 650, y: 394, c: "#FDE047" },
        { x: 382, y: 214, c: "#FFFFFF" }, { x: 580, y: 214, c: "#F9A8D4" },
        { x: 382, y: 368, c: "#FDE047" }, { x: 580, y: 368, c: "#93C5FD" }
      ]
    },

    east: {
      id: "east",
      name: "東方・翡翠啟程森林（木）",
      shortName: "東・木之森",
      element: "wood",
      elementIcon: "🌿",
      semester: "sem1_a",
      examId: "exam_sem1_a",
      defaultSpawn: { x: 128, y: 290 },
      fountain: null,
      exits: [
        {
          id: "exit_back_center",
          dir: "west",
          toMap: "center",
          spawnX: 846,
          spawnY: 290,
          x: 0,
          y: 235,
          w: 64,
          h: 110,
          arrow: "◀",
          label: "🏠 返回主鎮",
          bg: "#FEF3C7",
          fg: "#92400E",
          border: "#D97706",
          doorX: 46,
          doorY: 290
        }
      ],
      landmarks: [
        {
          id: "unit:5N1",
          kind: "unit",
          unitId: "5N1",
          name: "星際數位雷達站",
          shortName: "5N1 多位數",
          icon: "📡",
          cx: 280,
          cy: 154,
          col: { x: 222, y: 108, w: 116, h: 92 },
          hitPad: { x: 206, y: 74, w: 148, h: 150 },
          doorX: 280,
          doorY: 226,
          triggerRadius: 54,
          accent: "#059669",
          labelOffsetY: -68
        },
        {
          id: "unit:5N2",
          kind: "unit",
          unitId: "5N2",
          name: "通分魔法高塔",
          shortName: "5N2 分數加減",
          icon: "🍕",
          cx: 525,
          cy: 154,
          col: { x: 467, y: 108, w: 116, h: 92 },
          hitPad: { x: 451, y: 74, w: 148, h: 150 },
          doorX: 525,
          doorY: 226,
          triggerRadius: 54,
          accent: "#059669",
          labelOffsetY: -68
        },
        {
          id: "unit:5M1",
          kind: "unit",
          unitId: "5M1",
          name: "幾何建築師工坊",
          shortName: "5M1 面積",
          icon: "📐",
          cx: 400,
          cy: 432,
          col: { x: 342, y: 386, w: 116, h: 92 },
          hitPad: { x: 326, y: 358, w: 148, h: 146 },
          doorX: 400,
          doorY: 360,
          triggerRadius: 54,
          accent: "#059669",
          labelOffsetY: 64
        },
        {
          id: "boss:exam_sem1_a",
          kind: "boss",
          examId: "exam_sem1_a",
          zoneKey: "east",
          name: "上 A 冊知識巨像王",
          shortName: "知識巨像王",
          icon: "🗿",
          cx: 792,
          cy: 290,
          col: { x: 726, y: 230, w: 132, h: 118 },
          hitPad: { x: 690, y: 196, w: 186, h: 188 },
          doorX: 696,
          doorY: 290,
          triggerRadius: 62,
          accent: "#047857",
          labelOffsetY: -88
        }
      ],
      trees: [
        { x: 96, y: 78, s: 1.05, c1: "#10B981", c2: "#047857" },
        { x: 700, y: 76, s: 0.95, c1: "#34D399", c2: "#059669" },
        { x: 874, y: 92, s: 1.05, c1: "#10B981", c2: "#065F46" },
        { x: 108, y: 500, s: 1.0, c1: "#10B981", c2: "#047857" },
        { x: 222, y: 518, s: 0.85, c1: "#34D399", c2: "#059669" },
        { x: 660, y: 512, s: 0.95, c1: "#10B981", c2: "#059669" },
        { x: 868, y: 492, s: 1.1, c1: "#10B981", c2: "#065F46" }
      ],
      flowers: [
        { x: 190, y: 382, c: "#FEF08A" }, { x: 245, y: 410, c: "#FFFFFF" },
        { x: 625, y: 160, c: "#FDE047" }, { x: 615, y: 412, c: "#86EFAC" },
        { x: 392, y: 206, c: "#FFFFFF" }, { x: 486, y: 368, c: "#FEF08A" }
      ]
    },

    south: {
      id: "south",
      name: "南方・熾焰魔法火山（火）",
      shortName: "南・火之域",
      element: "fire",
      elementIcon: "🔥",
      semester: "sem1_b",
      examId: "exam_sem1_b",
      defaultSpawn: { x: 480, y: 126 },
      fountain: null,
      exits: [
        {
          id: "exit_back_center",
          dir: "north",
          toMap: "center",
          spawnX: 480,
          spawnY: 478,
          x: 410,
          y: 0,
          w: 140,
          h: 58,
          arrow: "▲",
          label: "🏠 返回主鎮",
          bg: "#FEF3C7",
          fg: "#92400E",
          border: "#D97706",
          doorX: 480,
          doorY: 44
        }
      ],
      landmarks: [
        {
          id: "unit:5N3",
          kind: "unit",
          unitId: "5N3",
          name: "約簡斬擊道場",
          shortName: "5N3 分數乘法",
          icon: "⚔️",
          cx: 205,
          cy: 186,
          col: { x: 147, y: 140, w: 116, h: 92 },
          hitPad: { x: 131, y: 106, w: 148, h: 150 },
          doorX: 205,
          doorY: 258,
          triggerRadius: 54,
          accent: "#EA580C",
          labelOffsetY: -68
        },
        {
          id: "unit:5A1",
          kind: "unit",
          unitId: "5A1",
          name: "代數符號煉金室",
          shortName: "5A1 代數初步",
          icon: "🧪",
          cx: 755,
          cy: 186,
          col: { x: 697, y: 140, w: 116, h: 92 },
          hitPad: { x: 681, y: 106, w: 148, h: 150 },
          doorX: 755,
          doorY: 258,
          triggerRadius: 54,
          accent: "#EA580C",
          labelOffsetY: -68
        },
        {
          id: "unit:5D1",
          kind: "unit",
          unitId: "5D1",
          name: "王國統計瞭望台",
          shortName: "5D1 棒形圖",
          icon: "📊",
          cx: 205,
          cy: 410,
          col: { x: 147, y: 364, w: 116, h: 92 },
          hitPad: { x: 131, y: 336, w: 148, h: 146 },
          doorX: 205,
          doorY: 340,
          triggerRadius: 54,
          accent: "#EA580C",
          labelOffsetY: 64
        },
        {
          id: "unit:5E1",
          kind: "unit",
          unitId: "5E1",
          name: "古今密碼神殿（彩蛋）",
          shortName: "5E1 古今數字",
          icon: "🏛️",
          cx: 755,
          cy: 410,
          col: { x: 697, y: 364, w: 116, h: 92 },
          hitPad: { x: 681, y: 336, w: 148, h: 146 },
          doorX: 755,
          doorY: 340,
          triggerRadius: 54,
          accent: "#D97706",
          labelOffsetY: 64
        },
        {
          id: "boss:exam_sem1_b",
          kind: "boss",
          examId: "exam_sem1_b",
          zoneKey: "south",
          name: "上 B 冊魔法雙頭龍王",
          shortName: "雙頭龍王",
          icon: "🐉",
          cx: 480,
          cy: 444,
          col: { x: 414, y: 388, w: 132, h: 108 },
          hitPad: { x: 396, y: 356, w: 168, h: 164 },
          doorX: 480,
          doorY: 358,
          triggerRadius: 62,
          accent: "#C2410C",
          labelOffsetY: 70
        }
      ],
      trees: [],
      flowers: []
    },

    north: {
      id: "north",
      name: "北方・冰晶星環雪域（水）",
      shortName: "北・水之雪域",
      element: "water",
      elementIcon: "💧",
      semester: "sem2_a",
      examId: "exam_sem2_a",
      defaultSpawn: { x: 480, y: 454 },
      fountain: null,
      exits: [
        {
          id: "exit_back_center",
          dir: "south",
          toMap: "center",
          spawnX: 480,
          spawnY: 100,
          x: 410,
          y: 522,
          w: 140,
          h: 58,
          arrow: "▼",
          label: "🏠 返回主鎮",
          bg: "#FEF3C7",
          fg: "#92400E",
          border: "#D97706",
          doorX: 480,
          doorY: 536
        }
      ],
      landmarks: [
        {
          id: "unit:5S1",
          kind: "unit",
          unitId: "5S1",
          name: "魔法圓規天文台",
          shortName: "5S1 圓",
          icon: "⭕",
          cx: 205,
          cy: 382,
          col: { x: 147, y: 336, w: 116, h: 92 },
          hitPad: { x: 131, y: 306, w: 148, h: 148 },
          doorX: 205,
          doorY: 314,
          triggerRadius: 54,
          accent: "#0284C7",
          labelOffsetY: 64
        },
        {
          id: "unit:5N5",
          kind: "unit",
          unitId: "5N5",
          name: "冰雪顛倒峽谷",
          shortName: "5N5 分數除法",
          icon: "➗",
          cx: 755,
          cy: 382,
          col: { x: 697, y: 336, w: 116, h: 92 },
          hitPad: { x: 681, y: 306, w: 148, h: 148 },
          doorX: 755,
          doorY: 314,
          triggerRadius: 54,
          accent: "#0284C7",
          labelOffsetY: 64
        },
        {
          id: "unit:5S2",
          kind: "unit",
          unitId: "5S2",
          name: "水晶立體迷宮",
          shortName: "5S2 立體圖形",
          icon: "🧊",
          cx: 205,
          cy: 174,
          col: { x: 147, y: 128, w: 116, h: 92 },
          hitPad: { x: 131, y: 94, w: 148, h: 150 },
          doorX: 205,
          doorY: 244,
          triggerRadius: 54,
          accent: "#0284C7",
          labelOffsetY: -68
        },
        {
          id: "unit:5E2",
          kind: "unit",
          unitId: "5E2",
          name: "歐拉結晶密室（彩蛋）",
          shortName: "5E2 歐拉公式",
          icon: "💎",
          cx: 755,
          cy: 174,
          col: { x: 697, y: 128, w: 116, h: 92 },
          hitPad: { x: 681, y: 94, w: 148, h: 150 },
          doorX: 755,
          doorY: 244,
          triggerRadius: 54,
          accent: "#0369A1",
          labelOffsetY: -68
        },
        {
          id: "boss:exam_sem2_a",
          kind: "boss",
          examId: "exam_sem2_a",
          zoneKey: "north",
          name: "下 A 冊幾何守衛王",
          shortName: "幾何守衛王",
          icon: "🧊",
          cx: 480,
          cy: 146,
          col: { x: 414, y: 90, w: 132, h: 108 },
          hitPad: { x: 396, y: 58, w: 168, h: 168 },
          doorX: 480,
          doorY: 224,
          triggerRadius: 62,
          accent: "#0369A1",
          labelOffsetY: -86
        }
      ],
      trees: [
        { x: 76, y: 80, s: 0.95, c1: "#BAE6FD", c2: "#38BDF8" },
        { x: 886, y: 80, s: 0.95, c1: "#BAE6FD", c2: "#38BDF8" },
        { x: 84, y: 500, s: 0.95, c1: "#E0F2FE", c2: "#0EA5E9" },
        { x: 880, y: 500, s: 0.95, c1: "#E0F2FE", c2: "#0EA5E9" }
      ],
      flowers: []
    },

    west: {
      id: "west",
      name: "西方・黃金齒輪聖殿（金）",
      shortName: "西・金之聖殿",
      element: "metal",
      elementIcon: "⚙️",
      semester: "sem2_b",
      examId: "exam_sem2_b",
      defaultSpawn: { x: 832, y: 290 },
      fountain: null,
      exits: [
        {
          id: "exit_back_center",
          dir: "east",
          toMap: "center",
          spawnX: 112,
          spawnY: 290,
          x: 896,
          y: 235,
          w: 64,
          h: 110,
          arrow: "▶",
          label: "🏠 返回主鎮",
          bg: "#FEF3C7",
          fg: "#92400E",
          border: "#D97706",
          doorX: 914,
          doorY: 290
        }
      ],
      landmarks: [
        {
          id: "unit:5N4",
          kind: "unit",
          unitId: "5N4",
          name: "小數星辰橋",
          shortName: "5N4 小數乘法",
          icon: "💠",
          cx: 660,
          cy: 154,
          col: { x: 602, y: 108, w: 116, h: 92 },
          hitPad: { x: 586, y: 74, w: 148, h: 150 },
          doorX: 660,
          doorY: 226,
          triggerRadius: 54,
          accent: "#B45309",
          labelOffsetY: -68
        },
        {
          id: "unit:5M2",
          kind: "unit",
          unitId: "5M2",
          name: "立方體巨石陣",
          shortName: "5M2 體積",
          icon: "📦",
          cx: 420,
          cy: 154,
          col: { x: 362, y: 108, w: 116, h: 92 },
          hitPad: { x: 346, y: 74, w: 148, h: 150 },
          doorX: 420,
          doorY: 226,
          triggerRadius: 54,
          accent: "#B45309",
          labelOffsetY: -68
        },
        {
          id: "unit:5A2",
          kind: "unit",
          unitId: "5A2",
          name: "終極天平王座",
          shortName: "5A2 簡易方程",
          icon: "⚖️",
          cx: 540,
          cy: 432,
          col: { x: 482, y: 386, w: 116, h: 92 },
          hitPad: { x: 466, y: 358, w: 148, h: 146 },
          doorX: 540,
          doorY: 360,
          triggerRadius: 54,
          accent: "#B45309",
          labelOffsetY: 64
        },
        {
          id: "boss:exam_sem2_b",
          kind: "boss",
          examId: "exam_sem2_b",
          zoneKey: "west",
          name: "下 B 冊終極方程龍王",
          shortName: "方程龍王",
          icon: "⚖️",
          cx: 168,
          cy: 290,
          col: { x: 102, y: 230, w: 132, h: 118 },
          hitPad: { x: 82, y: 196, w: 186, h: 188 },
          doorX: 264,
          doorY: 290,
          triggerRadius: 62,
          accent: "#92400E",
          labelOffsetY: -88
        }
      ],
      trees: [],
      flowers: []
    }
  };

  const MAP_ORDER = ["center", "east", "south", "north", "west"];

  // ---------------------------------------------------------------------------
  // 執行狀態
  // ---------------------------------------------------------------------------
  let canvas = null;
  let ctx = null;
  let onInteract = null;
  let onMapChange = null;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let initialized = false;
  let paused = false;
  let reducedMotion = false;

  let currentMapId = "center";
  let transitionAlpha = 0;
  let exitCooldown = 0;

  let viewW = WORLD_W;
  let viewH = WORLD_H;
  let renderScale = 1;
  let camX = 0;
  let camY = 0;

  const hero = {
    x: 480,
    y: 348,
    facing: 1,
    moving: false,
    walkPhase: 0,
    target: null,
    waypoints: [],
    pendingTrigger: null,
    pendingExit: null
  };

  const keysHeld = { up: false, down: false, left: false, right: false };
  const dpadHeld = { up: false, down: false, left: false, right: false };

  let nearbyId = null;
  let lastRipple = null;
  let dustParticles = [];
  let ambientMotes = [];
  let dustTimer = 0;

  let snap = {
    heroIcon: "🦊",
    auraIcon: "🗡️",
    auraLabel: "初心者木劍",
    level: 1,
    rankTitle: "見習小勇者",
    coins: 0,
    mistakesCount: 0,
    clearedGamesCount: 0,
    totalGamesCount: 24,
    clearedTopicsCount: 0,
    unlockedTopicsCount: 8,
    clearedExamsCount: 0,
    totalExamsCount: 2,
    bagCount: 0,
    strictMode: false,
    activeQuest: null,
    activeQuestTitle: "",
    units: {},
    zones: {}
  };

  function getCurrentMap() {
    return MAPS[currentMapId] || MAPS.center;
  }

  function initAmbientMotes() {
    ambientMotes = [];
    for (let i = 0; i < 22; i++) {
      ambientMotes.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        vx: 6 + Math.random() * 14,
        vy: -5 + Math.random() * 12,
        r: 2 + Math.random() * 2.5,
        alpha: 0.3 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function isAnyModalOpen() {
    for (const id of ["cheatSheetModal", "townFacilityModal", "teacherModal", "savePortalModal"]) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains("hidden")) return true;
    }
    return false;
  }

  function isHubVisible() {
    const hub = document.getElementById("hubView");
    return Boolean(hub && !hub.classList.contains("hidden"));
  }

  function isTypingTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || "").toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  // ---------------------------------------------------------------------------
  // 座標換算與尺寸調整
  // ---------------------------------------------------------------------------
  function resizeCanvas() {
    if (!canvas) return;
    const wrap = canvas.parentElement;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const cssW = Math.max(300, Math.round(rect.width || WORLD_W));
    const cssH = Math.max(240, Math.round(rect.height || Math.round((cssW * WORLD_H) / WORLD_W)));
    const dpr = Math.min(2, global.devicePixelRatio || 1);

    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    viewW = cssW;
    viewH = cssH;

    const fitScale = Math.min(viewW / WORLD_W, viewH / WORLD_H);
    renderScale = viewW >= 420 ? fitScale : Math.max(fitScale * 1.15, 0.45);
    updateCamera(true);
  }

  function updateCamera(instant) {
    const visibleWorldW = viewW / renderScale;
    const visibleWorldH = viewH / renderScale;
    let targetCamX = visibleWorldW >= WORLD_W
      ? (WORLD_W - visibleWorldW) / 2
      : Math.max(0, Math.min(WORLD_W - visibleWorldW, hero.x - visibleWorldW / 2));
    let targetCamY = visibleWorldH >= WORLD_H
      ? (WORLD_H - visibleWorldH) / 2
      : Math.max(0, Math.min(WORLD_H - visibleWorldH, hero.y - visibleWorldH / 2));

    if (instant) {
      camX = targetCamX;
      camY = targetCamY;
    } else {
      camX += (targetCamX - camX) * 0.14;
      camY += (targetCamY - camY) * 0.14;
    }
  }

  function clientToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / renderScale + camX,
      y: (clientY - rect.top) / renderScale + camY
    };
  }

  // ---------------------------------------------------------------------------
  // 碰撞、尋路與地圖切換
  // ---------------------------------------------------------------------------
  function collidesCircleRect(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  function isBlocked(x, y) {
    const map = getCurrentMap();
    if (x < 28 || x > WORLD_W - 28 || y < 28 || y > WORLD_H - 28) return true;
    if (map.fountain) {
      const fdx = x - map.fountain.x;
      const fdy = y - map.fountain.y;
      const rr = map.fountain.r + HERO_RADIUS - 4;
      if (fdx * fdx + fdy * fdy < rr * rr) return true;
    }
    for (const lm of map.landmarks) {
      if (lm.col && collidesCircleRect(x, y, HERO_RADIUS - 2, lm.col)) return true;
    }
    return false;
  }

  function tryMove(dx, dy) {
    if (dx !== 0 && !isBlocked(hero.x + dx, hero.y)) hero.x += dx;
    if (dy !== 0 && !isBlocked(hero.x, hero.y + dy)) hero.y += dy;
  }

  function segmentHitsFountain(ax, ay, bx, by) {
    const f = getCurrentMap().fountain;
    if (!f) return false;
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1) return false;
    let t = ((f.x - ax) * dx + (f.y - ay) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const px = ax + t * dx;
    const py = ay + t * dy;
    return Math.hypot(px - f.x, py - f.y) < f.r + HERO_RADIUS + 10;
  }

  function setWalkDestination(tx, ty, triggerId, exitObj) {
    const f = getCurrentMap().fountain;
    const pts = [];
    if (f && segmentHitsFountain(hero.x, hero.y, tx, ty)) {
      const clearance = f.r + HERO_RADIUS + 22;
      const side = hero.x >= f.x ? 1 : -1;
      pts.push({ x: f.x + side * clearance, y: f.y });
    }
    pts.push({ x: tx, y: ty });
    hero.waypoints = pts;
    hero.target = hero.waypoints.shift();
    hero.pendingTrigger = triggerId || null;
    hero.pendingExit = exitObj || null;
  }

  function switchMap(mapId, spawnX, spawnY) {
    const next = MAPS[mapId];
    if (!next) return false;
    currentMapId = mapId;
    hero.x = typeof spawnX === "number" ? spawnX : next.defaultSpawn.x;
    hero.y = typeof spawnY === "number" ? spawnY : next.defaultSpawn.y;
    hero.target = null;
    hero.waypoints = [];
    hero.pendingTrigger = null;
    hero.pendingExit = null;
    nearbyId = null;
    dustParticles = [];
    lastRipple = null;
    transitionAlpha = reducedMotion ? 0 : 0.85;
    exitCooldown = EXIT_COOLDOWN_SEC;
    keysHeld.up = keysHeld.down = keysHeld.left = keysHeld.right = false;
    dpadHeld.up = dpadHeld.down = dpadHeld.left = dpadHeld.right = false;
    updateCamera(true);
    updateOverlayHud();
    if (typeof onMapChange === "function") onMapChange(currentMapId);
    render();
    return true;
  }

  function findNearbyLandmark() {
    const map = getCurrentMap();
    let best = null;
    let bestDist = Infinity;
    for (const lm of map.landmarks) {
      const d = Math.hypot(hero.x - lm.doorX, hero.y - lm.doorY);
      if (d <= lm.triggerRadius && d < bestDist) {
        best = lm;
        bestDist = d;
      }
    }
    return best;
  }

  function findHitTarget(wx, wy) {
    const map = getCurrentMap();
    for (const ex of map.exits) {
      if (wx >= ex.x - 16 && wx <= ex.x + ex.w + 16 && wy >= ex.y - 16 && wy <= ex.y + ex.h + 16) {
        return { type: "exit", item: ex };
      }
    }
    for (const lm of map.landmarks) {
      if (lm.isNpc) {
        if (Math.hypot(wx - lm.cx, wy - lm.cy) <= 44) return { type: "landmark", item: lm };
      } else if (lm.hitPad) {
        const r = lm.hitPad;
        if (wx >= r.x && wx <= r.x + r.w && wy >= r.y && wy <= r.y + r.h) {
          return { type: "landmark", item: lm };
        }
      }
    }
    return null;
  }

  function checkEdgeExitTrigger() {
    if (exitCooldown > 0) return;
    const map = getCurrentMap();
    for (const ex of map.exits) {
      if (hero.x >= ex.x && hero.x <= ex.x + ex.w && hero.y >= ex.y && hero.y <= ex.y + ex.h) {
        switchMap(ex.toMap, ex.spawnX, ex.spawnY);
        return;
      }
    }
  }

  function updateOverlayHud() {
    const map = getCurrentMap();
    const nearby = map.landmarks.find((x) => x.id === nearbyId) || null;
    const locEl = document.getElementById("townLocationBadge");
    if (locEl) {
      locEl.textContent = nearby
        ? `${nearby.icon} ${nearby.name}`
        : `${map.elementIcon} ${map.shortName}`;
    }
    const actBtn = document.getElementById("townActionBtn");
    if (actBtn) {
      if (nearby) {
        actBtn.disabled = false;
        actBtn.classList.add("is-ready");
        if (nearby.isNpc) {
          actBtn.textContent = `💬 同${nearby.shortName}傾計`;
        } else if (nearby.kind === "boss") {
          actBtn.textContent = `👑 檢視【${nearby.shortName}】祭壇`;
        } else {
          actBtn.textContent = `⚡ 進入【${nearby.shortName}】`;
        }
      } else {
        actBtn.disabled = true;
        actBtn.classList.remove("is-ready");
        actBtn.textContent = "🚶 行近建築或邊界傳送門";
      }
    }
  }

  function update(dt) {
    elapsed += dt;
    if (exitCooldown > 0) exitCooldown = Math.max(0, exitCooldown - dt);
    if (transitionAlpha > 0) transitionAlpha = Math.max(0, transitionAlpha - dt * TRANSITION_DECAY);

    let ix = (keysHeld.right || dpadHeld.right ? 1 : 0) - (keysHeld.left || dpadHeld.left ? 1 : 0);
    let iy = (keysHeld.down || dpadHeld.down ? 1 : 0) - (keysHeld.up || dpadHeld.up ? 1 : 0);
    let movingNow = false;

    if (ix !== 0 || iy !== 0) {
      hero.target = null;
      hero.waypoints = [];
      hero.pendingTrigger = null;
      hero.pendingExit = null;
      const len = Math.hypot(ix, iy);
      if (ix !== 0) hero.facing = ix > 0 ? 1 : -1;
      tryMove((ix / len) * HERO_SPEED * dt, (iy / len) * HERO_SPEED * dt);
      movingNow = true;
    } else if (hero.target) {
      const dx = hero.target.x - hero.x;
      const dy = hero.target.y - hero.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 12) {
        if (hero.waypoints.length > 0) {
          hero.target = hero.waypoints.shift();
        } else {
          const exitObj = hero.pendingExit;
          const triggerId = hero.pendingTrigger;
          hero.target = null;
          hero.pendingTrigger = null;
          hero.pendingExit = null;
          if (exitObj) {
            switchMap(exitObj.toMap, exitObj.spawnX, exitObj.spawnY);
            return;
          }
          if (triggerId && typeof onInteract === "function") {
            nearbyId = triggerId;
            updateOverlayHud();
            onInteract(triggerId);
          }
        }
      } else {
        const step = Math.min(dist, HERO_SPEED * 1.2 * dt);
        const mx = (dx / dist) * step;
        const my = (dy / dist) * step;
        if (Math.abs(mx) > 0.2) hero.facing = mx > 0 ? 1 : -1;
        const oldX = hero.x;
        const oldY = hero.y;
        tryMove(mx, my);
        if (Math.hypot(hero.x - oldX, hero.y - oldY) < 0.4) {
          const slideDir = hero.x >= WORLD_W / 2 ? -1 : 1;
          tryMove(slideDir * HERO_SPEED * 0.9 * dt, 0);
          if (Math.hypot(hero.x - oldX, hero.y - oldY) < 0.4) {
            if (dist <= 64 && hero.pendingTrigger && typeof onInteract === "function") {
              const triggerId = hero.pendingTrigger;
              hero.target = null;
              hero.waypoints = [];
              hero.pendingTrigger = null;
              hero.pendingExit = null;
              nearbyId = triggerId;
              updateOverlayHud();
              onInteract(triggerId);
            } else {
              hero.target = null;
              hero.waypoints = [];
              hero.pendingTrigger = null;
              hero.pendingExit = null;
            }
          }
        }
        movingNow = true;
      }
    }

    checkEdgeExitTrigger();

    hero.moving = movingNow;
    if (movingNow && !reducedMotion) {
      hero.walkPhase += dt * 14;
      dustTimer += dt;
      if (dustTimer >= 0.09) {
        dustTimer = 0;
        dustParticles.push({
          x: hero.x + (Math.random() - 0.5) * 12,
          y: hero.y + 12,
          vx: (Math.random() - 0.5) * 18,
          vy: -10 - Math.random() * 14,
          r: 3.5 + Math.random() * 3,
          life: 0.42,
          maxLife: 0.42
        });
      }
    } else if (!movingNow) {
      hero.walkPhase = 0;
    }

    for (let i = dustParticles.length - 1; i >= 0; i--) {
      const p = dustParticles[i];
      p.life -= dt;
      if (p.life <= 0) dustParticles.splice(i, 1);
      else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += dt * 5;
      }
    }

    if (!reducedMotion) {
      const elType = getCurrentMap().element;
      for (const m of ambientMotes) {
        if (elType === "fire") {
          m.x += Math.sin(elapsed * 2 + m.phase) * 14 * dt;
          m.y -= (24 + m.r * 5) * dt;
        } else if (elType === "water") {
          m.x += Math.sin(elapsed * 1.4 + m.phase) * 14 * dt;
          m.y += (18 + m.r * 4) * dt;
        } else {
          m.x += m.vx * dt;
          m.y += (m.vy + Math.sin(elapsed * 1.5 + m.phase) * 7) * dt;
        }
        if (m.x > WORLD_W + 10) m.x = -10;
        if (m.x < -10) m.x = WORLD_W + 10;
        if (m.y < -10) m.y = WORLD_H + 10;
        if (m.y > WORLD_H + 10) m.y = -10;
      }
    }

    if (lastRipple) {
      lastRipple.t += dt;
      if (lastRipple.t >= 0.55) lastRipple = null;
    }

    const near = findNearbyLandmark();
    const newNearId = near ? near.id : null;
    if (newNearId !== nearbyId) {
      nearbyId = newNearId;
      updateOverlayHud();
    }

    updateCamera(false);
  }

  // ---------------------------------------------------------------------------
  // 繪本 2D 元素地貌與建築繪製
  // ---------------------------------------------------------------------------
  function roundRect(c, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function drawPillBadge(c, cx, cy, text, bg, fg, border) {
    c.save();
    c.font = '900 11px "Noto Sans TC", "PingFang HK", sans-serif';
    const tw = c.measureText(text).width;
    const pw = tw + 16;
    const ph = 20;
    roundRect(c, cx - pw / 2, cy - ph / 2, pw, ph, 10);
    c.fillStyle = bg;
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = border;
    c.stroke();
    c.fillStyle = fg;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, cx, cy + 0.5);
    c.restore();
  }

  function drawRotatingGear(c, gx, gy, r, color) {
    c.save();
    c.translate(gx, gy);
    c.rotate(reducedMotion ? 0 : elapsed * 0.45);
    c.fillStyle = color;
    c.strokeStyle = "#B45309";
    c.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      c.save();
      c.rotate((i * Math.PI) / 4);
      c.fillRect(-6, -r - 7, 12, 12);
      c.restore();
    }
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = "#FEF9C3";
    c.beginPath();
    c.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.restore();
  }

  function drawBackground(c, map) {
    const pal = ELEMENT_PALETTES[map.element] || ELEMENT_PALETTES.hub;
    const g = c.createLinearGradient(0, 0, 0, WORLD_H);
    g.addColorStop(0, pal.bgTop);
    g.addColorStop(0.5, pal.bgMid);
    g.addColorStop(1, pal.bgBot);
    c.fillStyle = g;
    c.fillRect(0, 0, WORLD_W, WORLD_H);

    // 專屬地形裝飾
    if (map.element === "fire") {
      c.fillStyle = "rgba(239, 68, 68, 0.35)";
      c.beginPath();
      c.ellipse(54, 110, 62, 48, 0.3, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(906, 480, 68, 52, -0.3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(250, 204, 21, 0.55)";
      c.beginPath();
      c.ellipse(54, 110, 32, 22, 0.3, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(906, 480, 36, 24, -0.3, 0, Math.PI * 2);
      c.fill();
    } else if (map.element === "water") {
      c.fillStyle = "rgba(255, 255, 255, 0.55)";
      c.beginPath();
      c.ellipse(76, 290, 56, 120, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(884, 290, 56, 120, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#FFFFFF";
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(76, 290, 38, 86, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(884, 290, 38, 86, 0, 0, Math.PI * 2);
      c.stroke();
    } else if (map.element === "metal") {
      drawRotatingGear(c, 82, 84, 34, "rgba(251, 191, 36, 0.55)");
      drawRotatingGear(c, 82, 496, 30, "rgba(245, 158, 11, 0.45)");
      drawRotatingGear(c, 878, 84, 28, "rgba(245, 158, 11, 0.45)");
      drawRotatingGear(c, 878, 496, 32, "rgba(251, 191, 36, 0.55)");
    } else {
      c.fillStyle = "rgba(16, 185, 129, 0.13)";
      for (const [px, py, rx, ry] of [[180, 290, 88, 40], [780, 290, 88, 40], [480, 120, 72, 34], [480, 460, 72, 34]]) {
        c.beginPath();
        c.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
      }
    }

    // 道路網絡
    c.save();
    c.strokeStyle = pal.roadOuter;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.lineWidth = 54;
    c.beginPath();
    if (map.id === "center") {
      c.moveTo(480, 20);
      c.lineTo(480, 560);
      c.moveTo(20, 290);
      c.lineTo(940, 290);
      c.moveTo(184, 210);
      c.lineTo(184, 370);
      c.moveTo(776, 210);
      c.lineTo(776, 370);
    } else if (map.id === "east") {
      c.moveTo(20, 290);
      c.lineTo(720, 290);
      c.moveTo(280, 224);
      c.lineTo(280, 290);
      c.moveTo(525, 224);
      c.lineTo(525, 290);
      c.moveTo(400, 290);
      c.lineTo(400, 362);
    } else if (map.id === "west") {
      c.moveTo(940, 290);
      c.lineTo(240, 290);
      c.moveTo(660, 224);
      c.lineTo(660, 290);
      c.moveTo(420, 224);
      c.lineTo(420, 290);
      c.moveTo(540, 290);
      c.lineTo(540, 362);
    } else if (map.id === "south") {
      c.moveTo(480, 20);
      c.lineTo(480, 368);
      c.moveTo(205, 290);
      c.lineTo(755, 290);
      c.moveTo(205, 240);
      c.lineTo(205, 344);
      c.moveTo(755, 240);
      c.lineTo(755, 344);
    } else if (map.id === "north") {
      c.moveTo(480, 560);
      c.lineTo(480, 212);
      c.moveTo(205, 290);
      c.lineTo(755, 290);
      c.moveTo(205, 240);
      c.lineTo(205, 326);
      c.moveTo(755, 240);
      c.lineTo(755, 326);
    }
    c.stroke();

    c.strokeStyle = pal.roadInner;
    c.lineWidth = 42;
    c.stroke();

    if (map.fountain) {
      c.beginPath();
      c.arc(480, 290, 96, 0, Math.PI * 2);
      c.fillStyle = pal.roadOuter;
      c.fill();
      c.beginPath();
      c.arc(480, 290, 88, 0, Math.PI * 2);
      c.fillStyle = "#FEF9C3";
      c.fill();
      c.strokeStyle = "#FDE68A";
      c.lineWidth = 4;
      c.setLineDash([12, 8]);
      c.beginPath();
      c.arc(480, 290, 74, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
    c.restore();

    for (const f of map.flowers || []) {
      c.save();
      c.fillStyle = f.c;
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5;
        c.beginPath();
        c.arc(f.x + Math.cos(ang) * 4, f.y + Math.sin(ang) * 4, 3, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#F59E0B";
      c.beginPath();
      c.arc(f.x, f.y, 2.2, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  function drawTree(c, t) {
    c.save();
    c.fillStyle = "rgba(15, 23, 42, 0.14)";
    c.beginPath();
    c.ellipse(t.x, t.y + 18 * t.s, 26 * t.s, 10 * t.s, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#92400E";
    roundRect(c, t.x - 6 * t.s, t.y - 2 * t.s, 12 * t.s, 22 * t.s, 4);
    c.fill();
    c.fillStyle = t.c2;
    c.beginPath();
    c.arc(t.x - 14 * t.s, t.y - 10 * t.s, 18 * t.s, 0, Math.PI * 2);
    c.arc(t.x + 14 * t.s, t.y - 10 * t.s, 18 * t.s, 0, Math.PI * 2);
    c.arc(t.x, t.y - 24 * t.s, 22 * t.s, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = t.c1;
    c.beginPath();
    c.arc(t.x - 6 * t.s, t.y - 22 * t.s, 16 * t.s, 0, Math.PI * 2);
    c.arc(t.x + 9 * t.s, t.y - 17 * t.s, 13 * t.s, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawFountain(c, f) {
    c.save();
    const { x, y, r } = f;
    c.fillStyle = "rgba(15, 23, 42, 0.16)";
    c.beginPath();
    c.ellipse(x, y + 8, r + 6, r - 6, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#E2E8F0";
    c.strokeStyle = "#94A3B8";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = "#38BDF8";
    c.beginPath();
    c.arc(x, y, r - 7, 0, Math.PI * 2);
    c.fill();
    const rip = reducedMotion ? 0.5 : (elapsed * 0.9) % 1;
    c.strokeStyle = `rgba(224, 242, 254, ${(1 - rip) * 0.9})`;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(x, y, 8 + rip * (r - 17), 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = "#FDE047";
    c.beginPath();
    c.arc(x, y - 4, 8, 0, Math.PI * 2);
    c.fill();

    // 廣場四周 4 顆屬性進度水晶（東木、南火、北水、西金）
    const gems = [
      { key: "north", dx: 0, dy: -56, color: "#38BDF8", icon: "💧" },
      { key: "south", dx: 0, dy: 56, color: "#F97316", icon: "🔥" },
      { key: "west", dx: -56, dy: 0, color: "#F59E0B", icon: "⚙️" },
      { key: "east", dx: 56, dy: 0, color: "#10B981", icon: "🌿" }
    ];
    for (const gm of gems) {
      const z = snap.zones && snap.zones[gm.key];
      const lit = Boolean(z && z.bossCleared);
      const half = Boolean(z && z.litCrystals > 0);
      c.save();
      c.fillStyle = lit ? gm.color : half ? "#FFFFFF" : "rgba(226, 232, 240, 0.8)";
      c.strokeStyle = gm.color;
      c.lineWidth = lit ? 3 : 2;
      c.beginPath();
      c.arc(x + gm.dx, y + gm.dy, 11, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.font = '12px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(lit ? "👑" : gm.icon, x + gm.dx, y + gm.dy + 0.5);
      c.restore();
    }

    c.restore();
  }

  function drawExitGateway(c, ex) {
    const pulse = reducedMotion ? 0 : Math.sin(elapsed * 4.5) * 4;
    c.save();
    // 發光地毯區域
    roundRect(c, ex.x + 2, ex.y + 2, ex.w - 4, ex.h - 4, 16);
    c.fillStyle = ex.bg;
    c.globalAlpha = 0.82;
    c.fill();
    c.globalAlpha = 1;
    c.strokeStyle = ex.border;
    c.lineWidth = 3;
    c.setLineDash([8, 6]);
    c.stroke();
    c.setLineDash([]);

    // 指向箭頭與路牌
    const cx = ex.x + ex.w / 2;
    const cy = ex.y + ex.h / 2;
    let ax = cx;
    let ay = cy;
    let lx = cx;
    let ly = cy;
    if (ex.dir === "north") {
      ay = ex.y + 18 - pulse * 0.4;
      ly = ex.y + 44;
    } else if (ex.dir === "south") {
      ay = ex.y + ex.h - 16 + pulse * 0.4;
      ly = ex.y + 18;
    } else if (ex.dir === "west") {
      ax = ex.x + 28 - pulse * 0.4;
      lx = ex.x + 62;
      ly = ex.y - 18;
    } else if (ex.dir === "east") {
      ax = ex.x + ex.w - 28 + pulse * 0.4;
      lx = ex.x + ex.w - 62;
      ly = ex.y - 18;
    }

    c.fillStyle = ex.fg;
    c.font = '900 18px "Noto Sans TC", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(ex.arrow, ax, ay);
    drawPillBadge(c, lx, ly, ex.label, ex.bg, ex.fg, ex.border);
    c.restore();
  }

  function drawDoorRing(c, lm, isNear) {
    c.save();
    const pulse = reducedMotion ? 0 : Math.sin(elapsed * 5) * 3;
    c.beginPath();
    c.ellipse(lm.doorX, lm.doorY, (isNear ? 28 : 20) + pulse * 0.6, (isNear ? 13 : 9) + pulse * 0.3, 0, 0, Math.PI * 2);
    c.fillStyle = isNear ? "rgba(250, 204, 21, 0.45)" : "rgba(255, 255, 255, 0.5)";
    c.fill();
    c.strokeStyle = isNear ? "#F59E0B" : lm.accent;
    c.lineWidth = isNear ? 3.5 : 2;
    c.stroke();
    c.restore();
  }

  function getFacilityBadge(lm) {
    if (lm.id === "shop") return { text: `補給 ${snap.bagCount || 0} 件`, bg: "#FEF3C7", fg: "#92400E", border: "#FBBF24", alert: false };
    if (lm.id === "guild") return { text: `小遊戲 ${snap.clearedGamesCount || 0}/${snap.totalGamesCount || 24}`, bg: "#D1FAE5", fg: "#065F46", border: "#34D399", alert: false };
    if (lm.id === "clinic") {
      const mc = snap.mistakesCount || 0;
      return mc > 0
        ? { text: `🔥 ${mc} 隻通緝`, bg: "#FFE4E6", fg: "#9F1239", border: "#FB7185", alert: true }
        : { text: "✨ 清零啦", bg: "#DCFCE7", fg: "#166534", border: "#4ADE80", alert: false };
    }
    if (lm.id === "library") return { text: `${snap.unlockedTopicsCount || 8} 份秘笈`, bg: "#E0F2FE", fg: "#075985", border: "#38BDF8", alert: false };
    return null;
  }

  function drawFacility(c, b) {
    const isNear = nearbyId === b.id;
    drawDoorRing(c, b, isNear);
    c.save();
    c.fillStyle = "rgba(15, 23, 42, 0.16)";
    c.beginPath();
    c.ellipse(b.cx, b.cy + 44, 68, 17, 0, 0, Math.PI * 2);
    c.fill();

    if (b.id === "shop") {
      c.fillStyle = "#FFFBEB";
      c.strokeStyle = "#B45309";
      c.lineWidth = 3;
      roundRect(c, b.cx - 56, b.cy - 10, 112, 58, 10);
      c.fill();
      c.stroke();
      const sw = 128 / 6;
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 === 0 ? "#F43F5E" : "#FFFBEB";
        roundRect(c, b.cx - 64 + i * sw, b.cy - 38, sw + 1, 32, 6);
        c.fill();
      }
      c.strokeStyle = "#9F1239";
      c.lineWidth = 2.5;
      roundRect(c, b.cx - 64, b.cy - 38, 128, 32, 8);
      c.stroke();
      c.fillStyle = "#92400E";
      roundRect(c, b.cx - 16, b.cy + 14, 32, 34, 6);
      c.fill();
      c.fillStyle = "#FEF08A";
      roundRect(c, b.cx - 46, b.cy + 8, 22, 18, 4);
      c.fill();
      roundRect(c, b.cx + 24, b.cy + 8, 22, 18, 4);
      c.fill();
      c.font = '26px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("🎒", b.cx, b.cy - 21);
    } else if (b.id === "guild") {
      c.fillStyle = "#78716C";
      roundRect(c, b.cx + 30, b.cy - 58, 16, 30, 4);
      c.fill();
      if (!reducedMotion) {
        const sp = (elapsed * 0.65) % 1;
        c.fillStyle = `rgba(255, 255, 255, ${(1 - sp) * 0.7})`;
        c.beginPath();
        c.arc(b.cx + 38 + sp * 12, b.cy - 64 - sp * 20, 6 + sp * 5, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#ECFDF5";
      c.strokeStyle = "#047857";
      c.lineWidth = 3;
      roundRect(c, b.cx - 58, b.cy - 10, 116, 60, 10);
      c.fill();
      c.stroke();
      c.fillStyle = "#10B981";
      c.strokeStyle = "#065F46";
      c.beginPath();
      c.moveTo(b.cx - 70, b.cy - 4);
      c.lineTo(b.cx, b.cy - 52);
      c.lineTo(b.cx + 70, b.cy - 4);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#78350F";
      roundRect(c, b.cx - 17, b.cy + 14, 34, 36, 10);
      c.fill();
      c.font = '26px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("📜", b.cx, b.cy - 20);
    } else if (b.id === "clinic") {
      c.fillStyle = "#FFF1F2";
      c.strokeStyle = "#E11D48";
      c.lineWidth = 3;
      roundRect(c, b.cx - 54, b.cy - 14, 108, 60, 12);
      c.fill();
      c.stroke();
      c.fillStyle = "#FB7185";
      c.beginPath();
      c.moveTo(b.cx - 64, b.cy - 12);
      c.lineTo(b.cx, b.cy - 50);
      c.lineTo(b.cx + 64, b.cy - 12);
      c.closePath();
      c.fill();
      c.strokeStyle = "#9F1239";
      c.stroke();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(b.cx, b.cy - 22, 13, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#E11D48";
      c.fillRect(b.cx - 4, b.cy - 30, 8, 16);
      c.fillRect(b.cx - 8, b.cy - 26, 16, 8);
      c.font = '26px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("🩺", b.cx, b.cy + 20);
    } else if (b.id === "library") {
      c.fillStyle = "#E0F2FE";
      c.strokeStyle = "#0369A1";
      c.lineWidth = 3;
      roundRect(c, b.cx - 62, b.cy - 12, 124, 58, 12);
      c.fill();
      c.stroke();
      c.fillStyle = "#0284C7";
      c.beginPath();
      c.arc(b.cx, b.cy - 12, 44, Math.PI, 0, false);
      c.closePath();
      c.fill();
      c.strokeStyle = "#075985";
      c.stroke();
      c.fillStyle = "#FDE047";
      c.beginPath();
      c.arc(b.cx, b.cy - 58, 6.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FFFFFF";
      for (const ox of [-42, -20, 20, 42]) {
        roundRect(c, b.cx + ox - 3.5, b.cy - 8, 7, 48, 3);
        c.fill();
      }
      c.font = '26px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("🎨", b.cx, b.cy + 16);
    }

    const titleY = b.cy + b.labelOffsetY;
    drawPillBadge(c, b.cx, titleY, `${b.icon} ${b.shortName}`, isNear ? "#1E293B" : "#FFFFFF", isNear ? "#FDE047" : "#0F172A", isNear ? "#F59E0B" : b.accent);
    const badge = getFacilityBadge(b);
    if (badge) {
      drawPillBadge(c, b.cx, titleY + 23, badge.text, badge.bg, badge.fg, badge.border);
      if (badge.alert && !reducedMotion) {
        const bounce = Math.abs(Math.sin(elapsed * 5)) * 7;
        c.fillStyle = "#E11D48";
        c.strokeStyle = "#FFFFFF";
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(b.cx + 56, b.cy - 30 - bounce, 11, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = "#FFFFFF";
        c.font = '900 13px "Noto Sans TC", sans-serif';
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("!", b.cx + 56, b.cy - 29.5 - bounce);
      }
    }
    c.restore();
  }

  function drawUnitShrine(c, lm) {
    const info = (snap.units && snap.units[lm.unitId]) || {};
    const unlocked = Boolean(info.unlocked);
    const stars = Number(info.stars) || 0;
    const isNear = nearbyId === lm.id;
    const pal = ELEMENT_PALETTES[getCurrentMap().element] || ELEMENT_PALETTES.hub;
    drawDoorRing(c, lm, isNear);

    c.save();
    c.fillStyle = "rgba(15, 23, 42, 0.16)";
    c.beginPath();
    c.ellipse(lm.cx, lm.cy + 40, 56, 15, 0, 0, Math.PI * 2);
    c.fill();

    // 底座與牆身
    c.fillStyle = unlocked ? "#FFFFFF" : "#E2E8F0";
    c.strokeStyle = unlocked ? lm.accent : "#64748B";
    c.lineWidth = 3;
    roundRect(c, lm.cx - 48, lm.cy - 10, 96, 52, 12);
    c.fill();
    c.stroke();

    // 尖頂屋簷
    c.fillStyle = unlocked ? lm.accent : "#94A3B8";
    c.strokeStyle = unlocked ? "#0F172A" : "#475569";
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(lm.cx - 60, lm.cy - 6);
    c.lineTo(lm.cx, lm.cy - 44);
    c.lineTo(lm.cx + 60, lm.cy - 6);
    c.closePath();
    c.fill();
    c.stroke();

    // 圖示
    c.font = '28px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.globalAlpha = unlocked ? 1 : 0.55;
    c.fillText(lm.icon, lm.cx, lm.cy + 16);
    c.globalAlpha = 1;

    // 狀態徽章
    const titleY = lm.cy + lm.labelOffsetY;
    drawPillBadge(c, lm.cx, titleY, lm.shortName, isNear ? "#1E293B" : "#FFFFFF", isNear ? "#FDE047" : "#0F172A", isNear ? "#F59E0B" : lm.accent);

    if (!unlocked) {
      drawPillBadge(c, lm.cx, titleY + 23, "🔒 籌備中", "#F1F5F9", "#475569", "#94A3B8");
    } else {
      const starStr = "★".repeat(stars) + "☆".repeat(3 - stars);
      drawPillBadge(c, lm.cx, titleY + 23, stars > 0 ? `${starStr} 變題` : `${starStr} 挑戰`, stars > 0 ? "#FEF3C7" : "#ECFDF5", stars > 0 ? "#92400E" : "#065F46", stars > 0 ? "#F59E0B" : pal.crystal);
    }

    if (unlocked && Number(info.buffLevel) > 0) {
      drawPillBadge(c, lm.cx + 42, lm.cy - 34, `Buff Lv.${info.buffLevel}`, "#DCFCE7", "#065F46", "#10B981");
    }

    c.restore();
  }

  function drawBossAltar(c, lm) {
    const z = (snap.zones && snap.zones[lm.zoneKey]) || { litCrystals: 0, totalCrystals: 3, allLit: false, hasExam: false, bossCleared: false };
    const isNear = nearbyId === lm.id;
    const pal = ELEMENT_PALETTES[getCurrentMap().element] || ELEMENT_PALETTES.hub;
    drawDoorRing(c, lm, isNear);

    c.save();
    // 光環祭壇底座
    c.fillStyle = "rgba(15, 23, 42, 0.2)";
    c.beginPath();
    c.ellipse(lm.cx, lm.cy + 46, 78, 22, 0, 0, Math.PI * 2);
    c.fill();

    // 回転封印陣
    c.save();
    c.translate(lm.cx, lm.cy + 8);
    c.rotate(reducedMotion ? 0 : elapsed * (z.allLit ? 0.9 : 0.35));
    c.strokeStyle = z.allLit ? "#FDE047" : pal.crystal;
    c.lineWidth = z.allLit ? 4 : 2.5;
    c.setLineDash([12, 8]);
    c.beginPath();
    c.arc(0, 0, 56, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.restore();

    // 石殿主體
    c.fillStyle = z.hasExam ? "#FFFBEB" : "#E2E8F0";
    c.strokeStyle = z.hasExam ? pal.accent : "#64748B";
    c.lineWidth = 4;
    roundRect(c, lm.cx - 56, lm.cy - 34, 112, 80, 18);
    c.fill();
    c.stroke();

    // 雙火把／水晶柱
    const flick = reducedMotion ? 0 : Math.sin(elapsed * 10) * 2;
    for (const ox of [-48, 48]) {
      c.fillStyle = z.allLit ? "#FACC15" : pal.crystal;
      c.beginPath();
      c.arc(lm.cx + ox, lm.cy - 40 + flick * 0.4, 8, 0, Math.PI * 2);
      c.fill();
    }

    // BOSS 圖示
    c.font = '38px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.globalAlpha = z.hasExam ? 1 : 0.55;
    c.fillText(lm.icon, lm.cx, lm.cy + 2);
    c.globalAlpha = 1;

    // 3 顆屬性封印水晶
    for (let i = 0; i < 3; i++) {
      const gx = lm.cx + (i - 1) * 26;
      const gy = lm.cy + 34;
      const isLit = i < (z.litCrystals || 0);
      c.beginPath();
      c.moveTo(gx, gy - 9);
      c.lineTo(gx + 7, gy);
      c.lineTo(gx, gy + 9);
      c.lineTo(gx - 7, gy);
      c.closePath();
      c.fillStyle = isLit ? pal.crystal : "rgba(148, 163, 184, 0.35)";
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = isLit ? "#FFFFFF" : "#64748B";
      c.stroke();
    }

    const titleY = lm.cy + lm.labelOffsetY;
    drawPillBadge(c, lm.cx, titleY, `👑 ${lm.shortName}`, isNear ? "#1E293B" : "#FFFFFF", isNear ? "#FDE047" : "#0F172A", isNear ? "#F59E0B" : pal.accent);
    let statusText = `水晶 ${z.litCrystals || 0}/3`;
    let sBg = "#F1F5F9", sFg = "#475569", sBd = "#94A3B8";
    if (!z.hasExam) {
      statusText = `🔒 籌備中 (${z.litCrystals || 0}/3)`;
    } else if (z.bossCleared) {
      statusText = `👑 已攻略 (${z.litCrystals || 0}/3)`;
      sBg = "#FEF3C7"; sFg = "#92400E"; sBd = "#F59E0B";
    } else if (z.allLit) {
      statusText = "⚔️ 已解封可挑戰";
      sBg = "#DCFCE7"; sFg = "#065F46"; sBd = "#10B981";
    } else if (snap.strictMode) {
      statusText = `🔒 封印中 ${z.litCrystals || 0}/3`;
      sBg = "#FFE4E6"; sFg = "#9F1239"; sBd = "#FB7185";
    } else {
      statusText = `🔓 自由挑戰 ${z.litCrystals || 0}/3`;
      sBg = "#FFEDD5"; sFg = "#9A3412"; sBd = "#FB923C";
    }
    drawPillBadge(c, lm.cx, titleY + 23, statusText, sBg, sFg, sBd);
    c.restore();
  }

  function drawNpcOliver(c, n) {
    const isNear = nearbyId === n.id;
    const bob = reducedMotion ? 0 : Math.sin(elapsed * 3.4) * 3;
    c.save();
    if (isNear) {
      c.beginPath();
      c.ellipse(n.cx, n.cy + 20, 26, 10, 0, 0, Math.PI * 2);
      c.fillStyle = "rgba(250, 204, 21, 0.45)";
      c.fill();
      c.strokeStyle = "#F59E0B";
      c.lineWidth = 3;
      c.stroke();
    }
    c.fillStyle = "rgba(15, 23, 42, 0.16)";
    c.beginPath();
    c.ellipse(n.cx, n.cy + 18, 16, 6, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#4F46E5";
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(n.cx, n.cy + bob, 18, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.font = '24px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("🦉", n.cx, n.cy + bob + 1);
    const bY = n.cy - 30 + bob * 1.1;
    roundRect(c, n.cx - 12, bY - 12, 24, 20, 8);
    c.fillStyle = "#FEF08A";
    c.fill();
    c.strokeStyle = "#D97706";
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = "#92400E";
    c.font = '900 12px "Noto Sans TC", sans-serif';
    c.fillText("?", n.cx, bY - 1.5);
    drawPillBadge(c, n.cx, n.cy + 36, "🦉 奧利導師", isNear ? "#1E293B" : "#EEF2FF", isNear ? "#FDE047" : "#3730A3", "#6366F1");
    c.restore();
  }

  function drawHero(c) {
    const bob = hero.moving && !reducedMotion ? Math.abs(Math.sin(hero.walkPhase)) * 7 : Math.sin(elapsed * 2.5) * 1.6;
    const legSwing = hero.moving && !reducedMotion ? Math.sin(hero.walkPhase) * 6 : 0;
    c.save();
    c.translate(hero.x, hero.y);
    c.fillStyle = "rgba(15, 23, 42, 0.24)";
    c.beginPath();
    c.ellipse(0, 16, Math.max(12, 18 - bob * 0.6), 7, 0, 0, Math.PI * 2);
    c.fill();
    if (snap.auraIcon && snap.auraIcon !== "🗡️") {
      c.strokeStyle = "rgba(250, 204, 21, 0.78)";
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(0, 15, 23, 9, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = "#1E293B";
    c.beginPath();
    c.ellipse(-6 + legSwing * 0.4, 13 - bob * 0.25, 5, 3.5, 0, 0, Math.PI * 2);
    c.ellipse(6 - legSwing * 0.4, 13 - bob * 0.25, 5, 3.5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#4F46E5";
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 2.5;
    roundRect(c, -13, -4 - bob, 26, 19, 9);
    c.fill();
    c.stroke();
    c.fillStyle = "#FEF3C7";
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(0, -14 - bob, 20, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.save();
    c.scale(hero.facing, 1);
    c.font = '26px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(snap.heroIcon || "🦊", 0, -13 - bob);
    c.restore();
    c.font = '18px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(snap.auraIcon || "🗡️", hero.facing * 23, -6 - bob + Math.sin(elapsed * 4) * 2);
    drawPillBadge(c, 0, -44 - bob, `Lv.${snap.level || 1}`, "#FACC15", "#0F172A", "#FFFFFF");
    c.restore();
  }

  function render() {
    if (!ctx || !canvas) return;
    const map = getCurrentMap();
    const pal = ELEMENT_PALETTES[map.element] || ELEMENT_PALETTES.hub;
    const dpr = Math.min(2, global.devicePixelRatio || 1);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.fillStyle = pal.bgTop;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.scale(renderScale, renderScale);
    ctx.translate(-camX, -camY);

    drawBackground(ctx, map);
    for (const ex of map.exits) drawExitGateway(ctx, ex);

    if (lastRipple) {
      const p = lastRipple.t / 0.55;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(lastRipple.x, lastRipple.y, 10 + p * 26, 5 + p * 13, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(245, 158, 11, ${1 - p})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    for (const p of dustParticles) {
      ctx.fillStyle = `rgba(255, 251, 235, ${(p.life / p.maxLife) * 0.85})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const drawQueue = [];
    for (const t of map.trees || []) drawQueue.push({ y: t.y + 16, fn: () => drawTree(ctx, t) });
    if (map.fountain) drawQueue.push({ y: map.fountain.y + 10, fn: () => drawFountain(ctx, map.fountain) });
    for (const lm of map.landmarks) {
      if (lm.kind === "npc") drawQueue.push({ y: lm.cy + 14, fn: () => drawNpcOliver(ctx, lm) });
      else if (lm.kind === "unit") drawQueue.push({ y: lm.cy + 40, fn: () => drawUnitShrine(ctx, lm) });
      else if (lm.kind === "boss") drawQueue.push({ y: lm.cy + 44, fn: () => drawBossAltar(ctx, lm) });
      else drawQueue.push({ y: lm.cy + 42, fn: () => drawFacility(ctx, lm) });
    }
    drawQueue.push({ y: hero.y + 14, fn: () => drawHero(ctx) });
    drawQueue.sort((a, b) => a.y - b.y);
    for (const item of drawQueue) item.fn();

    if (!reducedMotion) {
      const moteColor = map.element === "fire" ? "#FB923C" : map.element === "water" ? "#FFFFFF" : map.element === "metal" ? "#FDE047" : map.element === "wood" ? "#4ADE80" : "#FEF08A";
      for (const m of ambientMotes) {
        ctx.fillStyle = moteColor;
        ctx.globalAlpha = m.alpha;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    if (transitionAlpha > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${transitionAlpha})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    ctx.restore();
  }

  function loop(ts) {
    if (paused) {
      rafId = null;
      return;
    }
    if (!isHubVisible() || document.hidden) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------------------------
  // 輸入事件綁定
  // ---------------------------------------------------------------------------
  function bindEvents() {
    canvas.addEventListener("pointerdown", (e) => {
      if (paused || isAnyModalOpen()) return;
      const pt = clientToWorld(e.clientX, e.clientY);
      const wx = Math.max(32, Math.min(WORLD_W - 32, pt.x));
      const wy = Math.max(32, Math.min(WORLD_H - 32, pt.y));
      lastRipple = { x: wx, y: wy, t: 0 };

      const hit = findHitTarget(wx, wy);
      if (hit && hit.type === "exit") {
        setWalkDestination(hit.item.doorX, hit.item.doorY, null, hit.item);
      } else if (hit && hit.type === "landmark") {
        const lm = hit.item;
        const dist = Math.hypot(hero.x - lm.doorX, hero.y - lm.doorY);
        if (dist <= lm.triggerRadius && typeof onInteract === "function") {
          nearbyId = lm.id;
          updateOverlayHud();
          onInteract(lm.id);
        } else {
          setWalkDestination(lm.doorX, lm.doorY, lm.id, null);
        }
      } else {
        setWalkDestination(wx, wy, null, null);
      }
    });

    global.addEventListener("keydown", (e) => {
      if (paused || !isHubVisible() || isAnyModalOpen() || isTypingTarget(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") { keysHeld.up = true; e.preventDefault(); }
      else if (k === "arrowdown" || k === "s") { keysHeld.down = true; e.preventDefault(); }
      else if (k === "arrowleft" || k === "a") { keysHeld.left = true; e.preventDefault(); }
      else if (k === "arrowright" || k === "d") { keysHeld.right = true; e.preventDefault(); }
      else if ((k === " " || k === "enter") && nearbyId) {
        e.preventDefault();
        triggerNearby();
      }
    });

    global.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") keysHeld.up = false;
      else if (k === "arrowdown" || k === "s") keysHeld.down = false;
      else if (k === "arrowleft" || k === "a") keysHeld.left = false;
      else if (k === "arrowright" || k === "d") keysHeld.right = false;
    });

    document.querySelectorAll("[data-town-dir]").forEach((btn) => {
      const dir = btn.getAttribute("data-town-dir");
      const release = () => {
        if (dir) dpadHeld[dir] = false;
        btn.classList.remove("is-pressed");
      };
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (dir) dpadHeld[dir] = true;
        btn.classList.add("is-pressed");
      });
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("pointerleave", release);
    });

    global.addEventListener("resize", () => {
      resizeCanvas();
      render();
    });
  }

  // ---------------------------------------------------------------------------
  // 對外 API
  // ---------------------------------------------------------------------------
  function init(options) {
    const opts = options || {};
    canvas = document.getElementById(opts.canvasId || "rpgTownCanvas");
    if (!canvas) return false;
    ctx = canvas.getContext("2d");
    onInteract = typeof opts.onInteract === "function" ? opts.onInteract : null;
    onMapChange = typeof opts.onMapChange === "function" ? opts.onMapChange : null;
    reducedMotion = Boolean(
      global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    if (!initialized) {
      initAmbientMotes();
      bindEvents();
      initialized = true;
    }

    if (typeof opts.getSnapshot === "function") {
      const s = opts.getSnapshot();
      if (s) syncState(s);
    }

    resizeCanvas();
    updateOverlayHud();
    if (typeof onMapChange === "function") onMapChange(currentMapId);
    paused = false;
    lastTs = 0;
    render();
    if (rafId === null) rafId = requestAnimationFrame(loop);
    return true;
  }

  function syncState(newSnap) {
    if (!newSnap || typeof newSnap !== "object") return;
    snap = Object.assign({}, snap, newSnap);
    if (initialized && !paused) {
      updateOverlayHud();
      render();
    }
  }

  function pause() {
    paused = true;
    keysHeld.up = keysHeld.down = keysHeld.left = keysHeld.right = false;
    dpadHeld.up = dpadHeld.down = dpadHeld.left = dpadHeld.right = false;
    hero.target = null;
    hero.waypoints = [];
    hero.pendingTrigger = null;
    hero.pendingExit = null;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function resume() {
    if (!initialized) return;
    paused = false;
    lastTs = 0;
    resizeCanvas();
    updateOverlayHud();
    if (typeof onMapChange === "function") onMapChange(currentMapId);
    render();
    if (rafId === null) rafId = requestAnimationFrame(loop);
  }

  function walkToBuilding(buildingId, autoTrigger) {
    let map = getCurrentMap();
    let lm = map.landmarks.find((x) => x.id === buildingId);
    if (!lm && MAPS.center.landmarks.some((x) => x.id === buildingId)) {
      switchMap("center");
      map = getCurrentMap();
      lm = map.landmarks.find((x) => x.id === buildingId);
    }
    if (!lm) return false;
    const dist = Math.hypot(hero.x - lm.doorX, hero.y - lm.doorY);
    if (autoTrigger && dist <= lm.triggerRadius && typeof onInteract === "function") {
      nearbyId = lm.id;
      updateOverlayHud();
      onInteract(lm.id);
      return true;
    }
    setWalkDestination(lm.doorX, lm.doorY, autoTrigger ? lm.id : null, null);
    lastRipple = { x: lm.doorX, y: lm.doorY, t: 0 };
    return true;
  }

  function triggerNearby() {
    if (!nearbyId || typeof onInteract !== "function") return false;
    onInteract(nearbyId);
    return true;
  }

  function getState() {
    const map = getCurrentMap();
    return {
      initialized,
      paused,
      currentMap: currentMapId,
      maps: MAP_ORDER.slice(),
      hero: { x: Math.round(hero.x), y: Math.round(hero.y) },
      heroIcon: snap.heroIcon,
      auraIcon: snap.auraIcon,
      nearbyId,
      buildingsCount: map.landmarks.filter((l) => l.kind !== "npc").length,
      buildings: map.landmarks.filter((l) => l.kind !== "npc").map((l) => l.id),
      exits: map.exits.map((e) => ({ dir: e.dir, toMap: e.toMap })),
      world: { w: WORLD_W, h: WORLD_H }
    };
  }

  global.P5TownLobby = {
    init,
    syncState,
    pause,
    resume,
    switchMap,
    walkToBuilding,
    triggerNearby,
    getState
  };
})(typeof window !== "undefined" ? window : globalThis);
