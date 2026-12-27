// Client-side rendering and interaction for the Flask-backed Sudoku
const SIZE = 9;
const ARROW_MOVEMENTS = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1]
};
let puzzle = [];
let timerInterval = null;
let elapsedSeconds = 0;
let hintsUsed = 0;
let gameCompleted = false;
let currentGameId = null;
let currentDifficulty = 'Medium';
let scoreSubmitted = false;
let currentTheme = 'light';
const LEADERBOARD_STORAGE_KEY = 'sudokuLeaderboard';

function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;
  const toggleButton = document.getElementById('theme-toggle');
  const isDark = theme === 'dark';
  toggleButton.innerText = isDark ? 'Light Mode' : 'Dark Mode';
  toggleButton.setAttribute('aria-pressed', String(isDark));
}

function initializeTheme() {
  const themeMessage = document.getElementById('theme-message');
  try {
    applyTheme(window.SudokuTheme.loadThemePreference(window.localStorage));
  } catch (error) {
    applyTheme('light');
    themeMessage.innerText = 'Unable to load the saved theme preference.';
  }
}

function toggleTheme() {
  const themeMessage = document.getElementById('theme-message');
  const nextTheme = window.SudokuTheme.toggleTheme(currentTheme);
  applyTheme(nextTheme);
  try {
    window.SudokuTheme.saveThemePreference(nextTheme, window.localStorage);
    themeMessage.innerText = '';
  } catch (error) {
    themeMessage.innerText = 'Theme changed, but the preference could not be saved.';
  }
}

function createGameId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function updateTimerDisplay() {
  document.getElementById('timer').innerText = formatTime(elapsedSeconds);
}

function stopTimer() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resetTimer() {
  stopTimer();
  elapsedSeconds = 0;
  updateTimerDisplay();
}

function startTimer() {
  stopTimer();
  timerInterval = setInterval(() => {
    elapsedSeconds += 1;
    updateTimerDisplay();
  }, 1000);
}

function createBoardElement() {
  const boardDiv = document.getElementById('sudoku-board');
  boardDiv.innerHTML = '';
  for (let i = 0; i < SIZE; i++) {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'sudoku-row';
    rowDiv.setAttribute('role', 'group');
    rowDiv.setAttribute('aria-label', `Row ${i + 1}`);
    for (let j = 0; j < SIZE; j++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.inputMode = 'numeric';
      input.className = 'sudoku-cell';
      const blockTone = (Math.floor(i / 3) + Math.floor(j / 3)) % 2;
      input.classList.add(blockTone === 0 ? 'block-tone-a' : 'block-tone-b');
      input.dataset.row = i;
      input.dataset.col = j;
      input.setAttribute('aria-label', `Row ${i + 1}, column ${j + 1}`);
      input.addEventListener('input', (e) => {
        const val = e.target.value.replace(/[^1-9]/g, '');
        e.target.value = val;
        e.target.classList.remove('incorrect');
        e.target.removeAttribute('aria-invalid');
      });
      input.addEventListener('keydown', (event) => {
        const movement = ARROW_MOVEMENTS[event.key];
        if (!movement) return;
        const inputs = document.getElementById('sudoku-board').getElementsByTagName('input');
        const nextCell = window.SudokuNavigation.findNextEditableCell(
          inputs,
          i,
          j,
          movement[0],
          movement[1],
          SIZE
        );
        if (nextCell) {
          event.preventDefault();
          nextCell.focus();
        }
      });
      rowDiv.appendChild(input);
    }
    boardDiv.appendChild(rowDiv);
  }
}

function renderPuzzle(puz) {
  puzzle = puz;
  createBoardElement();
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      const val = puzzle[i][j];
      const inp = inputs[idx];
      if (val !== 0) {
        inp.value = val;
        inp.disabled = true;
        inp.classList.add('prefilled');
      } else {
        inp.value = '';
        inp.disabled = false;
      }
    }
  }
}

async function newGame() {
  resetTimer();
  hintsUsed = 0;
  gameCompleted = false;
  currentGameId = null;
  scoreSubmitted = false;
  document.getElementById('hint-count').innerText = hintsUsed;
  document.getElementById('hint-button').disabled = true;
  document.getElementById('score-entry').hidden = true;
  document.getElementById('player-name').value = '';
  document.getElementById('player-name').disabled = false;
  document.getElementById('save-score').disabled = false;
  document.getElementById('score-message').innerText = '';

  const difficulty = document.getElementById('difficulty').value;
  const res = await fetch(`/new?difficulty=${encodeURIComponent(difficulty)}`);
  const data = await res.json();
  if (!res.ok || !data.puzzle) {
    const msg = document.getElementById('message');
    msg.style.color = 'var(--error-color)';
    msg.innerText = data.error || 'Unable to start a new game.';
    return;
  }
  renderPuzzle(data.puzzle);
  currentGameId = createGameId();
  currentDifficulty = difficulty;
  document.getElementById('hint-button').disabled = false;
  document.getElementById('message').innerText = '';
  startTimer();
}

function renderLeaderboard(scores) {
  const entries = document.getElementById('leaderboard-entries');
  entries.replaceChildren();
  if (scores.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.textContent = 'No scores yet.';
    row.appendChild(cell);
    entries.appendChild(row);
    return;
  }

  scores.forEach((score, index) => {
    const row = document.createElement('tr');
    [
      index + 1,
      score.name,
      score.difficulty,
      formatTime(score.timeSeconds),
      score.hintsUsed
    ].forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.appendChild(cell);
    });
    entries.appendChild(row);
  });
}

