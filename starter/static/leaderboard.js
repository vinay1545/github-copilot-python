(function (root, factory) {
  const leaderboard = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = leaderboard;
  }
  root.SudokuLeaderboard = leaderboard;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const MAX_SCORES = 10;
  const DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard']);

  function normalizePlayerName(name) {
    if (typeof name !== 'string') return null;
    const trimmedName = name.trim();
    return trimmedName || null;
  }

  function isValidScore(score) {
    return score !== null
      && typeof score === 'object'
      && typeof score.gameId === 'string'
      && score.gameId.length > 0
      && normalizePlayerName(score.name) !== null
      && DIFFICULTIES.has(score.difficulty)
      && Number.isSafeInteger(score.timeSeconds)
      && score.timeSeconds >= 0
      && Number.isSafeInteger(score.hintsUsed)
      && score.hintsUsed >= 0
      && Number.isSafeInteger(score.savedAt)
      && score.savedAt >= 0;
  }

  function topScores(scores) {
    if (!Array.isArray(scores)) return [];
    return scores
      .filter(isValidScore)
      .slice()
      .sort((left, right) => (
        left.timeSeconds - right.timeSeconds
        || left.hintsUsed - right.hintsUsed
        || left.savedAt - right.savedAt
      ))
      .slice(0, MAX_SCORES);
  }

  function parseScores(serializedScores) {
    if (typeof serializedScores !== 'string' || serializedScores.length === 0) {
      return [];
    }
    try {
      const scores = JSON.parse(serializedScores);
      return topScores(scores);
    } catch (error) {
      return [];
    }
  }

  function addScore(scores, score) {
    const validScores = Array.isArray(scores) ? scores.filter(isValidScore) : [];
    if (!isValidScore(score)) {
      return {scores: topScores(validScores), added: false, reason: 'invalid'};
    }
    if (validScores.some(existing => existing.gameId === score.gameId)) {
      return {scores: topScores(validScores), added: false, reason: 'duplicate'};
    }
    return {
      scores: topScores([...validScores, score]),
      added: true,
      reason: null
    };
  }

  return {
    addScore,
    normalizePlayerName,
    parseScores,
    topScores
  };
});
