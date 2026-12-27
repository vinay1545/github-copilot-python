# Sudoku Game – Refactoring Legacy Code with GitHub Copilot

## Project Overview

This project focuses on refactoring a legacy Python Sudoku application into an interactive, responsive web-based Sudoku game using Flask, JavaScript, and GitHub Copilot.

The application improves the original implementation with enhanced puzzle generation, gameplay features, user experience, accessibility, and automated testing.

## Features

- Three difficulty levels: Easy, Medium, and Hard.
- Sudoku puzzle generation with unique solutions.
- Prefilled cells are locked from editing.
- Immediate validation of incorrect entries.
- Completion message when the puzzle is solved.
- Timer to track game duration.
- Hint functionality with hint usage tracking.
- Top 10 leaderboard using browser localStorage.
- Light and dark mode with theme persistence.
- Alternating colours for 3×3 Sudoku blocks.
- Responsive layout for desktop and mobile devices.
- Keyboard navigation and accessibility improvements.

## Technologies Used

- Python
- Flask
- HTML5
- CSS3
- JavaScript
- Pytest
- Node.js Test Runner
- Git and GitHub
- GitHub Copilot

## Project Setup

### 1. Clone the Repository

```bash
git clone https://github.com/vinay1545/github-copilot-python.git
cd github-copilot-python/starter
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

### 3. Activate the Virtual Environment

Windows:

```powershell
.\.venv\Scripts\activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the Application

```bash
python app.py
```

Open the application in your browser:

`http://127.0.0.1:5000/`

## Running Tests

### Python Tests

```bash
python -m pytest -v
```

### JavaScript Tests

```bash
node --test .\tests\*.test.js
```

## Testing Results

The project includes automated tests covering application functionality, Sudoku logic, leaderboard behaviour, theme management, and keyboard navigation.

- Baseline testing: 10 tests passed before refactoring.
- Final Python test suite: 37 tests passed.
- Final JavaScript test suite: 9 tests passed.
- Total: 46 tests passed.

## Project Evidence

The `Screenshots` folder contains development evidence, including:

- GitHub Copilot interactions and implementation steps.
- Initial and final test results.
- Sudoku gameplay and difficulty selection.
- Timer, hint, and leaderboard functionality.
- Light and dark mode.
- Mobile and desktop layouts.
- Accessibility and keyboard navigation testing.

## Project Status

Completed the refactoring and enhancement of the legacy Sudoku application, with automated testing and responsive user interface improvements.