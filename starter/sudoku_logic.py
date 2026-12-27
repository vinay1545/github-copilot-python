import copy
import random

SIZE = 9
EMPTY = 0
_MIN_UNIQUE_CLUES = 17


def deep_copy(board):
    return copy.deepcopy(board)


def create_empty_board():
    return [[EMPTY for _ in range(SIZE)] for _ in range(SIZE)]


def is_safe(board, row, col, num):
    # Check row and column
    for x in range(SIZE):
        if board[row][x] == num or board[x][col] == num:
            return False
    # Check 3x3 box
    start_row = row - row % 3
    start_col = col - col % 3
    for i in range(3):
        for j in range(3):
            if board[start_row + i][start_col + j] == num:
                return False
    return True


def fill_board(board):
    for row in range(SIZE):
        for col in range(SIZE):
            if board[row][col] == EMPTY:
                possible = list(range(1, SIZE + 1))
                random.shuffle(possible)
                for candidate in possible:
                    if is_safe(board, row, col, candidate):
                        board[row][col] = candidate
                        if fill_board(board):
                            return True
                        board[row][col] = EMPTY
                return False
    return True


def _validate_clues(clues, minimum=0):
    if type(clues) is not int:
        raise TypeError("clues must be an integer")
    if not minimum <= clues <= SIZE * SIZE:
        raise ValueError(
            "clues must be between {} and {}".format(minimum, SIZE * SIZE)
        )


def remove_cells(board, clues):
    _validate_clues(clues)
    attempts = SIZE * SIZE - clues
    while attempts > 0:
        row = random.randrange(SIZE)
        col = random.randrange(SIZE)
        if board[row][col] != EMPTY:
            board[row][col] = EMPTY
            attempts -= 1


def count_solutions(board):
    """Return 0, 1, or 2 (meaning two or more) without changing board."""
    if len(board) != SIZE or any(len(row) != SIZE for row in board):
        raise ValueError("board must be a 9x9 grid")

    working = deep_copy(board)
    row_masks = [0] * SIZE
    column_masks = [0] * SIZE
    box_masks = [0] * SIZE
    empty_cells = []

    for row in range(SIZE):
        for col in range(SIZE):
            value = working[row][col]
            if type(value) is not int or not EMPTY <= value <= SIZE:
                raise ValueError("board values must be integers from 0 to 9")
            if value == EMPTY:
                empty_cells.append((row, col))
                continue

            bit = 1 << value
            box = (row // 3) * 3 + col // 3
            if row_masks[row] & bit or column_masks[col] & bit or box_masks[box] & bit:
                return 0
            row_masks[row] |= bit
            column_masks[col] |= bit
            box_masks[box] |= bit

    all_digits = (1 << (SIZE + 1)) - 2
    solution_count = 0

    def search(depth):
        nonlocal solution_count
        if solution_count >= 2:
            return
        if depth == len(empty_cells):
            solution_count += 1
            return

        best_position = depth
        best_candidates = 0
        fewest_candidates = SIZE + 1
        for position in range(depth, len(empty_cells)):
            row, col = empty_cells[position]
            box = (row // 3) * 3 + col // 3
            candidates = all_digits & ~(
                row_masks[row] | column_masks[col] | box_masks[box]
            )
            candidate_count = bin(candidates).count("1")
            if candidate_count < fewest_candidates:
                best_position = position
                best_candidates = candidates
                fewest_candidates = candidate_count
                if candidate_count <= 1:
                    break

        if best_candidates == 0:
            return

        empty_cells[depth], empty_cells[best_position] = (
            empty_cells[best_position],
            empty_cells[depth],
        )
        row, col = empty_cells[depth]
        box = (row // 3) * 3 + col // 3
        candidates = best_candidates
        while candidates and solution_count < 2:
            bit = candidates & -candidates
            candidates &= candidates - 1
            value = bit.bit_length() - 1

            working[row][col] = value
            row_masks[row] |= bit
            column_masks[col] |= bit
            box_masks[box] |= bit
            search(depth + 1)
            row_masks[row] ^= bit
            column_masks[col] ^= bit
            box_masks[box] ^= bit
            working[row][col] = EMPTY

        empty_cells[depth], empty_cells[best_position] = (
            empty_cells[best_position],
            empty_cells[depth],
        )

    search(0)
    return solution_count


def generate_puzzle(clues=35):
    """Generate a unique puzzle with at least the requested number of clues."""
    _validate_clues(clues, minimum=_MIN_UNIQUE_CLUES)

    solution = create_empty_board()
    if not fill_board(solution):
        raise RuntimeError("failed to generate a complete Sudoku solution")

    puzzle = deep_copy(solution)
    cells = [(row, col) for row in range(SIZE) for col in range(SIZE)]
    random.shuffle(cells)
    remaining_clues = SIZE * SIZE

    for row, col in cells:
        if remaining_clues <= clues:
            break
        original_value = puzzle[row][col]
        puzzle[row][col] = EMPTY
        if count_solutions(puzzle) == 1:
            remaining_clues -= 1
        else:
            puzzle[row][col] = original_value

    return puzzle, solution
