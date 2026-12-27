# GitHub Copilot Instructions

## Project Overview
This project is a Flask-based Sudoku web application. The objective is to refactor the existing legacy application into a modular, maintainable and responsive Sudoku game.

## Technology Stack
- Python for backend development.
- Flask for web application and API routes.
- HTML for page structure.
- CSS for responsive styling.
- JavaScript for frontend interactions.
- pytest for automated testing.
- Browser localStorage for leaderboard persistence.

## Coding Standards
- Write clean, readable and maintainable code.
- Follow Python PEP 8 conventions.
- Use meaningful variable and function names.
- Prefer small, reusable functions.
- Avoid unnecessary duplication.
- Add comments where logic needs clarification.
- Include appropriate error handling.
- Avoid unnecessary external dependencies.

## Architecture
- Keep Sudoku generation, solving and validation logic separate from Flask routes.
- Keep frontend JavaScript and CSS separate from HTML.
- Organize code into logical, reusable modules.
- Maintain clear separation between frontend and backend responsibilities.

## Sudoku Requirements
- Use a 9x9 Sudoku grid.
- Follow standard Sudoku row, column and 3x3 box rules.
- Generated puzzles must have exactly one valid solution.
- Support Easy, Medium and Hard difficulties.
- Prefilled cells must remain locked.
- Provide immediate visual feedback for invalid entries.
- Display a completion message when the puzzle is solved correctly.

## Game Features
- Implement a functional hint button.
- Implement a check button that highlights incorrect entries.
- Add a game timer.
- Maintain a Top 10 leaderboard containing player name, time, difficulty and hints used.
- Persist leaderboard data using browser localStorage.
- Implement a light and dark mode toggle.

## UI and Accessibility
- Build responsive layouts for desktop and mobile.
- Use alternating colours for the 3x3 Sudoku blocks.
- Maintain readable text and controls in both themes.
- Use semantic HTML and accessible labels.
- Provide visible keyboard focus indicators.

## Testing
- Use pytest for backend testing.
- Establish baseline tests before refactoring existing application code.
- Add tests for new functionality.
- Run relevant tests after every major change.
- Never claim tests pass without executing them.
- Preserve existing functionality during refactoring.

## GitHub Copilot Usage
- Analyse existing code before suggesting major changes.
- Explain significant architectural decisions.
- Avoid replacing working functionality unnecessarily.
- Identify potential edge cases and security issues.
- Do not introduce unrelated features.
- Review and explain suggestions before implementation.
- Prefer incremental, verifiable changes.

## Important Project Rule
Follow the Udacity project requirements and rubric. Prioritize mandatory requirements before optional enhancements. Do not silently remove existing functionality.