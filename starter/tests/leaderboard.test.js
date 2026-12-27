const assert = require('node:assert/strict');
const test = require('node:test');

const {
  addScore,
  normalizePlayerName,
  topScores
} = require('../static/leaderboard.js');

function score(gameId, timeSeconds, hintsUsed, savedAt = 1) {
  return {
    gameId,
    name: gameId,
    difficulty: 'Medium',
    timeSeconds,
    hintsUsed,
    savedAt
  };
}

test('sorts scores by time and then by hints used', () => {
  const scores = [
    score('slower', 70, 0),
    score('tie-more-hints', 60, 2),
    score('tie-fewer-hints', 60, 1)
  ];

  assert.deepEqual(
    topScores(scores).map(entry => entry.gameId),
    ['tie-fewer-hints', 'tie-more-hints', 'slower']
  );
});

test('limits displayed scores to the ten best entries', () => {
  const scores = Array.from({length: 12}, (_, index) => (
    score(`game-${index}`, 12 - index, 0)
  ));

  const bestScores = topScores(scores);

  assert.equal(bestScores.length, 10);
  assert.deepEqual(
    bestScores.map(entry => entry.timeSeconds),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  );
});

test('does not add the same completed game twice', () => {
  const existingScore = score('same-game', 42, 1);
  const result = addScore(
    [existingScore],
    {...existingScore, name: 'Another submission', savedAt: 2}
  );

  assert.equal(result.added, false);
  assert.equal(result.reason, 'duplicate');
  assert.deepEqual(result.scores, [existingScore]);
});

test('rejects empty names after trimming whitespace', () => {
  assert.equal(normalizePlayerName('   '), null);
  assert.equal(normalizePlayerName('  Alex  '), 'Alex');
});
