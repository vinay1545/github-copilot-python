import pytest

import app as sudoku_app


@pytest.fixture
def client():
    previous_puzzle = sudoku_app.CURRENT['puzzle']
    previous_solution = sudoku_app.CURRENT['solution']
    sudoku_app.CURRENT['puzzle'] = None
    sudoku_app.CURRENT['solution'] = None
    sudoku_app.app.config['TESTING'] = True

    with sudoku_app.app.test_client() as test_client:
        yield test_client

    sudoku_app.CURRENT['puzzle'] = previous_puzzle
    sudoku_app.CURRENT['solution'] = previous_solution


@pytest.fixture
def active_game():
    solution = [
        [((row * 3 + row // 3 + col) % 9) + 1 for col in range(9)]
        for row in range(9)
    ]
    puzzle = [row[:] for row in solution]
    puzzle[0][0] = 0
    sudoku_app.CURRENT['puzzle'] = puzzle
    sudoku_app.CURRENT['solution'] = solution
    return puzzle, solution


def test_hint_returns_one_solution_cell_without_exposing_solution(
    client, active_game
):
    puzzle, _ = active_game

    response = client.post('/hint', json={'board': puzzle})

    assert response.status_code == 200
    assert response.get_json() == {'row': 0, 'col': 0, 'value': 1}


def test_hint_requires_an_active_game(client):
    response = client.post('/hint', json={'board': [[0] * 9 for _ in range(9)]})

    assert response.status_code == 400
    assert response.get_json() == {'error': 'No game in progress'}


@pytest.mark.parametrize(
    'payload',
    [
        {},
        {'board': [[0] * 9]},
        {'board': [[0] * 9 for _ in range(9)] + [[0] * 9]},
        {'board': [['0'] * 9 for _ in range(9)]},
    ],
)
def test_hint_rejects_invalid_board_requests(client, active_game, payload):
    response = client.post('/hint', json=payload)

    assert response.status_code == 400
    assert 'error' in response.get_json()


def test_hint_rejects_changes_to_prefilled_cells(client, active_game):
    puzzle, _ = active_game
    puzzle[0][0] = 0
    puzzle[0][1] = 1
    submitted_board = [row[:] for row in puzzle]
    submitted_board[0][1] = 2

    response = client.post('/hint', json={'board': submitted_board})

    assert response.status_code == 400
    assert response.get_json() == {'error': 'Board does not match the current puzzle'}


def test_hint_is_not_available_when_no_empty_cells_remain(client, active_game):
    _, solution = active_game

    response = client.post('/hint', json={'board': solution})

    assert response.status_code == 400
    assert response.get_json() == {'error': 'Game is already completed'}
