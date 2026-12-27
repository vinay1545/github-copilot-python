(function (root, factory) {
  const sudokuNavigation = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = sudokuNavigation;
  }
  root.SudokuNavigation = sudokuNavigation;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function findNextEditableCell(inputs, row, col, rowStep, colStep, size) {
    let targetRow = row + rowStep;
    let targetCol = col + colStep;
    while (
      targetRow >= 0
      && targetRow < size
      && targetCol >= 0
      && targetCol < size
    ) {
      const target = inputs[targetRow * size + targetCol];
      if (!target.disabled) return target;
      targetRow += rowStep;
      targetCol += colStep;
    }
    return null;
  }

  return {findNextEditableCell};
});
