const assert = require('node:assert/strict');
const test = require('node:test');

const {findNextEditableCell} = require('../static/sudoku-navigation.js');

test('arrow navigation skips prefilled and hinted cells', () => {
  const inputs = Array.from({length: 81}, (_, index) => ({
    disabled: index === 1 || index === 2,
    index
  }));

  assert.equal(findNextEditableCell(inputs, 0, 0, 0, 1, 9).index, 3);
});

test('arrow navigation stops at board edges', () => {
  const inputs = Array.from({length: 81}, () => ({disabled: false}));

  assert.equal(findNextEditableCell(inputs, 0, 0, -1, 0, 9), null);
  assert.equal(findNextEditableCell(inputs, 8, 8, 0, 1, 9), null);
});
