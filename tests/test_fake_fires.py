from __future__ import annotations

import numpy as np
import pytest

from fire_sim import fake_fires
from fire_sim import validation_metrics as vm


def gap_towards(case: str, bearing_deg: float) -> float:
    gap = fake_fires.computed_gap_by_direction(fake_fires.CASES[case])
    return float(gap[int(bearing_deg // vm.DIRECTION_BIN_DEG)])


def test_identical_fire_has_no_gap_in_any_direction() -> None:
    assert not fake_fires.computed_gap_by_direction(fake_fires.CASES["identical"]).any()


def test_too_small_fire_falls_short_in_every_direction() -> None:
    assert (fake_fires.computed_gap_by_direction(fake_fires.CASES["too small"]) < 0).all()


def test_too_big_fire_reaches_past_the_real_edge_in_every_direction() -> None:
    assert (fake_fires.computed_gap_by_direction(fake_fires.CASES["too big"]) > 0).all()


def test_fire_shifted_east_leads_to_the_east_and_lags_to_the_west() -> None:
    east, west = gap_towards("shifted 3 m east", 90), gap_towards("shifted 3 m east", 270)
    assert (east, west) == pytest.approx((3.0, -3.0), abs=0.1)


def test_fire_shifted_east_matches_the_real_edge_to_the_north() -> None:
    assert gap_towards("shifted 3 m east", 0) == 0.0


@pytest.mark.parametrize("case", list(fake_fires.CASES))
def test_computed_gap_matches_the_exact_answer_within_a_tenth_of_a_cell(case: str) -> None:
    simulated = fake_fires.CASES[case]
    error = fake_fires.computed_gap_by_direction(simulated) - fake_fires.exact_gap_by_direction(
        simulated
    )
    assert np.abs(error).max() <= fake_fires.CELL_M / 10


def test_compass_rays_pass_beside_the_thin_finger() -> None:
    x = y = fake_fires.grid_centres()
    gap = vm.outline_gap_by_direction(
        fake_fires.burned_square(x, y, fake_fires.REAL),
        fake_fires.burned_with_finger(x, y),
        x,
        y,
        origin=fake_fires.CENTRE,
        bearings_deg=np.arange(0.0, 360.0, 45.0),
    )
    assert not gap.any()


def test_closest_point_worst_distance_catches_the_thin_finger() -> None:
    x = y = fake_fires.grid_centres()
    _, worst = vm.boundary_distances(
        fake_fires.burned_with_finger(x, y),
        fake_fires.burned_square(x, y, fake_fires.REAL),
        fake_fires.CELL_M,
    )
    assert worst == pytest.approx(fake_fires.FINGER_LENGTH_M)
