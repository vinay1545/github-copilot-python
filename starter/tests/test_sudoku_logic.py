import pytest

import sudoku_logic


_SOLVED_BOARD = [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9],
]


def _is_valid_solution(board):
    expected = set(range(1, sudoku_logic.SIZE + 1))
    rows_valid = all(set(row) == expected for row in board)
    columns_valid = all(
        {board[row][col] for row in range(sudoku_logic.SIZE)} == expected
        for col in range(sudoku_logic.SIZE)
    )
    boxes_valid = all(
        {
            board[row][col]
            for row in range(box_row, box_row + 3)
            for col in range(box_col, box_col + 3)
        }
        == expected
        for box_row in range(0, sudoku_logic.SIZE, 3)
        for box_col in range(0, sudoku_logic.SIZE, 3)
    )
    return rows_valid and columns_valid and boxes_valid


def test_create_empty_board_returns_nine_by_nine_grid_of_empty_values():
    board = sudoku_logic.create_empty_board()

    assert len(board) == 9
    assert all(len(row) == 9 for row in board)
    assert all(value == sudoku_logic.EMPTY for row in board for value in row)


def test_deep_copy_does_not_share_nested_rows():
    board = sudoku_logic.create_empty_board()

    copied_board = sudoku_logic.deep_copy(board)
    copied_board[0][0] = 5

    assert board[0][0] == sudoku_logic.EMPTY


def test_is_safe_checks_row_column_and_box_constraints():
    board = sudoku_logic.create_empty_board()
    board[0][0] = 1
    board[4][5] = 2
    board[4][8] = 3

    assert not sudoku_logic.is_safe(board, 0, 4, 1)
    assert not sudoku_logic.is_safe(board, 2, 5, 2)
    assert not sudoku_logic.is_safe(board, 5, 7, 3)
    assert sudoku_logic.is_safe(board, 8, 8, 4)


def test_fill_board_fills_board_with_valid_solution():
    board = sudoku_logic.create_empty_board()

    assert sudoku_logic.fill_board(board)
    assert _is_valid_solution(board)


def test_remove_cells_leaves_requested_number_of_clues():
    board = sudoku_logic.create_empty_board()
    assert sudoku_logic.fill_board(board)

    sudoku_logic.remove_cells(board, clues=40)

    assert sum(value != sudoku_logic.EMPTY for row in board for value in row) == 40


def test_generate_puzzle_returns_puzzle_and_matching_valid_solution():
    puzzle, solution = sudoku_logic.generate_puzzle(clues=32)

    assert len(puzzle) == 9
    assert all(len(row) == 9 for row in puzzle)
    assert sum(value != sudoku_logic.EMPTY for row in puzzle for value in row) == 32
    assert _is_valid_solution(solution)
    assert all(
        puzzle[row][col] == sudoku_logic.EMPTY
        or puzzle[row][col] == solution[row][col]
        for row in range(9)
        for col in range(9)
    )


def test_count_solutions_finds_one_solution_without_changing_the_board():
    puzzle = [row[:] for row in _SOLVED_BOARD]
    puzzle[0][0] = sudoku_logic.EMPTY
    original = [row[:] for row in puzzle]

    assert sudoku_logic.count_solutions(puzzle) == 1
    assert puzzle == original


def test_count_solutions_stops_at_two_for_a_puzzle_with_multiple_solutions():
    puzzle = sudoku_logic.create_empty_board()

    assert sudoku_logic.count_solutions(puzzle) == 2


def test_count_solutions_returns_zero_for_conflicting_givens():
    puzzle = sudoku_logic.create_empty_board()
    puzzle[0][0] = 1
    puzzle[0][1] = 1

    assert sudoku_logic.count_solutions(puzzle) == 0


def test_generated_puzzle_has_exactly_one_solution():
    puzzle, _ = sudoku_logic.generate_puzzle(clues=35)

    assert sudoku_logic.count_solutions(puzzle) == 1


def test_generated_solution_is_unchanged_while_puzzle_cells_are_removed(monkeypatch):
    original_fill_board = sudoku_logic.fill_board
    generated_solutions = []

    def record_generated_solution(board):
        result = original_fill_board(board)
        if result and _is_valid_solution(board) and not generated_solutions:
            generated_solutions.append(sudoku_logic.deep_copy(board))
        return result

    monkeypatch.setattr(sudoku_logic, "fill_board", record_generated_solution)

    _, solution = sudoku_logic.generate_puzzle(clues=50)

    assert generated_solutions
    assert solution == generated_solutions[0]


@pytest.mark.parametrize("clues", [-1, 16, 82])
def test_generate_puzzle_rejects_out_of_range_clue_counts(clues):
    with pytest.raises(ValueError):
        sudoku_logic.generate_puzzle(clues)


@pytest.mark.parametrize("clues", [None, 35.0, "35", True])
def test_generate_puzzle_rejects_non_integer_clue_counts(clues):
    with pytest.raises(TypeError):
        sudoku_logic.generate_puzzle(clues)
