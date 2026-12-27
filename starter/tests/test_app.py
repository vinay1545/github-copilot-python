import pytest

import app as sudoku_app


@pytest.fixture
def client():
    previous_puzzle = sudoku_app.CURRENT["puzzle"]
    previous_solution = sudoku_app.CURRENT["solution"]
    sudoku_app.CURRENT["puzzle"] = None
    sudoku_app.CURRENT["solution"] = None
    sudoku_app.app.config["TESTING"] = True

    with sudoku_app.app.test_client() as test_client:
        yield test_client

    sudoku_app.CURRENT["puzzle"] = previous_puzzle
    sudoku_app.CURRENT["solution"] = previous_solution


def test_index_route_renders_game_page(client):
    response = client.get("/")

    assert response.status_code == 200
    assert b"Sudoku Game" in response.data
    assert b'id="sudoku-board"' in response.data


def test_game_page_includes_accessible_board_and_live_status(client):
    response = client.get("/")

    assert response.status_code == 200
    assert b'<main>' in response.data
    assert b'class="skip-link"' in response.data
    assert b'aria-label="Sudoku puzzle"' in response.data
    assert b'aria-describedby="sudoku-help"' in response.data
    assert b'id="message" role="status" aria-live="polite"' in response.data
    assert b'id="hint-count" aria-live="polite"' in response.data


def test_new_route_returns_nine_by_nine_puzzle_with_default_clues(client):
    response = client.get("/new")

    assert response.status_code == 200
    puzzle = response.get_json()["puzzle"]
    assert len(puzzle) == 9
    assert all(len(row) == 9 for row in puzzle)
    assert sum(value != 0 for row in puzzle for value in row) == 35


def test_check_route_reports_error_when_no_game_is_active(client):
    response = client.post("/check", json={"board": [[0] * 9 for _ in range(9)]})

    assert response.status_code == 400
    assert response.get_json() == {"error": "No game in progress"}


def test_check_route_reports_cells_that_differ_from_solution(client, monkeypatch):
    solution = [
        [((row * 3 + row // 3 + col) % 9) + 1 for col in range(9)]
        for row in range(9)
    ]
    puzzle = [[0 for _ in range(9)] for _ in range(9)]
    monkeypatch.setattr(
        sudoku_app.sudoku_logic,
        "generate_puzzle",
        lambda clues: (puzzle, solution),
    )
    client.get("/new")
    board = [row[:] for row in solution]
    board[2][4] = 0

    response = client.post("/check", json={"board": board})

    assert response.status_code == 200
    assert response.get_json() == {"incorrect": [[2, 4]]}


def test_check_route_returns_no_incorrect_cells_for_the_solution(client, monkeypatch):
    solution = [
        [((row * 3 + row // 3 + col) % 9) + 1 for col in range(9)]
        for row in range(9)
    ]
    puzzle = [[0 for _ in range(9)] for _ in range(9)]
    monkeypatch.setattr(
        sudoku_app.sudoku_logic,
        "generate_puzzle",
        lambda clues: (puzzle, solution),
    )
    client.get("/new")

    response = client.post("/check", json={"board": solution})

    assert response.status_code == 200
    assert response.get_json() == {"incorrect": []}


def test_check_route_rejects_malformed_board(client, monkeypatch):
    solution = [[1 for _ in range(9)] for _ in range(9)]
    puzzle = [[0 for _ in range(9)] for _ in range(9)]
    monkeypatch.setattr(
        sudoku_app.sudoku_logic,
        "generate_puzzle",
        lambda clues: (puzzle, solution),
    )
    client.get("/new")

    response = client.post("/check", json={"board": [[0] * 9]})

    assert response.status_code == 400
    assert response.get_json() == {
        "error": "Board must be a 9x9 grid of integers from 0 to 9"
    }


@pytest.mark.parametrize(
    ("difficulty", "expected_clues"),
    [("Easy", 40), ("Medium", 35), ("Hard", 30)],
)
def test_new_route_maps_difficulty_to_clue_count(
    client, monkeypatch, difficulty, expected_clues
):
    generated = {}
    puzzle = [[0 for _ in range(9)] for _ in range(9)]
    solution = [[1 for _ in range(9)] for _ in range(9)]

    def generate_puzzle(clues):
        generated["clues"] = clues
        return puzzle, solution

    monkeypatch.setattr(sudoku_app.sudoku_logic, "generate_puzzle", generate_puzzle)

    response = client.get("/new", query_string={"difficulty": difficulty})

    assert response.status_code == 200
    assert generated["clues"] == expected_clues
    assert response.get_json() == {"puzzle": puzzle}


def test_new_route_rejects_invalid_difficulty(client, monkeypatch):
    def unexpected_generate_puzzle(clues):
        pytest.fail("invalid difficulty must not generate a puzzle")

    monkeypatch.setattr(
        sudoku_app.sudoku_logic, "generate_puzzle", unexpected_generate_puzzle
    )

    response = client.get("/new", query_string={"difficulty": "Expert"})

    assert response.status_code == 400
    assert response.get_json() == {"error": "Invalid difficulty"}
