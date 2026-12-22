/* ============================================================================
 * P5-Math-Quest 2D 繪本風可移動勇者小鎮（assets/town_lobby.js）
 * ----------------------------------------------------------------------------
 * - 精巧單屏／微捲動 2D 地圖（960 × 580），包含 6 大功能建築 ＋ 奧利導師 NPC。
 * - 純 HTML5 Canvas 2D 繪製（60fps、HiDPI 清晰、零外部圖片延遲、純靜態離線可用）。
 * - 支援三種操控：點擊地面／建築自動行過去（Tap-to-Walk）、iPad 觸控方向掣、鍵盤 WASD / 方向鍵。
 * - 絕不直接讀寫 localStorage，所有勇者造型與進度皆由 engine.js syncState() 傳入。
 * ============================================================================ */
(function (global) {
  "use strict";

  const WORLD_W = 960;
  const WORLD_H = 580;
  const HERO_SPEED = 225;
  const HERO_RADIUS = 18;
  const FOUNTAIN = { x: 480, y: 290, r: 38 };

  // 6 大功能建築 ＋ 1 位廣場導師 NPC
  const BUILDINGS = [
    {
      id: "portal",
      name: "主線冒險傳送門",
      shortName: "主線傳送門",
      icon: "⚔️",
      cx: 480,
      cy: 126,
      col: { x: 412, y: 74, w: 136, h: 98 },
      hitPad: { x: 392, y: 18, w: 176, h: 168 },
      doorX: 480,
      doorY: 192,
      triggerRadius: 52,
      accent: "#7C3AED",
      labelOffsetY: -100
    },
    {
      id: "shop",
      name: "裝備道具商店",
      shortName: "裝備道具店",
      icon: "🎒",
      cx: 162,
      cy: 192,
      col: { x: 96, y: 132, w: 132, h: 110 },
      hitPad: { x: 80, y: 108, w: 164, h: 152 },
      doorX: 162,
      doorY: 266,
      triggerRadius: 52,
      accent: "#D97706",
      labelOffsetY: -78
    },
    {
      id: "guild",
      name: "副任小遊戲公會",
      shortName: "副任公會",
      icon: "📜",
      cx: 798,
      cy: 192,
      col: { x: 730, y: 130, w: 136, h: 114 },
      hitPad: { x: 714, y: 104, w: 168, h: 156 },
      doorX: 798,
      doorY: 266,
      triggerRadius: 52,
      accent: "#059669",
      labelOffsetY: -82
    },
    {
      id: "clinic",
      name: "復仇急症室",
      shortName: "復仇急症室",
      icon: "🩺",
      cx: 162,
      cy: 422,
      col: { x: 98, y: 374, w: 128, h: 100 },
      hitPad: { x: 82, y: 348, w: 160, h: 142 },
      doorX: 162,
      doorY: 356,
      triggerRadius: 52,
      accent: "#E11D48",
      labelOffsetY: 64
    },
    {
      id: "library",
      name: "秘笈圖書館",
      shortName: "秘笈圖書館",
      icon: "🎨",
      cx: 480,
      cy: 462,
      col: { x: 408, y: 414, w: 144, h: 100 },
      hitPad: { x: 392, y: 388, w: 176, h: 142 },
      doorX: 480,
      doorY: 398,
      triggerRadius: 48,
      accent: "#0284C7",
      labelOffsetY: 64
    },
    {
      id: "boss",
      name: "小 BOSS 競技場",
      shortName: "BOSS 競技場",
      icon: "👑",
      cx: 798,
      cy: 422,
      col: { x: 730, y: 372, w: 136, h: 102 },
      hitPad: { x: 714, y: 346, w: 168, h: 144 },
      doorX: 798,
      doorY: 354,
      triggerRadius: 52,
      accent: "#EA580C",
      labelOffsetY: 64
    }
  ];

  const NPC_OLIVER = {
    id: "npc_oliver",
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
  };

  const ALL_INTERACTABLES = BUILDINGS.concat([NPC_OLIVER]);

  // 邊緣裝飾樹叢
  const TREES = [
    { x: 48, y: 66, s: 1.05, c1: "#22C55E", c2: "#16A34A" },
    { x: 112, y: 54, s: 0.9, c1: "#4ADE80", c2: "#16A34A" },
    { x: 256, y: 58, s: 0.85, c1: "#22C55E", c2: "#15803D" },
    { x: 326, y: 46, s: 0.78, c1: "#86EFAC", c2: "#22C55E" },
    { x: 636, y: 48, s: 0.8, c1: "#4ADE80", c2: "#16A34A" },
    { x: 706, y: 58, s: 0.9, c1: "#22C55E", c2: "#15803D" },
    { x: 858, y: 54, s: 0.95, c1: "#4ADE80", c2: "#16A34A" },
    { x: 916, y: 74, s: 1.05, c1: "#22C55E", c2: "#16A34A" },
    { x: 44, y: 274, s: 0.95, c1: "#4ADE80", c2: "#15803D" },
    { x: 918, y: 280, s: 0.95, c1: "#22C55E", c2: "#15803D" },
    { x: 52, y: 520, s: 1.0, c1: "#22C55E", c2: "#16A34A" },
    { x: 282, y: 536, s: 0.85, c1: "#4ADE80", c2: "#16A34A" },
    { x: 678, y: 536, s: 0.85, c1: "#4ADE80", c2: "#16A34A" },
    { x: 912, y: 524, s: 1.0, c1: "#22C55E", c2: "#16A34A" }
  ];

  // 小花草叢
  const FLOWERS = [
    { x: 300, y: 150, c: "#FDE047" }, { x: 332, y: 184, c: "#F9A8D4" },
    { x: 626, y: 152, c: "#F9A8D4" }, { x: 660, y: 186, c: "#FDE047" },
    { x: 292, y: 394, c: "#93C5FD" }, { x: 328, y: 442, c: "#FDE047" },
    { x: 628, y: 396, c: "#FDE047" }, { x: 662, y: 446, c: "#F9A8D4" },
    { x: 368, y: 238, c: "#FFFFFF" }, { x: 596, y: 238, c: "#F9A8D4" },
    { x: 374, y: 362, c: "#FDE047" }, { x: 598, y: 366, c: "#93C5FD" },
    { x: 252, y: 292, c: "#F9A8D4" }, { x: 708, y: 294, c: "#FFFFFF" }
  ];

  // 環境狀態
  let canvas = null;
  let ctx = null;
  let onInteract = null;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let initialized = false;
  let paused = false;
  let reducedMotion = false;

  // 視口與攝影機
  let viewW = WORLD_W;
  let viewH = WORLD_H;
  let renderScale = 1;
  let camX = 0;
  let camY = 0;

  // 勇者角色狀態
  const hero = {
    x: 480,
    y: 348,
    facing: 1,
    moving: false,
    walkPhase: 0,
    target: null,
    waypoints: [],
    pendingTrigger: null
  };

  // 按鍵與虛擬方向掣狀態
  const keysHeld = { up: false, down: false, left: false, right: false };
  const dpadHeld = { up: false, down: false, left: false, right: false };

  // 互動與粒子特效
  let nearbyId = null;
  let lastRipple = null;
  let dustParticles = [];
  let ambientMotes = [];
  let dustTimer = 0;

  // 同步自 engine.js 的遊戲資料快照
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
    activeQuest: null
  };

  function initAmbientMotes() {
    ambientMotes = [];
    for (let i = 0; i < 18; i++) {
      ambientMotes.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        vx: 6 + Math.random() * 12,
        vy: -4 + Math.random() * 10,
        r: 1.8 + Math.random() * 2.2,
        alpha: 0.25 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? "#FEF08A" : i % 3 === 1 ? "#FFFFFF" : "#BBF7D0"
      });
    }
  }

  function isAnyModalOpen() {
    const ids = [
      "cheatSheetModal",
      "townFacilityModal",
      "teacherModal",
      "savePortalModal"
    ];
    for (const id of ids) {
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
    const cssH = Math.max(260, Math.round(rect.height || Math.round((cssW * WORLD_H) / WORLD_W)));
    const dpr = Math.min(2, global.devicePixelRatio || 1);

    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    viewW = cssW;
    viewH = cssH;

    const fitScale = Math.min(viewW / WORLD_W, viewH / WORLD_H);
    if (viewW >= 420) {
      renderScale = fitScale;
    } else {
      renderScale = Math.max(fitScale * 1.15, 0.45);
    }
    updateCamera(true);
  }

  function updateCamera(instant) {
    const visibleWorldW = viewW / renderScale;
    const visibleWorldH = viewH / renderScale;
    let targetCamX = 0;
    let targetCamY = 0;

    if (visibleWorldW >= WORLD_W) {
      targetCamX = (WORLD_W - visibleWorldW) / 2;
    } else {
      targetCamX = hero.x - visibleWorldW / 2;
      targetCamX = Math.max(0, Math.min(WORLD_W - visibleWorldW, targetCamX));
    }

    if (visibleWorldH >= WORLD_H) {
      targetCamY = (WORLD_H - visibleWorldH) / 2;
    } else {
      targetCamY = hero.y - visibleWorldH / 2;
      targetCamY = Math.max(0, Math.min(WORLD_H - visibleWorldH, targetCamY));
    }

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
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    return {
      x: lx / renderScale + camX,
      y: ly / renderScale + camY
    };
  }

  // ---------------------------------------------------------------------------
  // 碰撞與移動邏輯
  // ---------------------------------------------------------------------------
  function collidesCircleRect(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  function isBlocked(x, y) {
    if (x < 42 || x > WORLD_W - 42 || y < 56 || y > WORLD_H - 36) return true;
    const fdx = x - FOUNTAIN.x;
    const fdy = y - FOUNTAIN.y;
    if (fdx * fdx + fdy * fdy < (FOUNTAIN.r + HERO_RADIUS - 4) * (FOUNTAIN.r + HERO_RADIUS - 4)) {
      return true;
    }
    for (const b of BUILDINGS) {
      if (collidesCircleRect(x, y, HERO_RADIUS - 2, b.col)) return true;
    }
    return false;
  }

  function tryMove(dx, dy) {
    if (dx !== 0) {
      const nx = hero.x + dx;
      if (!isBlocked(nx, hero.y)) hero.x = nx;
    }
    if (dy !== 0) {
      const ny = hero.y + dy;
      if (!isBlocked(hero.x, ny)) hero.y = ny;
    }
  }

  function findNearbyInteractable() {
    let best = null;
    let bestDist = Infinity;
    for (const it of ALL_INTERACTABLES) {
      const d = Math.hypot(hero.x - it.doorX, hero.y - it.doorY);
      if (d <= it.triggerRadius && d < bestDist) {
        best = it;
        bestDist = d;
      }
    }
    return best;
  }

  function findHitInteractable(wx, wy) {
    // 先檢查奧利導師
    if (Math.hypot(wx - NPC_OLIVER.cx, wy - NPC_OLIVER.cy) <= 44) {
      return NPC_OLIVER;
    }
    for (const b of BUILDINGS) {
      const r = b.hitPad;
      if (wx >= r.x && wx <= r.x + r.w && wy >= r.y && wy <= r.y + r.h) {
        return b;
      }
    }
    return null;
  }

  function updateOverlayHud() {
    const nearby = ALL_INTERACTABLES.find((x) => x.id === nearbyId) || null;
    const locEl = document.getElementById("townLocationBadge");
    if (locEl) {
      locEl.textContent = nearby ? `${nearby.icon} ${nearby.name}` : "📍 中央噴泉廣場";
    }
    const actBtn = document.getElementById("townActionBtn");
    if (actBtn) {
      if (nearby) {
        actBtn.disabled = false;
        actBtn.classList.add("is-ready");
        actBtn.textContent = nearby.isNpc
          ? `💬 同${nearby.shortName}傾計`
          : `⚡ 進入【${nearby.shortName}】`;
      } else {
        actBtn.disabled = true;
        actBtn.classList.remove("is-ready");
        actBtn.textContent = "🚶 行近建築觸發互動";
      }
    }
  }

  function segmentHitsFountain(ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1) return false;
    let t = ((FOUNTAIN.x - ax) * dx + (FOUNTAIN.y - ay) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const px = ax + t * dx;
    const py = ay + t * dy;
    return Math.hypot(px - FOUNTAIN.x, py - FOUNTAIN.y) < FOUNTAIN.r + HERO_RADIUS + 10;
  }

  function setWalkDestination(tx, ty, triggerId) {
    const pts = [];
    if (segmentHitsFountain(hero.x, hero.y, tx, ty)) {
      const clearance = FOUNTAIN.r + HERO_RADIUS + 22;
      const side = hero.x >= FOUNTAIN.x ? 1 : -1;
      pts.push({ x: FOUNTAIN.x + side * clearance, y: FOUNTAIN.y });
    }
    pts.push({ x: tx, y: ty });
    hero.waypoints = pts;
    hero.target = hero.waypoints.shift();
    hero.pendingTrigger = triggerId || null;
  }

  function update(dt) {
    elapsed += dt;

    // 1. 鍵盤與方向掣向量
    let ix = (keysHeld.right || dpadHeld.right ? 1 : 0) - (keysHeld.left || dpadHeld.left ? 1 : 0);
    let iy = (keysHeld.down || dpadHeld.down ? 1 : 0) - (keysHeld.up || dpadHeld.up ? 1 : 0);
    let movingNow = false;

    if (ix !== 0 || iy !== 0) {
      // 手動方向輸入取消自動尋路
      hero.target = null;
      hero.waypoints = [];
      hero.pendingTrigger = null;
      const len = Math.hypot(ix, iy);
      const vx = (ix / len) * HERO_SPEED;
      const vy = (iy / len) * HERO_SPEED;
      if (ix !== 0) hero.facing = ix > 0 ? 1 : -1;
      tryMove(vx * dt, vy * dt);
      movingNow = true;
    } else if (hero.target) {
      const tx = hero.target.x;
      const ty = hero.target.y;
      const dx = tx - hero.x;
      const dy = ty - hero.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 12) {
        if (hero.waypoints && hero.waypoints.length > 0) {
          hero.target = hero.waypoints.shift();
        } else {
          const triggerId = hero.pendingTrigger;
          hero.target = null;
          hero.pendingTrigger = null;
          if (triggerId && typeof onInteract === "function") {
            nearbyId = triggerId;
            updateOverlayHud();
            onInteract(triggerId);
          }
        }
      } else {
        const step = Math.min(dist, HERO_SPEED * 1.18 * dt);
        const mx = (dx / dist) * step;
        const my = (dy / dist) * step;
        if (Math.abs(mx) > 0.2) hero.facing = mx > 0 ? 1 : -1;
        const oldX = hero.x;
        const oldY = hero.y;
        tryMove(mx, my);
        // 若被邊角輕微阻擋，嘗試水平繞開再繼續
        if (Math.hypot(hero.x - oldX, hero.y - oldY) < 0.4) {
          const slideX = hero.x >= FOUNTAIN.x ? 1 : -1;
          tryMove(slideX * HERO_SPEED * 0.9 * dt, 0);
          if (Math.hypot(hero.x - oldX, hero.y - oldY) < 0.4) {
            if (dist <= 64 && hero.pendingTrigger && typeof onInteract === "function") {
              const triggerId = hero.pendingTrigger;
              hero.target = null;
              hero.waypoints = [];
              hero.pendingTrigger = null;
              nearbyId = triggerId;
              updateOverlayHud();
              onInteract(triggerId);
            } else {
              hero.target = null;
              hero.waypoints = [];
              hero.pendingTrigger = null;
            }
          }
        }
        movingNow = true;
      }
    }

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

    // 2. 更新塵埃與環境微光粒子
    for (let i = dustParticles.length - 1; i >= 0; i--) {
      const p = dustParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        dustParticles.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += dt * 5;
      }
    }

    if (!reducedMotion) {
      for (const m of ambientMotes) {
        m.x += m.vx * dt;
        m.y += (m.vy + Math.sin(elapsed * 1.4 + m.phase) * 6) * dt;
        if (m.x > WORLD_W + 10) m.x = -10;
        if (m.y < -10) m.y = WORLD_H + 10;
        if (m.y > WORLD_H + 10) m.y = -10;
      }
    }

    // 3. 點擊波紋
    if (lastRipple) {
      lastRipple.t += dt;
      if (lastRipple.t >= 0.55) lastRipple = null;
    }

    // 4. 更新附近建築高亮與 HUD
    const near = findNearbyInteractable();
    const newNearId = near ? near.id : null;
    if (newNearId !== nearbyId) {
      nearbyId = newNearId;
      updateOverlayHud();
    }

    updateCamera(false);
  }

  // ---------------------------------------------------------------------------
  // 繪本 2D 卡通繪製函式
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

  function drawBackground(c) {
    // 1. 陽光草地底色
    const g = c.createLinearGradient(0, 0, 0, WORLD_H);
    g.addColorStop(0, "#DCFCE7");
    g.addColorStop(0.5, "#BBF7D0");
    g.addColorStop(1, "#86EFAC");
    c.fillStyle = g;
    c.fillRect(0, 0, WORLD_W, WORLD_H);

    // 2. 柔和草地斑塊增加層次感
    c.fillStyle = "rgba(34, 197, 94, 0.14)";
    const patches = [
      [140, 290, 95, 42], [820, 295, 95, 42],
      [310, 120, 75, 36], [650, 120, 75, 36],
      [310, 480, 80, 38], [650, 480, 80, 38]
    ];
    for (const [px, py, rx, ry] of patches) {
      c.beginPath();
      c.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
    }

    // 3. 左右可愛彎曲小溪
    c.save();
    c.fillStyle = "#7DD3FC";
    c.beginPath();
    c.ellipse(24, 345, 52, 92, 0.25, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(936, 345, 52, 92, -0.25, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#E0F2FE";
    c.lineWidth = 3;
    const waveOff = reducedMotion ? 0 : Math.sin(elapsed * 2.2) * 3;
    c.beginPath();
    c.arc(28, 330 + waveOff, 14, 0.2, 2.1);
    c.stroke();
    c.beginPath();
    c.arc(932, 355 - waveOff, 14, 0.6, 2.4);
    c.stroke();
    c.restore();

    // 4. 暖色石板道路（連接 6 座建築與中央廣場）
    c.save();
    c.strokeStyle = "#E7D5B4";
    c.lineCap = "round";
    c.lineJoin = "round";
    c.lineWidth = 56;
    c.beginPath();
    // 十字主幹道
    c.moveTo(480, 155);
    c.lineTo(480, 425);
    c.moveTo(162, 290);
    c.lineTo(798, 290);
    // 6 個門口接駁路
    c.moveTo(162, 232);
    c.lineTo(162, 392);
    c.moveTo(798, 232);
    c.lineTo(798, 392);
    c.stroke();

    // 內層淺米色鋪磚
    c.strokeStyle = "#FEF3C7";
    c.lineWidth = 44;
    c.stroke();

    // 中央圓形石板廣場
    c.beginPath();
    c.arc(480, 290, 96, 0, Math.PI * 2);
    c.fillStyle = "#E7D5B4";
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
    c.restore();

    // 5. 可愛小花
    for (const f of FLOWERS) {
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

    // 6. 白色小木柵欄（上下緣點綴）
    c.save();
    c.fillStyle = "#FFFBEB";
    c.strokeStyle = "#D6D3D1";
    c.lineWidth = 1.5;
    for (const seg of [[200, 360], [600, 760]]) {
      roundRect(c, seg[0], 26, seg[1] - seg[0], 6, 3);
      c.fill();
      c.stroke();
      for (let x = seg[0] + 10; x < seg[1]; x += 24) {
        roundRect(c, x - 3, 18, 6, 20, 2);
        c.fill();
        c.stroke();
      }
    }
    c.restore();
  }

  function drawTree(c, t) {
    c.save();
    // 地面陰影
    c.fillStyle = "rgba(15, 23, 42, 0.14)";
    c.beginPath();
    c.ellipse(t.x, t.y + 18 * t.s, 26 * t.s, 10 * t.s, 0, 0, Math.PI * 2);
    c.fill();
    // 樹幹
    c.fillStyle = "#92400E";
    roundRect(c, t.x - 6 * t.s, t.y - 2 * t.s, 12 * t.s, 22 * t.s, 4);
    c.fill();
    // 層次圓潤樹冠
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

  function drawFountain(c) {
    c.save();
    const { x, y, r } = FOUNTAIN;
    // 陰影
    c.fillStyle = "rgba(15, 23, 42, 0.16)";
    c.beginPath();
    c.ellipse(x, y + 8, r + 6, r - 6, 0, 0, Math.PI * 2);
    c.fill();
    // 石池邊
    c.fillStyle = "#E2E8F0";
    c.strokeStyle = "#94A3B8";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // 水面
    c.fillStyle = "#38BDF8";
    c.beginPath();
    c.arc(x, y, r - 7, 0, Math.PI * 2);
    c.fill();
    // 動態水波紋
    const rip = reducedMotion ? 0.5 : (elapsed * 0.9) % 1;
    c.strokeStyle = `rgba(224, 242, 254, ${(1 - rip) * 0.9})`;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(x, y, 8 + rip * (r - 17), 0, Math.PI * 2);
    c.stroke();
    // 中央星光噴頭
    c.fillStyle = "#FDE047";
    c.beginPath();
    c.arc(x, y - 4, 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFFFFF";
    const dropY = reducedMotion ? 0 : Math.sin(elapsed * 6) * 4;
    c.beginPath();
    c.arc(x - 10, y - 8 + dropY, 2.5, 0, Math.PI * 2);
    c.arc(x + 10, y - 8 - dropY, 2.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function getBuildingBadgeInfo(b) {
    if (b.id === "portal") {
      const done = snap.clearedTopicsCount || 0;
      const tot = snap.unlockedTopicsCount || 8;
      return { text: `主線 ${done}/${tot}`, bg: "#EDE9FE", fg: "#5B21B6", border: "#A78BFA", alert: !!snap.activeQuest };
    }
    if (b.id === "shop") {
      return { text: `補給 ${snap.bagCount || 0} 件`, bg: "#FEF3C7", fg: "#92400E", border: "#FBBF24", alert: false };
    }
    if (b.id === "guild") {
      const gDone = snap.clearedGamesCount || 0;
      const gTot = snap.totalGamesCount || 24;
      return { text: `小遊戲 ${gDone}/${gTot}`, bg: "#D1FAE5", fg: "#065F46", border: "#34D399", alert: false };
    }
    if (b.id === "clinic") {
      const mc = snap.mistakesCount || 0;
      if (mc > 0) {
        return { text: `🔥 ${mc} 隻通緝`, bg: "#FFE4E6", fg: "#9F1239", border: "#FB7185", alert: true };
      }
      return { text: "✨ 清零啦", bg: "#DCFCE7", fg: "#166534", border: "#4ADE80", alert: false };
    }
    if (b.id === "library") {
      return { text: `${snap.unlockedTopicsCount || 8} 份秘笈`, bg: "#E0F2FE", fg: "#075985", border: "#38BDF8", alert: false };
    }
    if (b.id === "boss") {
      return { text: `已破 ${snap.clearedExamsCount || 0}/${snap.totalExamsCount || 2}`, bg: "#FFEDD5", fg: "#9A3412", border: "#FB923C", alert: false };
    }
    return null;
  }

  function drawDoorRing(c, b, isNear) {
    c.save();
    const pulse = reducedMotion ? 0 : Math.sin(elapsed * 5) * 3;
    c.beginPath();
    c.ellipse(b.doorX, b.doorY, (isNear ? 28 : 20) + pulse * 0.6, (isNear ? 13 : 9) + pulse * 0.3, 0, 0, Math.PI * 2);
    c.fillStyle = isNear ? "rgba(250, 204, 21, 0.42)" : "rgba(255, 255, 255, 0.48)";
    c.fill();
    c.strokeStyle = isNear ? "#F59E0B" : b.accent;
    c.lineWidth = isNear ? 3.5 : 2;
    c.stroke();
    c.restore();
  }

  function drawBuilding(c, b) {
    const isNear = nearbyId === b.id;
    drawDoorRing(c, b, isNear);

    c.save();
    // 建築陰影
    c.fillStyle = "rgba(15, 23, 42, 0.16)";
    c.beginPath();
    c.ellipse(b.cx, b.cy + 46, 70, 18, 0, 0, Math.PI * 2);
    c.fill();

    if (b.id === "portal") {
      // 旋轉符文光環
      c.save();
      c.translate(b.cx, b.cy + 6);
      c.rotate(reducedMotion ? 0 : elapsed * 0.7);
      const rg = c.createRadialGradient(0, 0, 8, 0, 0, 48);
      rg.addColorStop(0, "rgba(196, 181, 253, 0.95)");
      rg.addColorStop(0.6, "rgba(124, 58, 237, 0.72)");
      rg.addColorStop(1, "rgba(99, 102, 241, 0)");
      c.fillStyle = rg;
      c.beginPath();
      c.arc(0, 0, 48, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#FDE047";
      c.lineWidth = 3;
      c.setLineDash([10, 8]);
      c.beginPath();
      c.arc(0, 0, 36, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      c.restore();

      // 紫色石拱門
      c.fillStyle = "#5B21B6";
      c.strokeStyle = "#FDE68A";
      c.lineWidth = 4;
      roundRect(c, b.cx - 52, b.cy - 28, 22, 76, 8);
      c.fill();
      c.stroke();
      roundRect(c, b.cx + 30, b.cy - 28, 22, 76, 8);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(b.cx, b.cy - 8, 40, Math.PI, 0, false);
      c.lineWidth = 16;
      c.strokeStyle = "#6D28D9";
      c.stroke();
      c.lineWidth = 3;
      c.strokeStyle = "#FCD34D";
      c.stroke();
      c.font = '28px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("⚔️", b.cx, b.cy + 12);
    } else if (b.id === "shop") {
      // 木屋牆身
      c.fillStyle = "#FFFBEB";
      c.strokeStyle = "#B45309";
      c.lineWidth = 3;
      roundRect(c, b.cx - 56, b.cy - 10, 112, 60, 10);
      c.fill();
      c.stroke();
      // 紅白條紋遮陽篷
      const stripes = 6;
      const sw = 128 / stripes;
      for (let i = 0; i < stripes; i++) {
        c.fillStyle = i % 2 === 0 ? "#F43F5E" : "#FFFBEB";
        roundRect(c, b.cx - 64 + i * sw, b.cy - 40, sw + 1, 34, 6);
        c.fill();
      }
      c.strokeStyle = "#9F1239";
      c.lineWidth = 2.5;
      roundRect(c, b.cx - 64, b.cy - 40, 128, 34, 8);
      c.stroke();
      // 門口與櫥窗
      c.fillStyle = "#92400E";
      roundRect(c, b.cx - 16, b.cy + 16, 32, 34, 6);
      c.fill();
      c.fillStyle = "#FEF08A";
      roundRect(c, b.cx - 46, b.cy + 8, 22, 20, 4);
      c.fill();
      roundRect(c, b.cx + 24, b.cy + 8, 22, 20, 4);
      c.fill();
      c.font = '28px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("🎒", b.cx, b.cy - 22);
    } else if (b.id === "guild") {
      // 煙囪與飄煙
      c.fillStyle = "#78716C";
      roundRect(c, b.cx + 30, b.cy - 62, 16, 32, 4);
      c.fill();
      if (!reducedMotion) {
        const sp = (elapsed * 0.65) % 1;
        c.fillStyle = `rgba(255, 255, 255, ${(1 - sp) * 0.7})`;
        c.beginPath();
        c.arc(b.cx + 38 + sp * 12, b.cy - 68 - sp * 22, 6 + sp * 6, 0, Math.PI * 2);
        c.fill();
      }
      // 牆身
      c.fillStyle = "#ECFDF5";
      c.strokeStyle = "#047857";
      c.lineWidth = 3;
      roundRect(c, b.cx - 58, b.cy - 10, 116, 62, 10);
      c.fill();
      c.stroke();
      // 翠綠尖屋頂
      c.fillStyle = "#10B981";
      c.strokeStyle = "#065F46";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(b.cx - 72, b.cy - 4);
      c.lineTo(b.cx, b.cy - 54);
      c.lineTo(b.cx + 72, b.cy - 4);
      c.closePath();
      c.fill();
      c.stroke();
      // 木門
      c.fillStyle = "#78350F";
      roundRect(c, b.cx - 17, b.cy + 14, 34, 38, 12);
      c.fill();
      c.fillStyle = "#FDE047";
      c.beginPath();
      c.arc(b.cx + 10, b.cy + 34, 3, 0, Math.PI * 2);
      c.fill();
      c.font = '28px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("📜", b.cx, b.cy - 22);
    } else if (b.id === "clinic") {
      // 白粉醫療小屋
      c.fillStyle = "#FFF1F2";
      c.strokeStyle = "#E11D48";
      c.lineWidth = 3;
      roundRect(c, b.cx - 54, b.cy - 16, 108, 64, 12);
      c.fill();
      c.stroke();
      c.fillStyle = "#FB7185";
      c.beginPath();
      c.moveTo(b.cx - 64, b.cy - 14);
      c.lineTo(b.cx, b.cy - 52);
      c.lineTo(b.cx + 64, b.cy - 14);
      c.closePath();
      c.fill();
      c.strokeStyle = "#9F1239";
      c.stroke();
      // 紅十字標章
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(b.cx, b.cy - 24, 14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#E11D48";
      c.fillRect(b.cx - 4, b.cy - 33, 8, 18);
      c.fillRect(b.cx - 9, b.cy - 28, 18, 8);
      // 門（朝上往廣場）
      c.fillStyle = "#FDA4AF";
      roundRect(c, b.cx - 16, b.cy - 14, 32, 24, 6);
      c.fill();
      c.font = '26px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("🩺", b.cx, b.cy + 22);
    } else if (b.id === "library") {
      // 天藍圓頂圖書館
      c.fillStyle = "#E0F2FE";
      c.strokeStyle = "#0369A1";
      c.lineWidth = 3;
      roundRect(c, b.cx - 64, b.cy - 12, 128, 62, 12);
      c.fill();
      c.stroke();
      // 圓頂
      c.fillStyle = "#0284C7";
      c.beginPath();
      c.arc(b.cx, b.cy - 12, 48, Math.PI, 0, false);
      c.closePath();
      c.fill();
      c.strokeStyle = "#075985";
      c.stroke();
      // 金星尖頂
      c.fillStyle = "#FDE047";
      c.beginPath();
      c.arc(b.cx, b.cy - 62, 7, 0, Math.PI * 2);
      c.fill();
      c.font = '28px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("🎨", b.cx, b.cy + 16);
      // 小柱子
      c.fillStyle = "#FFFFFF";
      for (const ox of [-44, -22, 22, 44]) {
        roundRect(c, b.cx + ox - 4, b.cy - 8, 8, 52, 3);
        c.fill();
      }
    } else if (b.id === "boss") {
      // 砂岩競技場
      c.fillStyle = "#FFEDD5";
      c.strokeStyle = "#C2410C";
      c.lineWidth = 3;
      roundRect(c, b.cx - 60, b.cy - 20, 120, 68, 16);
      c.fill();
      c.stroke();
      c.fillStyle = "#EA580C";
      roundRect(c, b.cx - 66, b.cy - 34, 132, 20, 8);
      c.fill();
      c.strokeStyle = "#9A3412";
      c.stroke();
      // 雙側跳動火把
      const flick = reducedMotion ? 0 : Math.sin(elapsed * 12) * 2;
      for (const ox of [-50, 50]) {
        c.fillStyle = "#F59E0B";
        c.beginPath();
        c.arc(b.cx + ox, b.cy - 42 + flick * 0.4, 7, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#FEF08A";
        c.beginPath();
        c.arc(b.cx + ox, b.cy - 41, 3.5, 0, Math.PI * 2);
        c.fill();
      }
      c.font = '32px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("👑", b.cx, b.cy + 12);
    }

    // 建築標題牌與狀態徽章
    const titleY = b.cy + b.labelOffsetY;
    drawPillBadge(
      c,
      b.cx,
      titleY,
      `${b.icon} ${b.shortName}`,
      isNear ? "#1E293B" : "#FFFFFF",
      isNear ? "#FDE047" : "#0F172A",
      isNear ? "#F59E0B" : b.accent
    );

    const badge = getBuildingBadgeInfo(b);
    if (badge) {
      drawPillBadge(c, b.cx, titleY + 23, badge.text, badge.bg, badge.fg, badge.border);
      if (badge.alert && !reducedMotion) {
        const bounce = Math.abs(Math.sin(elapsed * 5)) * 7;
        c.fillStyle = b.id === "clinic" ? "#E11D48" : "#F59E0B";
        c.strokeStyle = "#FFFFFF";
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(b.cx + 58, b.cy - 32 - bounce, 11, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = "#FFFFFF";
        c.font = '900 13px "Noto Sans TC", sans-serif';
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("!", b.cx + 58, b.cy - 31.5 - bounce);
      }
    }

    c.restore();
  }

  function drawNpcOliver(c) {
    const n = NPC_OLIVER;
    const isNear = nearbyId === n.id;
    const bob = reducedMotion ? 0 : Math.sin(elapsed * 3.4) * 3;
    c.save();

    // 腳下互動圈
    if (isNear) {
      c.beginPath();
      c.ellipse(n.cx, n.cy + 20, 26, 10, 0, 0, Math.PI * 2);
      c.fillStyle = "rgba(250, 204, 21, 0.45)";
      c.fill();
      c.strokeStyle = "#F59E0B";
      c.lineWidth = 3;
      c.stroke();
    }

    // 陰影
    c.fillStyle = "rgba(15, 23, 42, 0.16)";
    c.beginPath();
    c.ellipse(n.cx, n.cy + 18, 16, 6, 0, 0, Math.PI * 2);
    c.fill();

    // 身體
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

    // 浮動對話提示氣泡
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

    // 1. 腳下陰影
    c.fillStyle = "rgba(15, 23, 42, 0.24)";
    c.beginPath();
    c.ellipse(0, 16, Math.max(12, 18 - bob * 0.6), 7, 0, 0, Math.PI * 2);
    c.fill();

    // 2. 光環底座光圈（若裝備進階光環）
    if (snap.auraIcon && snap.auraIcon !== "🗡️") {
      c.strokeStyle = "rgba(250, 204, 21, 0.72)";
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(0, 15, 23, 9, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // 3. 小腳歩動畫
    c.fillStyle = "#1E293B";
    c.beginPath();
    c.ellipse(-6 + legSwing * 0.4, 13 - bob * 0.25, 5, 3.5, 0, 0, Math.PI * 2);
    c.ellipse(6 - legSwing * 0.4, 13 - bob * 0.25, 5, 3.5, 0, 0, Math.PI * 2);
    c.fill();

    // 4. 披風身體
    c.fillStyle = "#4F46E5";
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 2.5;
    roundRect(c, -13, -4 - bob, 26, 19, 9);
    c.fill();
    c.stroke();

    // 5. 勇者頭像圓框（支援商店換造型！）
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

    // 6. 手持武器／光環小圖示
    const wOffX = hero.facing * 23;
    c.font = '18px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(snap.auraIcon || "🗡️", wOffX, -6 - bob + Math.sin(elapsed * 4) * 2);

    // 7. 頭頂等級小標籤
    drawPillBadge(c, 0, -44 - bob, `Lv.${snap.level || 1}`, "#FACC15", "#0F172A", "#FFFFFF");
    c.restore();
  }

  function render() {
    if (!ctx || !canvas) return;
    const dpr = Math.min(2, global.devicePixelRatio || 1);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);

    // 外圍草地底色（避免超寬螢幕留白）
    ctx.fillStyle = "#DCFCE7";
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.scale(renderScale, renderScale);
    ctx.translate(-camX, -camY);

    drawBackground(ctx);

    // 點擊地面波紋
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

    // 腳步塵埃粒子
    for (const p of dustParticles) {
      ctx.fillStyle = `rgba(255, 251, 235, ${(p.life / p.maxLife) * 0.85})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 按 Y 軸簡單排序確保前後遮擋自然（噴泉、建築、導師、勇者）
    const drawQueue = [];
    for (const t of TREES) drawQueue.push({ y: t.y + 16, fn: () => drawTree(ctx, t) });
    for (const b of BUILDINGS) drawQueue.push({ y: b.cy + 42, fn: () => drawBuilding(ctx, b) });
    drawQueue.push({ y: FOUNTAIN.y + 10, fn: () => drawFountain(ctx) });
    drawQueue.push({ y: NPC_OLIVER.cy + 14, fn: () => drawNpcOliver(ctx) });
    drawQueue.push({ y: hero.y + 14, fn: () => drawHero(ctx) });
    drawQueue.sort((a, b) => a.y - b.y);
    for (const item of drawQueue) item.fn();

    // 飄動陽光微光
    if (!reducedMotion) {
      for (const m of ambientMotes) {
        ctx.fillStyle = m.color;
        ctx.globalAlpha = m.alpha;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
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
      const wx = Math.max(44, Math.min(WORLD_W - 44, pt.x));
      const wy = Math.max(58, Math.min(WORLD_H - 38, pt.y));
      lastRipple = { x: wx, y: wy, t: 0 };

      const hit = findHitInteractable(wx, wy);
      if (hit) {
        const dist = Math.hypot(hero.x - hit.doorX, hero.y - hit.doorY);
        if (dist <= hit.triggerRadius && typeof onInteract === "function") {
          nearbyId = hit.id;
          updateOverlayHud();
          onInteract(hit.id);
        } else {
          setWalkDestination(hit.doorX, hit.doorY, hit.id);
        }
      } else {
        setWalkDestination(wx, wy, null);
      }
    });

    // 鍵盤移動（避開輸入框與彈窗）
    global.addEventListener("keydown", (e) => {
      if (paused || !isHubVisible() || isAnyModalOpen() || isTypingTarget(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") {
        keysHeld.up = true;
        e.preventDefault();
      } else if (k === "arrowdown" || k === "s") {
        keysHeld.down = true;
        e.preventDefault();
      } else if (k === "arrowleft" || k === "a") {
        keysHeld.left = true;
        e.preventDefault();
      } else if (k === "arrowright" || k === "d") {
        keysHeld.right = true;
        e.preventDefault();
      } else if (k === " " || k === "enter") {
        if (nearbyId) {
          e.preventDefault();
          triggerNearby();
        }
      }
    });

    global.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") keysHeld.up = false;
      else if (k === "arrowdown" || k === "s") keysHeld.down = false;
      else if (k === "arrowleft" || k === "a") keysHeld.left = false;
      else if (k === "arrowright" || k === "d") keysHeld.right = false;
    });

    // 虛擬觸控方向掣
    const dpadBtns = document.querySelectorAll("[data-town-dir]");
    dpadBtns.forEach((btn) => {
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
    render();
    if (rafId === null) rafId = requestAnimationFrame(loop);
  }

  function walkToBuilding(buildingId, autoTrigger) {
    const target = ALL_INTERACTABLES.find((x) => x.id === buildingId);
    if (!target) return false;
    const dist = Math.hypot(hero.x - target.doorX, hero.y - target.doorY);
    if (autoTrigger && dist <= target.triggerRadius && typeof onInteract === "function") {
      nearbyId = target.id;
      updateOverlayHud();
      onInteract(target.id);
      return true;
    }
    setWalkDestination(target.doorX, target.doorY, autoTrigger ? target.id : null);
    lastRipple = { x: target.doorX, y: target.doorY, t: 0 };
    return true;
  }

  function triggerNearby() {
    if (!nearbyId || typeof onInteract !== "function") return false;
    onInteract(nearbyId);
    return true;
  }

  function getState() {
    return {
      initialized,
      paused,
      hero: { x: Math.round(hero.x), y: Math.round(hero.y) },
      heroIcon: snap.heroIcon,
      auraIcon: snap.auraIcon,
      nearbyId,
      buildingsCount: BUILDINGS.length,
      buildings: BUILDINGS.map((b) => b.id),
      world: { w: WORLD_W, h: WORLD_H }
    };
  }

  global.P5TownLobby = {
    init,
    syncState,
    pause,
    resume,
    walkToBuilding,
    triggerNearby,
    getState
  };
})(typeof window !== "undefined" ? window : globalThis);
