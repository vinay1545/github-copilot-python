const assert = require('node:assert/strict');
const test = require('node:test');

const {
  loadThemePreference,
  saveThemePreference,
  toggleTheme
} = require('../static/theme.js');

function createStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    }
  };
}

test('restores a saved theme preference', () => {
  const storage = createStorage();
  saveThemePreference('dark', storage);

  assert.equal(loadThemePreference(storage), 'dark');
});

test('switches between light and dark themes', () => {
  assert.equal(toggleTheme('light'), 'dark');
  assert.equal(toggleTheme('dark'), 'light');
});

test('uses light mode when storage contains an unrecognized theme', () => {
  const storage = createStorage();
  storage.setItem('sudokuTheme', 'sepia');

  assert.equal(loadThemePreference(storage), 'light');
});