function loadLeaderboard() {
  try {
    const scores = window.SudokuLeaderboard.parseScores(
      window.localStorage.getItem(LEADERBOARD_STORAGE_KEY)
    );
    renderLeaderboard(scores);
  } catch (error) {
    document.getElementById('score-message').innerText =
      'Unable to load saved scores from browser storage.';
  }
}

function saveScore() {
  const scoreMessage = document.getElementById('score-message');
  const playerNameInput = document.getElementById('player-name');
  if (!gameCompleted || !currentGameId || scoreSubmitted) return;

  const name = window.SudokuLeaderboard.normalizePlayerName(playerNameInput.value);
  if (name === null) {
    scoreMessage.innerText = 'Enter a player name before saving.';
    playerNameInput.focus();
    return;
  }

  const score = {
    gameId: currentGameId,
    name,
    difficulty: currentDifficulty,
    timeSeconds: elapsedSeconds,
    hintsUsed,
    savedAt: Date.now()
  };
  try {
    const currentScores = window.SudokuLeaderboard.parseScores(
      window.localStorage.getItem(LEADERBOARD_STORAGE_KEY)
    );
    const result = window.SudokuLeaderboard.addScore(currentScores, score);
    if (!result.added) {
      scoreMessage.innerText = result.reason === 'duplicate'
        ? 'This game has already been saved.'
        : 'Unable to save this score.';
      return;
    }

    window.localStorage.setItem(
      LEADERBOARD_STORAGE_KEY,
      JSON.stringify(result.scores)
    );
    scoreSubmitted = true;
    renderLeaderboard(result.scores);
    scoreMessage.innerText = 'Score saved.';
    playerNameInput.disabled = true;
    document.getElementById('save-score').disabled = true;
  } catch (error) {
    scoreMessage.innerText = 'Unable to save the score to browser storage.';
  }
}

function getCurrentBoard() {
  const inputs = document.getElementById('sudoku-board').getElementsByTagName('input');
  const board = [];
  for (let i = 0; i < SIZE; i++) {
    board[i] = [];
    for (let j = 0; j < SIZE; j++) {
      const val = inputs[i * SIZE + j].value;
      board[i][j] = val ? parseInt(val, 10) : 0;
    }
  }
  return board;
}

async function useHint() {
  if (gameCompleted) return;

  const board = getCurrentBoard();
  if (board.every(row => row.every(value => value !== 0))) return;

  const res = await fetch('/hint', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({board})
  });
  const data = await res.json();
  const msg = document.getElementById('message');
  if (!res.ok) {
    msg.style.color = 'var(--error-color)';
    msg.innerText = data.error || 'Unable to provide a hint.';
    return;
  }

  const idx = data.row * SIZE + data.col;
  const input = document.getElementById('sudoku-board').getElementsByTagName('input')[idx];
  input.value = data.value;
  input.disabled = true;
  input.classList.add('hinted');
  input.setAttribute(
    'aria-label',
    `Row ${data.row + 1}, column ${data.col + 1}, revealed by hint`
  );
  hintsUsed += 1;
  document.getElementById('hint-count').innerText = hintsUsed;
  msg.innerText = '';

  if (getCurrentBoard().every(row => row.every(value => value !== 0))) {
    await checkSolution();
  }
}

async function checkSolution() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  const board = getCurrentBoard();
  const res = await fetch('/check', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({board})
  });
  const data = await res.json();
  const msg = document.getElementById('message');
  if (!res.ok || data.error) {
    msg.style.color = 'var(--error-color)';
    msg.innerText = data.error || 'Unable to check the puzzle.';
    return;
  }
  if (!Array.isArray(data.incorrect)) {
    msg.style.color = 'var(--error-color)';
    msg.innerText = 'Invalid response from the server.';
    return;
  }
  const incorrect = new Set(data.incorrect.map(x => x[0]*SIZE + x[1]));
  const hasEmptyCells = board.some(row => row.some(value => value === 0));
  let incorrectEnteredCount = 0;
  for (let idx = 0; idx < inputs.length; idx++) {
    const inp = inputs[idx];
    if (inp.disabled) continue;
    inp.classList.remove('incorrect');
    inp.removeAttribute('aria-invalid');
    const row = Math.floor(idx / SIZE);
    const col = idx % SIZE;
    if (board[row][col] !== 0 && incorrect.has(idx)) {
      inp.classList.add('incorrect');
      inp.setAttribute('aria-invalid', 'true');
      incorrectEnteredCount += 1;
    }
  }
  if (hasEmptyCells) {
    msg.style.color = 'var(--error-color)';
    msg.innerText = 'Puzzle is incomplete.';
  } else if (incorrectEnteredCount === 0) {
    msg.style.color = 'var(--success-color)';
    msg.innerText = 'Congratulations! You solved it!';
    gameCompleted = true;
    stopTimer();
    for (const input of inputs) {
      input.disabled = true;
    }
    document.getElementById('hint-button').disabled = true;
    document.getElementById('score-entry').hidden = false;
    document.getElementById('player-name').focus();
  } else {
    msg.style.color = 'var(--error-color)';
    msg.innerText = 'Some cells are incorrect.';
  }
}

// Wire buttons
initializeTheme();

window.addEventListener('load', () => {
  loadLeaderboard();
  document.getElementById('new-game').addEventListener('click', newGame);
  document.getElementById('check-solution').addEventListener('click', checkSolution);
  document.getElementById('hint-button').addEventListener('click', useHint);
  document.getElementById('save-score').addEventListener('click', saveScore);
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
  // initialize
  newGame();
});