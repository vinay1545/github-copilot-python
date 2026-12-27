(function (root, factory) {
  const themePreferences = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = themePreferences;
  }
  root.SudokuTheme = themePreferences;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const STORAGE_KEY = 'sudokuTheme';
  const LIGHT_THEME = 'light';
  const DARK_THEME = 'dark';

  function loadThemePreference(storage) {
    const savedTheme = storage.getItem(STORAGE_KEY);
    return savedTheme === DARK_THEME ? DARK_THEME : LIGHT_THEME;
  }

  function saveThemePreference(theme, storage) {
    if (theme !== LIGHT_THEME && theme !== DARK_THEME) {
      throw new TypeError('theme must be "light" or "dark"');
    }
    storage.setItem(STORAGE_KEY, theme);
  }

  function toggleTheme(theme) {
    if (theme !== LIGHT_THEME && theme !== DARK_THEME) {
      throw new TypeError('theme must be "light" or "dark"');
    }
    return theme === DARK_THEME ? LIGHT_THEME : DARK_THEME;
  }

  return {
    loadThemePreference,
    saveThemePreference,
    toggleTheme
  };
});
