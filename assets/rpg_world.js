/* =========================================================================
   P5-Math-Quest RPG 世界觀、章節地圖、等級成長、商店與副任 Buff 系統
   獨立唯讀＋輔助渲染模組（不直接讀寫 localStorage）
   ========================================================================= */
(function () {
  "use strict";

  // -------------------------------------------------------------------------
  // 1. 四大章節王國定義
  // -------------------------------------------------------------------------
  const CHAPTERS = [
    {
      id: "sem1_a",
      chapterNum: "第一章",
      name: "數海啟程平原",
      fullTitle: "第一章《數海啟程平原》",
      semesterLabel: "上學期 A 冊",
      biome: "plains",
      npcIcon: "🦉",
      npcName: "貓頭鷹導師奧利",
      intro: "歡迎來到數海啟程平原！學識多位數、分數加減同面積絕招，齊齊挑戰知識巨像王啦！",
      examId: "exam_sem1_a"
    },
    {
      id: "sem1_b",
      chapterNum: "第二章",
      name: "魔法代數浮空島",
      fullTitle: "第二章《魔法代數浮空島》",
      semesterLabel: "上學期 B 冊",
      biome: "sky",
      npcIcon: "🧙‍♂️",
      npcName: "大法師梅林伯伯",
      intro: "浮空島集合分數乘法、代數符號同棒形圖機關！去「副任公會」做委託熱身仲可以拎免費護盾！",
      examId: "exam_sem1_b"
    },
    {
      id: "sem2_a",
      chapterNum: "第三章",
      name: "星環立體雪域",
      fullTitle: "第三章《星環立體雪域》",
      semesterLabel: "下學期 A 冊",
      biome: "frost",
      npcIcon: "🧭",
      npcName: "雪原探險官阿歷",
      intro: "圓規畫圓同立體幾何係雪域冒險必備技能，準備好向幾何守衛王進發未？",
      examId: "exam_sem2_a"
    },
    {
      id: "sem2_b",
      chapterNum: "第四章",
      name: "終極方程聖殿",
      fullTitle: "第四章《終極方程聖殿》",
      semesterLabel: "下學期 B 冊",
      biome: "sanctum",
      npcIcon: "🐉",
      npcName: "聖殿守護龍魂",
      intro: "小數乘法、體積同天平方程就喺終極聖殿前面，集齊前面嘅實力衝擊最後傳說！",
      examId: "exam_sem2_b"
    }
  ];

  // -------------------------------------------------------------------------
  // 2. 全 14 單元地圖地點名與 NPC 對白
  // -------------------------------------------------------------------------
  const STAGE_LORE = {
    "5N1": {
      placeName: "星際數位雷達站",
      npcIcon: "📡",
      npcName: "雷達站長米高",
      preBattleLine: "億、萬、個三位分級法係你最強嘅防護罩，記得先畫分級線先讀數同四捨五入！",
      victoryLine: "好波！成個星際數位雷達已經同你同步完成！"
    },
    "5N2": {
      placeName: "通分魔法高塔",
      npcIcon: "🍕",
      npcName: "薄餅魔女小茜",
      preBattleLine: "唔同分母千祈唔好直接加減呀！先搵最小公倍數通分母，答案仲要記得約至最簡！",
      victoryLine: "通分塔點亮咗！你而家對分數加減已經好熟手！"
    },
    "5M1": {
      placeName: "幾何建築師工坊",
      npcIcon: "📐",
      npcName: "工坊大師阿樂",
      preBattleLine: "無論平行四邊形、三角形定梯形，記住「高一定要同底垂直」，咪俾斜邊呃到！",
      victoryLine: "完美分割同填補！你已經成為王國認可嘅面積建築師！"
    },
    "5N3": {
      placeName: "約簡斬擊道場",
      npcIcon: "⚔️",
      npcName: "道場師傅小狐",
      preBattleLine: "先打橫／交叉約簡先至乘，帶分數一定要先變假分數！有空去副任練熟面積模型就更穩！",
      victoryLine: "乾淨俐落嘅一刀斬！約簡絕招已經刻入你嘅劍法入面！"
    },
    "5A1": {
      placeName: "代數符號煉金室",
      npcIcon: "🧪",
      npcName: "鍊金術師艾瑪",
      preBattleLine: "寫簡寫記得數字放前面、省略「×」、分數線代除號、唔好寫 1m！砌算式留意前後次序！",
      victoryLine: "未知數魔法陣穩定發光啦！準備迎接進階數學機關！"
    },
    "5D1": {
      placeName: "王國統計瞭望台",
      npcIcon: "📊",
      npcName: "資料神探夏洛",
      preBattleLine: "睇複合棒形圖第一步必睇「圖例」同「一格代表幾多」，半格數值記得除一半！",
      victoryLine: "所有數據真相大白！呢份神探眼力對總評估好有幫助！"
    },
    "5E1": {
      placeName: "古今密碼神殿",
      npcIcon: "🏛️",
      npcName: "神殿考古學家",
      preBattleLine: "銀行大寫防塗改記得「元正／圓正」，羅馬數字左減右加、同字最多連續寫三次！",
      victoryLine: "千年古石板全部解碼成功，秘境寶藏屬於你！"
    },
    "5S1": {
      placeName: "魔法圓規天文台",
      npcIcon: "🧭",
      npcName: "天文台長雪兒",
      preBattleLine: "圓規兩腳張開嘅距離係「半徑」，直徑永遠係半徑嘅 2 倍，所有半徑長度一樣㗎！",
      victoryLine: "天體軌道畫得又圓又準，雪域大門向你敞開！"
    },
    "5N5": {
      placeName: "冰雪顛倒峽谷",
      npcIcon: "➗",
      npcName: "峽谷嚮導",
      preBattleLine: "分數除法秘訣正在趕工打造中，好快就會開放畀各位勇者挑戰！",
      victoryLine: "成功穿越冰雪峽谷！"
    },
    "5S2": {
      placeName: "水晶立體迷宮",
      npcIcon: "🧊",
      npcName: "水晶工匠",
      preBattleLine: "棱柱同棱錐嘅頂點同摺紙圖樣好快就會登場，敬請期待！",
      victoryLine: "成功破解水晶迷宮！"
    },
    "5E2": {
      placeName: "歐拉結晶密室",
      npcIcon: "💎",
      npcName: "秘境學者",
      preBattleLine: "歐拉公式隱藏秘境即將開放！",
      victoryLine: "解開幾何歐拉奧秘！"
    },
    "5N4": {
      placeName: "小數星辰橋",
      npcIcon: "💠",
      npcName: "星橋守衛",
      preBattleLine: "小數點跳躍與近似值副本籌備中！",
      victoryLine: "順利踏過星辰橋！"
    },
    "5M2": {
      placeName: "立方體巨石陣",
      npcIcon: "📦",
      npcName: "巨石陣建築師",
      preBattleLine: "長方體與不規則體積排水法挑戰準備中！",
      victoryLine: "體積測量挑戰完成！"
    },
    "5A2": {
      placeName: "終極天平王座",
      npcIcon: "⚖️",
      npcName: "王座守護靈",
      preBattleLine: "兩步簡易方程終極戰即將開啟！",
      victoryLine: "傳說級天平解鎖成功！"
    }
  };

  // -------------------------------------------------------------------------
  // 3. 副任務（小遊戲）委託劇情定義 ＋ 自動預設支援
  // -------------------------------------------------------------------------
  const SIDE_QUEST_LORE = {
    fm_ant_pantry: {
      giverIcon: "🐜",
      giverName: "糧倉管事豆豆",
      story: "冬天快到，糧倉螞蟻唔識分粟米同莓果嘅「部分的部分」，急需小勇者親手分派！",
      rewardHint: "對應主線《分數乘法》"
    },
    fm_chocolate_area: {
      giverIcon: "🍫",
      giverName: "甜品師傅可可",
      story: "王國宴會要切出精準面積比例嘅夾心朱古力，幫手用切刀睇穿乘積重疊區！",
      rewardHint: "對應主線《分數乘法》"
    },
    fm_scaling_sort: {
      giverIcon: "⚖️",
      giverName: "數感裁判阿平",
      story: "唔準拎筆硬計！淨係靠「真分數變細、乘 1 不變、帶分數變大」幫算式排好隊！",
      rewardHint: "對應主線《分數乘法》"
    },
    alg_gear_machine: {
      giverIcon: "⚙️",
      giverName: "齒輪工匠阿奇",
      story: "魔法齒輪機嘅乘號除號隱藏咗，放入數字寶石睇下點樣避免數字拼埋一齊中伏！",
      rewardHint: "對應主線《代數初步》"
    },
    alg_block_builder: {
      giverIcon: "🧩",
      giverName: "積木翻譯學徒",
      story: "村民成日將「少 5」寫反做「5 減未知數」，幫手用積木翻譯成正確代數簡寫！",
      rewardHint: "對應主線《代數初步》"
    },
    alg_mystery_scale: {
      giverIcon: "🎁",
      giverName: "盲盒店長小布",
      story: "未知重量嘅盲盒擺上天平啦！代入數值預測左右邊盤邊個重啲！",
      rewardHint: "對應主線《代數初步》"
    },
    an_chinese_cheque: {
      giverIcon: "🏮",
      giverName: "古風錢莊掌櫃",
      story: "支票寫錯一個零就大件事！幫手填啱防塗改中國大寫數字同「圓正」結尾！",
      rewardHint: "對應主線《5E1 古今數字》"
    },
    an_roman_forge: {
      giverIcon: "🏛️",
      giverName: "羅馬石碑工匠",
      story: "古羅馬神殿需要新石碑，記住 I、X、C 左減規矩同「唔可以連寫 4 次」！",
      rewardHint: "對應主線《5E1 古今數字》"
    },
    an_numeral_clash: {
      giverIcon: "⚖️",
      giverName: "古今交流使者",
      story: "左邊中國大寫、右邊羅馬石碑，快手換算成阿拉伯數字喺天平分高下！",
      rewardHint: "對應主線《5E1 古今數字》"
    }
  };

  function getSideQuestLore(game) {
    if (game && SIDE_QUEST_LORE[game.gameId]) {
      return SIDE_QUEST_LORE[game.gameId];
    }
    return {
      giverIcon: (game && game.icon) || "📜",
      giverName: "公會委託人",
      story: (game && game.shortDesc) || "完成呢項特別訓練委託，鍛鍊數學實戰力並為對應主線解鎖戰前應援 Buff！",
      rewardHint: "解鎖對應主線 Buff"
    };
  }

  // -------------------------------------------------------------------------
  // 4. EXP 等級成長曲線（Lv.1 - Lv.10）
  // -------------------------------------------------------------------------
  const LEVELS = [
    { level: 1, minExp: 0, title: "見習小勇者" },
    { level: 2, minExp: 120, title: "算術偵察兵" },
    { level: 3, minExp: 280, title: "約簡見習劍士" },
    { level: 4, minExp: 480, title: "通分魔法學徒" },
    { level: 5, minExp: 720, title: "幾何探險家" },
    { level: 6, minExp: 1000, title: "代數鍊金術師" },
    { level: 7, minExp: 1350, title: "分數騎士團長" },
    { level: 8, minExp: 1750, title: "王國首席智者" },
    { level: 9, minExp: 2200, title: "星辰大魔導師" },
    { level: 10, minExp: 2800, title: "傳說數學救世主" }
  ];

  function getLevelInfo(rawExp) {
    const exp = Math.max(0, Math.floor(Number(rawExp) || 0));
    let idx = 0;
    for (let i = 0; i < LEVELS.length; i++) {
      if (exp >= LEVELS[i].minExp) idx = i;
    }
    const cur = LEVELS[idx];
    const next = LEVELS[idx + 1] || null;
    const isMax = !next;
    const span = next ? Math.max(1, next.minExp - cur.minExp) : 1;
    const gainedInLevel = exp - cur.minExp;
    const pct = isMax ? 100 : Math.min(100, Math.max(0, Math.round((gainedInLevel / span) * 100)));
    return {
      level: cur.level,
      title: cur.title,
      exp,
      currentMin: cur.minExp,
      nextMin: next ? next.minExp : cur.minExp,
      pct,
      isMax,
      expToNext: next ? Math.max(0, next.minExp - exp) : 0
    };
  }

  // -------------------------------------------------------------------------
  // 5. RPG 道具與裝備商店目錄
  // -------------------------------------------------------------------------
  const SHOP_ITEMS = {
    consumables: [
      {
        id: "bag_fifty",
        category: "consumable",
        bagKey: "extraFiftyFifty",
        name: "透視鏡補給包",
        icon: "🔍",
        price: 80,
        desc: "進入主線課題副本時自動額外多 1 次「透視鏡」，幫你篩走兩個干擾項！"
      },
      {
        id: "bag_shield",
        category: "consumable",
        bagKey: "extraShield",
        name: "聖光護盾卷軸",
        icon: "🛡️",
        price: 100,
        desc: "進入主線課題副本時自動額外多 1 個「魔法護盾」，擋住怪獸反擊無扣血！"
      },
      {
        id: "bag_coin_boost",
        category: "consumable",
        bagKey: "coinBoost",
        name: "幸運金幣符",
        icon: "🍀",
        price: 120,
        desc: "下一場主線副本每題答對獲得金幣 ×1.5 倍（可同副任 Buff 疊加）！"
      }
    ],
    avatars: [
      {
        id: "avatar_default",
        category: "avatar",
        icon: "",
        name: "經典勇者拍檔",
        price: 0,
        desc: "隨累積金幣稱號自動進化（🦊 → 🐯 → 🦁 → 🐉）。"
      },
      {
        id: "avatar_cat",
        category: "avatar",
        icon: "🐱",
        name: "算術貓法師",
        price: 150,
        desc: "戴住魔法帽嘅機靈小貓，一眼看穿題目陷阱！"
      },
      {
        id: "avatar_panda",
        category: "avatar",
        icon: "🐼",
        name: "幾何熊貓俠",
        price: 250,
        desc: "擅長割補圖形同測量角度嘅功夫熊貓戰士。"
      },
      {
        id: "avatar_unicorn",
        category: "avatar",
        icon: "🦄",
        name: "星辰獨角騎士",
        price: 400,
        desc: "踏住星光奔馳分數王國嘅傳奇騎士拍檔。"
      },
      {
        id: "avatar_dragon",
        category: "avatar",
        icon: "🐉",
        name: "金龍聖使",
        price: 600,
        desc: "數學聖殿認證嘅黃金小龍，威風登場！"
      }
    ],
    auras: [
      {
        id: "aura_none",
        category: "aura",
        icon: "🗡️",
        name: "初心者木劍",
        price: 0,
        desc: "伴隨你由數海啟程平原出發嘅冒險初心。"
      },
      {
        id: "aura_bolt",
        category: "aura",
        icon: "⚡",
        name: "約簡雷光劍",
        price: 180,
        desc: "斬擊約簡特別順手嘅閃電配劍外觀！"
      },
      {
        id: "aura_staff",
        category: "aura",
        icon: "🔮",
        name: "代數星辰杖",
        price: 300,
        desc: "蘊含未知數魔力嘅星辰法杖外觀。"
      },
      {
        id: "aura_crown",
        category: "aura",
        icon: "👑",
        name: "王國守護光環",
        price: 450,
        desc: "閃耀全王國嘅榮耀光環稱號裝飾。"
      }
    ]
  };

  function findShopItem(itemId) {
    return (
      SHOP_ITEMS.consumables.find((i) => i.id === itemId) ||
      SHOP_ITEMS.avatars.find((i) => i.id === itemId) ||
      SHOP_ITEMS.auras.find((i) => i.id === itemId) ||
      null
    );
  }

  // -------------------------------------------------------------------------
  // 6. 副任務對主線戰前應援 Buff 計算
  // -------------------------------------------------------------------------
  function getTopicSideQuestBuff(topicId, userSave) {
    const games =
      topicId && window.P5MiniGames && typeof window.P5MiniGames.getTopicGames === "function"
        ? window.P5MiniGames.getTopicGames(topicId)
        : [];
    const total = games.length;
    if (total === 0) {
      return {
        hasGames: false,
        total: 0,
        cleared: 0,
        level: 0,
        maxLevel: 0,
        freeShieldStart: false,
        extraShield: 0,
        extraFiftyFifty: 0,
        coinMultiplier: 1,
        bonusExpPerQ: 0,
        awakened: false,
        label: "本單元暫無副任",
        tags: [],
        nextGoalText: ""
      };
    }

    const mgRecords = (userSave && userSave.minigames) || {};
    const cleared = games.filter((g) => mgRecords[g.gameId] && mgRecords[g.gameId].exploreCleared).length;
    const maxLevel = total >= 3 ? 3 : total;

    let level = 0;
    if (cleared >= 1) level = 1;
    if (cleared >= 2) level = 2;
    if (cleared >= Math.min(3, total) && total >= 3) level = 3;

    const freeShieldStart = level >= 1;
    const extraShield = level >= 1 ? 1 : 0;
    const extraFiftyFifty = level >= 2 ? 1 : 0;
    const coinMultiplier = level >= 2 ? 1.2 : 1;
    const bonusExpPerQ = level >= 3 ? 15 : 0;
    const awakened = level >= 3;

    const tags = [];
    if (freeShieldStart) tags.push("🛡️ 開場護盾 +1 盾");
    if (extraFiftyFifty > 0) tags.push("🔍 +1 透視鏡");
    if (coinMultiplier > 1) tags.push("🪙 金幣 ×1.2");
    if (bonusExpPerQ > 0) tags.push(`✨ 覺醒 +${bonusExpPerQ} EXP／題`);

    let nextGoalText = "";
    if (level === 0) {
      nextGoalText = "完成任意 1 款課題小遊戲「探索闖關」，即可解鎖主線開場免費護盾！";
    } else if (level === 1 && total >= 2) {
      nextGoalText = "再通關多 1 款小遊戲，升級至 Lv.2（額外透視鏡＋金幣 ×1.2）！";
    } else if (level === 2 && total >= 3) {
      nextGoalText = "通關全部 3 款小遊戲，覺醒 Lv.3 MAX（每題額外 +15 EXP）！";
    } else {
      nextGoalText = "已達最高應援等級！全部戰前加成將於主線副本自動生效！";
    }

    return {
      hasGames: true,
      total,
      cleared,
      level,
      maxLevel,
      freeShieldStart,
      extraShield,
      extraFiftyFifty,
      coinMultiplier,
      bonusExpPerQ,
      awakened,
      label: level > 0 ? `副任應援 Lv.${level}${awakened ? " MAX" : ""}` : `副任應援未解鎖（0／${total}）`,
      tags,
      nextGoalText
    };
  }

  // -------------------------------------------------------------------------
  // 7. 勇者目前穿戴與等級檔案解析
  // -------------------------------------------------------------------------
  function getHeroProfile(userSave, fallbackRank) {
    const rpg = (userSave && userSave.rpg) || {};
    const exp = Number(rpg.exp) || 0;
    const levelInfo = getLevelInfo(exp);
    const rank = fallbackRank || { icon: "🦊", title: "Lv.1 見習小勇者" };

    const eqAvatar = findShopItem(rpg.equippedAvatar || "avatar_default");
    const icon = eqAvatar && eqAvatar.icon ? eqAvatar.icon : rank.icon || "🦊";

    const eqAura = findShopItem(rpg.equippedAura || "aura_none");
    const auraIcon = eqAura ? eqAura.icon : "🗡️";
    const auraLabel = eqAura ? eqAura.name : "初心者木劍";

    return {
      icon,
      auraIcon,
      auraLabel,
      levelInfo,
      rank
    };
  }

  // -------------------------------------------------------------------------
  // 8. 繪本風互動世界地圖 SVG＋觸控節點生成器
  // -------------------------------------------------------------------------
  function getBiomeBackdropSVG(biome) {
    if (biome === "plains") {
      return `
        <svg viewBox="0 0 800 220" preserveAspectRatio="none" class="w-full h-full opacity-75">
          <circle cx="90" cy="46" r="24" fill="#FEF08A" opacity="0.85" />
          <ellipse cx="220" cy="48" rx="48" ry="16" fill="#FFFFFF" opacity="0.7" />
          <ellipse cx="590" cy="38" rx="58" ry="18" fill="#FFFFFF" opacity="0.65" />
          <path d="M0 185 Q160 120 340 165 T660 150 T800 175 L800 220 L0 220 Z" fill="#A7F3D0" opacity="0.55" />
          <path d="M0 198 Q240 148 480 184 T800 168 L800 220 L0 220 Z" fill="#6EE7B7" opacity="0.45" />
        </svg>`;
    }
    if (biome === "sky") {
      return `
        <svg viewBox="0 0 800 220" preserveAspectRatio="none" class="w-full h-full opacity-80">
          <circle cx="705" cy="44" r="20" fill="#FDE68A" opacity="0.8" />
          <circle cx="150" cy="36" r="3" fill="#A855F7" opacity="0.5" />
          <circle cx="430" cy="26" r="3.5" fill="#6366F1" opacity="0.5" />
          <ellipse cx="145" cy="175" rx="95" ry="22" fill="#DDD6FE" opacity="0.65" />
          <ellipse cx="420" cy="155" rx="115" ry="24" fill="#E9D5FF" opacity="0.6" />
          <ellipse cx="680" cy="170" rx="95" ry="22" fill="#C7D2FE" opacity="0.65" />
        </svg>`;
    }
    if (biome === "frost") {
      return `
        <svg viewBox="0 0 800 220" preserveAspectRatio="none" class="w-full h-full opacity-80">
          <polygon points="40,220 150,95 260,220" fill="#BAE6FD" opacity="0.65" />
          <polygon points="150,95 190,140 145,132 115,142" fill="#FFFFFF" opacity="0.85" />
          <polygon points="340,220 470,82 600,220" fill="#E0F2FE" opacity="0.7" />
          <polygon points="470,82 515,132 465,124 428,136" fill="#FFFFFF" opacity="0.9" />
          <polygon points="560,220 690,108 810,220" fill="#BAE6FD" opacity="0.6" />
        </svg>`;
    }
    return `
      <svg viewBox="0 0 800 220" preserveAspectRatio="none" class="w-full h-full opacity-80">
        <rect x="65" y="95" width="22" height="125" rx="4" fill="#FED7AA" opacity="0.55" />
        <rect x="710" y="95" width="22" height="125" rx="4" fill="#FED7AA" opacity="0.55" />
        <path d="M0 190 Q200 145 400 175 T800 165 L800 220 L0 220 Z" fill="#FDBA74" opacity="0.35" />
        <circle cx="400" cy="48" r="24" fill="#FDE047" opacity="0.5" />
      </svg>`;
  }

  function renderChapterMapHTML(chapter, units, examMeta, ctx) {
    const esc = ctx.escapeHtml;
    const coreUnits = units.filter((u) => !u.isBonus);
    const bonusUnits = units.filter((u) => u.isBonus);

    const unlockedCoreCount = coreUnits.filter((u) => u.status === "unlocked").length;
    const earnedChapterStars = coreUnits.reduce((sum, u) => sum + (u.topicId ? Number(ctx.stars[u.topicId]) || 0 : 0), 0);
    const maxChapterStars = unlockedCoreCount * 3;
    const examSaved = examMeta && ctx.assessments ? ctx.assessments[examMeta.examId] : null;
    const examCleared = Boolean(examSaved && examSaved.bestScore >= 60);

    // 計算 4 個主線節點（3 核心單元 + 1 章節 BOSS）與路徑線狀態
    const mainNodes = [];
    coreUnits.slice(0, 3).forEach((unit, idx) => {
      const playCheck = ctx.isUnitPlayable(unit);
      const earned = unit.topicId ? Number(ctx.stars[unit.topicId]) || 0 : 0;
      const cleared = earned >= 1;
      const isCurrent = Boolean(ctx.activeMainQuest && ctx.activeMainQuest.type === "topic" && ctx.activeMainQuest.id === unit.topicId);
      const isSelected = Boolean(ctx.selectedNode && ctx.selectedNode.type === "topic" && ctx.selectedNode.id === (unit.topicId || unit.id));
      const lore = STAGE_LORE[unit.id] || {};
      const buff = unit.topicId ? ctx.getTopicBuff(unit.topicId) : { hasGames: false };

      mainNodes.push({
        kind: "topic",
        idx,
        keyId: unit.topicId || unit.id,
        unit,
        lore,
        buff,
        earned,
        cleared,
        unlocked: unit.status === "unlocked",
        playable: playCheck.playable,
        lockReason: playCheck.reason || "",
        isCurrent,
        isSelected,
        waveOffsetClass: idx % 2 === 0 ? "sm:mt-6" : "sm:mb-6"
      });
    });

    if (examMeta) {
      const examCheck = ctx.isExamPlayable(examMeta);
      const isCurrentBoss = Boolean(ctx.activeMainQuest && ctx.activeMainQuest.type === "exam" && ctx.activeMainQuest.id === examMeta.examId);
      const isSelectedBoss = Boolean(ctx.selectedNode && ctx.selectedNode.type === "exam" && ctx.selectedNode.id === examMeta.examId);
      mainNodes.push({
        kind: "exam",
        idx: 3,
        keyId: examMeta.examId,
        examMeta,
        bestScore: examSaved && typeof examSaved.bestScore === "number" ? examSaved.bestScore : null,
        cleared: examCleared,
        unlocked: Boolean(examCheck.unlocked),
        playable: examCheck.playable,
        lockReason: examCheck.reason || "",
        isCurrent: isCurrentBoss,
        isSelected: isSelectedBoss,
        waveOffsetClass: "sm:mb-6"
      });
    }

    // SVG 路徑座標對應 4 欄中心 (100, 300, 500, 700) 與上下波動 (105 / 55)
    const pts = [
      { x: 100, y: 102 },
      { x: 300, y: 54 },
      { x: 500, y: 102 },
      { x: 700, y: 54 }
    ];
    let trailPathsHtml = "";
    for (let i = 0; i < mainNodes.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const cx1 = a.x + 85;
      const cx2 = b.x - 85;
      const segDone = mainNodes[i].cleared;
      const segOpen = mainNodes[i + 1].playable;
      const strokeColor = segDone ? "#10B981" : segOpen ? "#F59E0B" : "#94A3B8";
      const dash = segDone ? "" : 'stroke-dasharray="9 7"';
      trailPathsHtml += `<path d="M ${a.x} ${a.y} C ${cx1} ${a.y}, ${cx2} ${b.y}, ${b.x} ${b.y}" fill="none" stroke="${strokeColor}" stroke-width="${segDone ? 6 : 4}" stroke-linecap="round" ${dash} opacity="${segDone || segOpen ? 0.9 : 0.45}" />`;
    }

    const nodesHtml = mainNodes
      .map((node) => {
        if (node.kind === "topic") {
          const u = node.unit;
          const placeTitle = node.lore.placeName || u.unitTitle;
          const stateClass = !node.unlocked
            ? "rpg-node-locked"
            : !node.playable
            ? "rpg-node-strict-locked"
            : node.isCurrent
            ? "rpg-node-current"
            : node.cleared
            ? "rpg-node-cleared"
            : "rpg-node-open";
          const selClass = node.isSelected ? "rpg-node-selected" : "";
          const starsHtml = node.unlocked
            ? [1, 2, 3]
                .map((s) => `<span class="${s <= node.earned ? "text-amber-400" : "text-slate-300"} text-sm leading-none">★</span>`)
                .join("")
            : `<span class="text-[11px] font-black text-slate-400">🔒 籌備中</span>`;

          const buffBadge = node.buff.hasGames
            ? `<span class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black ${
                node.buff.level > 0
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                  : "bg-sky-50 text-sky-700 border border-sky-200"
              }">📜 ${node.buff.level > 0 ? `Buff Lv.${node.buff.level}` : `副任 ${node.buff.cleared}／${node.buff.total}`}</span>`
            : "";

          const heroPawnHtml = node.isCurrent
            ? `<div class="rpg-hero-pawn" aria-label="目前主線位置">
                 <span class="rpg-hero-tag">🌟 主線</span>
                 <span class="rpg-hero-emoji">${esc(ctx.heroIcon)}</span>
               </div>`
            : "";

          return `
            <div class="relative flex flex-col items-center justify-center ${node.waveOffsetClass}">
              ${heroPawnHtml}
              <button type="button"
                data-map-node="topic"
                data-node-id="${esc(node.keyId)}"
                onclick="selectMapNode('topic', '${esc(node.keyId)}')"
                class="rpg-node-btn ${stateClass} ${selClass}">
                <span class="text-2xl sm:text-3xl leading-none">${node.playable || node.unlocked ? u.icon || "📘" : "🔒"}</span>
                ${
                  !node.playable && node.unlocked
                    ? `<span class="rpg-node-lock-badge" title="${esc(node.lockReason)}">🔒</span>`
                    : ""
                }
              </button>
              <div class="mt-1.5 text-center max-w-[140px]">
                <div class="text-[10px] font-black uppercase tracking-wider text-indigo-700/80">第 ${node.idx + 1} 站 · ${esc(u.id)}</div>
                <div class="text-xs sm:text-sm font-black text-slate-900 leading-tight line-clamp-2">${esc(placeTitle)}</div>
                <div class="mt-0.5 flex items-center justify-center gap-0.5">${starsHtml}</div>
                ${buffBadge}
              </div>
            </div>
          `;
        }

        // BOSS 節點
        const meta = node.examMeta;
        const bossState = !node.unlocked
          ? "rpg-node-locked"
          : !node.playable
          ? "rpg-node-strict-locked"
          : node.isCurrent
          ? "rpg-node-current"
          : node.cleared
          ? "rpg-node-cleared"
          : "rpg-node-boss";
        const selClass = node.isSelected ? "rpg-node-selected" : "";
        const heroPawnHtml = node.isCurrent
          ? `<div class="rpg-hero-pawn" aria-label="目前主線位置">
               <span class="rpg-hero-tag">👑 BOSS</span>
               <span class="rpg-hero-emoji">${esc(ctx.heroIcon)}</span>
             </div>`
          : "";
        const scoreTag = node.bestScore !== null
          ? `<span class="text-[11px] font-black ${node.cleared ? "text-emerald-700" : "text-orange-700"}">最高 ${node.bestScore} 分</span>`
          : node.unlocked
          ? `<span class="text-[11px] font-black text-rose-600">👑 小 BOSS</span>`
          : `<span class="text-[11px] font-black text-slate-400">🔒 待解鎖</span>`;

        return `
          <div class="relative flex flex-col items-center justify-center ${node.waveOffsetClass}">
            ${heroPawnHtml}
            <button type="button"
              data-map-node="exam"
              data-node-id="${esc(meta.examId)}"
              onclick="selectMapNode('exam', '${esc(meta.examId)}')"
              class="rpg-node-btn ${bossState} ${selClass}">
              <span class="text-2xl sm:text-3xl leading-none">${node.unlocked ? meta.bossIcon : "🔒"}</span>
            </button>
            <div class="mt-1.5 text-center max-w-[145px]">
              <div class="text-[10px] font-black text-rose-700">章節守關 BOSS</div>
              <div class="text-xs sm:text-sm font-black text-slate-900 leading-tight">${esc(meta.bossName)}</div>
              <div class="mt-0.5">${scoreTag}</div>
            </div>
          </div>
        `;
      })
      .join("");

    const bonusHtml = bonusUnits.length
      ? `<div class="relative z-10 mt-3 pt-3 border-t-2 border-dashed border-amber-300/70 flex flex-wrap items-center justify-center gap-3">
          ${bonusUnits
            .map((bu) => {
              const bPlay = ctx.isUnitPlayable(bu);
              const bStars = bu.topicId ? Number(ctx.stars[bu.topicId]) || 0 : 0;
              const bLore = STAGE_LORE[bu.id] || {};
              const bBuff = bu.topicId ? ctx.getTopicBuff(bu.topicId) : { hasGames: false };
              const bSelected = Boolean(ctx.selectedNode && ctx.selectedNode.type === "topic" && ctx.selectedNode.id === (bu.topicId || bu.id));
              return `
                <button type="button"
                  data-map-node="topic"
                  data-node-id="${esc(bu.topicId || bu.id)}"
                  onclick="selectMapNode('topic', '${esc(bu.topicId || bu.id)}')"
                  class="rpg-bonus-island flex items-center gap-3 px-4 py-2.5 rounded-2xl border-2 transition text-left ${
                    bu.status === "unlocked"
                      ? "bg-amber-50/95 hover:bg-amber-100 border-amber-400 shadow-sm"
                      : "bg-slate-100/80 border-slate-300 opacity-75"
                  } ${bSelected ? "ring-4 ring-indigo-400" : ""}">
                  <span class="w-11 h-11 rounded-2xl bg-white border border-amber-300 flex items-center justify-center text-2xl shrink-0">
                    ${bPlay.playable || bu.status === "unlocked" ? bu.icon : "🔒"}
                  </span>
                  <div>
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="bonus-badge text-[10px] font-black px-2 py-0.5 rounded-full">✨ 增潤秘境</span>
                      <span class="text-xs font-black text-amber-950">${esc(bLore.placeName || bu.unitTitle)} (${esc(bu.id)})</span>
                    </div>
                    <div class="flex items-center gap-2 mt-0.5 text-[11px] font-bold text-slate-600">
                      <span>${bu.status === "unlocked" ? `★ ${bStars}／3` : "籌備中"}</span>
                      ${bBuff.hasGames ? `<span class="text-emerald-700 font-black">· 📜 ${bBuff.level > 0 ? `Buff Lv.${bBuff.level}` : `副任 ${bBuff.cleared}／${bBuff.total}`}</span>` : ""}
                      ${!bPlay.playable && bu.status === "unlocked" ? `<span class="text-rose-600 font-black">· 🔒 嚴格模式鎖定</span>` : ""}
                    </div>
                  </div>
                </button>
              `;
            })
            .join("")}
        </div>`
      : "";

    return `
      <div class="rpg-map-stage biome-${esc(chapter.biome)} rounded-3xl border-2 p-4 sm:p-5 relative overflow-hidden shadow-sm">
        <div class="absolute inset-0 pointer-events-none">${getBiomeBackdropSVG(chapter.biome)}</div>

        <div class="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-2.5">
            <span class="w-11 h-11 rounded-2xl bg-white/90 border border-white shadow-sm flex items-center justify-center text-2xl shrink-0">${chapter.npcIcon}</span>
            <div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[11px] font-black">${esc(chapter.chapterNum)}</span>
                <span class="text-xs font-extrabold text-slate-700">${esc(chapter.semesterLabel)}</span>
              </div>
              <h4 class="text-base sm:text-lg font-black text-slate-900">${esc(chapter.name)}</h4>
            </div>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-3 py-1 rounded-full bg-white/90 border border-amber-300 text-amber-900 text-xs font-black">
              ⭐ ${earnedChapterStars} ／ ${maxChapterStars} 星
            </span>
            <span class="px-3 py-1 rounded-full ${
              examCleared ? "bg-emerald-600 text-white" : "bg-white/90 border border-slate-200 text-slate-700"
            } text-xs font-black">
              ${examCleared ? "👑 BOSS 已破關" : "👑 BOSS 待討伐"}
            </span>
          </div>
        </div>

        <div class="relative z-10 bg-white/80 backdrop-blur-sm rounded-2xl px-3.5 py-2 border border-white/80 text-xs font-bold text-slate-700 mb-4 flex items-center gap-2">
          <span class="font-black text-indigo-900 shrink-0">${esc(chapter.npcName)}：</span>
          <span>「${esc(chapter.intro)}」</span>
        </div>

        <div class="relative z-10 py-2">
          <svg viewBox="0 0 800 156" preserveAspectRatio="none" class="hidden sm:block absolute inset-x-0 top-2 w-full h-40 pointer-events-none">
            ${trailPathsHtml}
          </svg>
          <div class="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-2 items-center min-h-[168px]">
            ${nodesHtml}
          </div>
        </div>

        ${bonusHtml}
      </div>
    `;
  }

  window.P5RpgWorld = {
    CHAPTERS,
    STAGE_LORE,
    SIDE_QUEST_LORE,
    LEVELS,
    SHOP_ITEMS,
    getSideQuestLore,
    getLevelInfo,
    findShopItem,
    getTopicSideQuestBuff,
    getHeroProfile,
    renderChapterMapHTML
  };
})();
