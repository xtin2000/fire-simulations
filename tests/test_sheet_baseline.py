"""The three 11x11 test fires of the hand-built baseline sheet (fire-baseline-11x11.xlsx).

The sheet's rows run north to south and its columns west to east, with 1 m cells and the
ignition cell at row 6, column 6. The code's grids run south to north, so the rows are flipped.
"""

from __future__ import annotations

import numpy as np
import pytest

from fire_sim import validation_metrics as vm

SHEET_SIZE = 11
CELLS_M = np.arange(SHEET_SIZE) - SHEET_SIZE // 2.0
IGNITION = (0.0, 0.0)
COMPASS_DEG = np.arange(0.0, 360.0, 45.0)
DIAGONAL_M = np.sqrt(2.0)


def sheet_square(top_row: int, bottom_row: int, left_column: int, right_column: int) -> np.ndarray:
    """Fire in the sheet's rows and columns (numbered 1 to 11, ends included)."""
    sheet = np.zeros((SHEET_SIZE, SHEET_SIZE), dtype=bool)
    sheet[top_row - 1 : bottom_row, left_column - 1 : right_column] = True
    return sheet[::-1]


REAL = sheet_square(3, 9, 3, 9)
SIMULATED = {
    "identical": sheet_square(3, 9, 3, 9),
    "smaller": sheet_square(4, 8, 4, 8),
    "shifted east": sheet_square(3, 9, 4, 10),
}
# Each test tab's gap table, N, NE, E, SE, S, SW, W, NW: simulated minus real (m).
SHEET_GAPS_M = {
    "identical": [0.0] * 8,
    "smaller": [-1.0, -DIAGONAL_M] * 4,
    "shifted east": [0.0, 0.0, 1.0, 0.0, 0.0, -DIAGONAL_M, -1.0, -DIAGONAL_M],
}
# Closest point (mean, worst) counted by hand, as on the sheet's Summary tab:
#   smaller: 20 of the 24 real edge cells are 1 m from the simulated edge and the 4 corners are
#   1.41 m; all 16 simulated edge cells are 1 m from the real edge.
#   shifted east: in both fires, 12 of the 24 edge cells are 1 m off and 12 lie on the other edge.
SHEET_CLOSEST_POINT_M = {
    "identical": (0.0, 0.0),
    "smaller": (((20 + 4 * DIAGONAL_M) / 24 + 16 / 16) / 2, DIAGONAL_M),
    "shifted east": ((12 / 24 + 12 / 24) / 2, 1.0),
}


@pytest.mark.parametrize("test", list(SIMULATED))
def test_rays_at_the_compass_points_match_the_sheet(test: str) -> None:
    gap = vm.outline_gap_by_direction(
        REAL, SIMULATED[test], CELLS_M, CELLS_M, origin=IGNITION, bearings_deg=COMPASS_DEG
    )
    # Rays are sampled every 0.1 m, so a diagonal reads 1.40 where the sheet has 1.41.
    assert gap == pytest.approx(SHEET_GAPS_M[test], abs=0.02)


@pytest.mark.parametrize("test", list(SIMULATED))
def test_closest_point_matches_the_hand_count(test: str) -> None:
    distances = vm.boundary_distances(SIMULATED[test], REAL, cell_m=1.0)
    assert distances == pytest.approx(SHEET_CLOSEST_POINT_M[test])


def test_rays_and_closest_point_side_by_side_on_the_shifted_fire() -> None:
    scores = vm.edge_gap_scores(
        REAL, SIMULATED["shifted east"], CELLS_M, CELLS_M, origin=IGNITION, cell_m=1.0
    )
    assert (scores.closest_point_mean_m, scores.closest_point_worst_m) == pytest.approx((0.5, 1.0))
    # Toward the south-west the ray crosses the 1 m shift on a slant, so its gap is 1.4 m long.
    assert scores.ray_gap_worst_m == pytest.approx(DIAGONAL_M, abs=0.02)


def sheet_states(top_row: int, bottom_row: int, left_column: int, right_column: int) -> np.ndarray:
    """The sheet's fires with their states: a one-cell burning ring around a burned inside."""
    fire = sheet_square(top_row, bottom_row, left_column, right_column)
    inside = sheet_square(top_row + 1, bottom_row - 1, left_column + 1, right_column - 1)
    states = np.full(fire.shape, vm.CellState.NOT_BURNED, dtype=np.int8)
    states[fire] = vm.CellState.BURNING
    states[inside] = vm.CellState.BURNED
    return states


REAL_STATES = sheet_states(3, 9, 3, 9)
# The five fires of the Dec 9 score cheat sheet: hits over cells with fire in either grid.
CHEAT_SHEET_HIT_SHARE = {
    "match": (sheet_states(3, 9, 3, 9), 49 / 49),
    "too small": (sheet_states(4, 8, 4, 8), 9 / 49),
    "east 1": (sheet_states(3, 9, 4, 10), 32 / 56),
    "east 2": (sheet_states(3, 9, 5, 11), 25 / 63),
    "east 2 + north 2": (sheet_states(1, 7, 5, 11), 11 / 73),
}


@pytest.mark.parametrize("test", list(CHEAT_SHEET_HIT_SHARE))
def test_hit_share_matches_the_cheat_sheet(test: str) -> None:
    simulated, expected = CHEAT_SHEET_HIT_SHARE[test]
    counts = vm.outcome_counts(vm.outcomes(REAL_STATES, simulated))
    assert vm.hit_share(counts) == pytest.approx(expected)


def test_hit_share_is_zero_when_neither_grid_has_fire() -> None:
    empty = np.full((SHEET_SIZE, SHEET_SIZE), vm.CellState.NOT_BURNED, dtype=np.int8)
    assert vm.hit_share(vm.outcome_counts(vm.outcomes(empty, empty))) == 0.0
