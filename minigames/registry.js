/* =========================================================================
   P5-Math-Quest 互動小遊戲卡帶註冊表 (Mini-Game Registry)
   所有獨立課題小遊戲（minigames/mg_*.js）均透過此介面掛載至對應單元。
   ========================================================================= */
(function () {
  const topicGamesMap = Object.create(null);

  function registerTopicGames(topicId, gamesArray) {
    if (!topicId || !Array.isArray(gamesArray)) return;
    const existing = Array.isArray(topicGamesMap[topicId]) ? topicGamesMap[topicId] : [];
    const merged = existing.slice();

    gamesArray.forEach((game) => {
      if (!game || !game.gameId) return;
      const normalized = Object.assign({}, game, { topicId: game.topicId || topicId });
      const idx = merged.findIndex((g) => g.gameId === normalized.gameId);
      if (idx >= 0) merged[idx] = normalized;
      else merged.push(normalized);
    });

    topicGamesMap[topicId] = merged;
  }

  function getTopicGames(topicId) {
    if (!topicId || !Array.isArray(topicGamesMap[topicId])) return [];
    return topicGamesMap[topicId].slice();
  }

  function hasTopicGames(topicId) {
    return getTopicGames(topicId).length > 0;
  }

  function getGame(topicId, gameId) {
    return getTopicGames(topicId).find((g) => g.gameId === gameId) || null;
  }

  function getRegisteredTopicIds() {
    return Object.keys(topicGamesMap);
  }

  function getAllGames() {
    return Object.keys(topicGamesMap).reduce((list, topicId) => {
      return list.concat(getTopicGames(topicId));
    }, []);
  }

  window.P5MiniGames = {
    registerTopicGames,
    getTopicGames,
    hasTopicGames,
    getGame,
    getRegisteredTopicIds,
    getAllGames
  };
})();
