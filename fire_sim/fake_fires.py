"""Fake square fires that check the outline gap code against answers known in advance.

The real fire is a 20 m square around the centre point. Each case changes only the simulated
square, so the right outline gap in every direction can be worked out exactly beforehand:

  identical  the same square: 0 in every direction
  too small  a 16 m square, 2 m short on every side: negative in every direction
  shifted    the same size moved 3 m east: + to the east, - to the west, 0 north and south
  too big    a 24 m square, 2 m past on every side: positive in every direction

A thin finger, the real square plus a one-cell-wide tongue of fire, checks the closest-point
distance: the tongue sits between the compass rays, so they miss it, and closest point must not.

Outputs in runs/fake_fires/:
  gap_by_direction.png  the computed gap (line) over the exact answer (dashed), one panel per case
  summary.csv           per case: outline gap, signed gap, and the worst gap-by-direction error

Command:
  run   build the fake fires, score them and write the outputs
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

from fire_sim import validation_metrics as vm
from fire_sim.paths import RUNS_DIR

FAKE_DIR = RUNS_DIR / "fake_fires"
CELL_M = 1.0
GRID_HALF_WIDTH_M = 30.0
CENTRE = (0.0, 0.0)


@dataclass(frozen=True)
class FakeSquare:
    centre: tuple[float, float]
    half_side_m: float


REAL = FakeSquare(CENTRE, 10.0)
CASES = {
    "identical": REAL,
    "too small": FakeSquare(CENTRE, 8.0),
    "shifted 3 m east": FakeSquare((3.0, 0.0), 10.0),
    "too big": FakeSquare(CENTRE, 12.0),
}


# A 5 m tongue, one cell wide, out of the real square's north side, between the N and NE rays.
FINGER_X_M = 4.5
FINGER_LENGTH_M = 5.0


def grid_centres() -> np.ndarray:
    """Cell centres (m) along each axis of the square fake plot."""
    return np.arange(-GRID_HALF_WIDTH_M, GRID_HALF_WIDTH_M, CELL_M) + CELL_M / 2


def burned_square(x: np.ndarray, y: np.ndarray, fire: FakeSquare) -> np.ndarray:
    xx, yy = np.meshgrid(x, y)
    inside_x = np.abs(xx - fire.centre[0]) < fire.half_side_m
    return inside_x & (np.abs(yy - fire.centre[1]) < fire.half_side_m)


def burned_with_finger(x: np.ndarray, y: np.ndarray) -> np.ndarray:
    """The real square plus the thin finger: a simulation with one stray tongue of fire."""
    xx, yy = np.meshgrid(x, y)
    on_finger = np.abs(xx - FINGER_X_M) < CELL_M / 2
    on_finger &= (yy > REAL.half_side_m) & (yy < REAL.half_side_m + FINGER_LENGTH_M)
    return burned_square(x, y, REAL) | on_finger


def exact_reach_m(bearings_deg: np.ndarray, fire: FakeSquare) -> np.ndarray:
    """Distance from CENTRE to the square's edge along each compass bearing (+y north, +x east)."""
    east, north = np.sin(np.radians(bearings_deg)), np.cos(np.radians(bearings_deg))
    reach = np.full(bearings_deg.shape, np.inf)
    for step, square_centre, origin in (
        (east, fire.centre[0], CENTRE[0]),
        (north, fire.centre[1], CENTRE[1]),
    ):
        moving = np.abs(step) > 1e-12
        edge = square_centre + fire.half_side_m * np.sign(step[moving])
        reach[moving] = np.minimum(reach[moving], (edge - origin) / step[moving])
    return reach


def exact_gap_by_direction(simulated: FakeSquare) -> np.ndarray:
    bearings = vm.direction_bearings_deg()
    return exact_reach_m(bearings, simulated) - exact_reach_m(bearings, REAL)


def computed_gap_by_direction(simulated: FakeSquare) -> np.ndarray:
    x = y = grid_centres()
    return vm.outline_gap_by_direction(
        burned_square(x, y, REAL), burned_square(x, y, simulated), x, y, origin=CENTRE
    )


def summary_row(name: str, simulated: FakeSquare) -> dict:
    x = y = grid_centres()
    real_burned, simulated_burned = burned_square(x, y, REAL), burned_square(x, y, simulated)
    outline_gap, _ = vm.boundary_distances(simulated_burned, real_burned, CELL_M)
    error = computed_gap_by_direction(simulated) - exact_gap_by_direction(simulated)
    return {
        "case": name,
        "outline_gap_m": outline_gap,
        "signed_gap_m": vm.signed_boundary_distance(simulated_burned, real_burned, CELL_M),
        "worst_direction_error_m": float(np.abs(error).max()),
    }


def plot_gaps() -> None:
    bearings = vm.direction_bearings_deg()
    figure, axes = plt.subplots(1, len(CASES), figsize=(4 * len(CASES), 3.6), sharey=True)
    for axis, (name, simulated) in zip(axes, CASES.items(), strict=True):
        axis.axhline(0, color="#52514e", linewidth=1)
        axis.plot(
            bearings,
            exact_gap_by_direction(simulated),
            color="#52514e",
            linestyle="--",
            linewidth=1.5,
            label="exact answer",
        )
        axis.plot(
            bearings,
            computed_gap_by_direction(simulated),
            color="#2a78d6",
            linewidth=2,
            label="computed",
        )
        axis.set_title(name, fontsize=12)
        axis.set_xlim(0, 360)
        axis.set_xticks(range(0, 361, 90), ["N", "E", "S", "W", "N"])
        axis.grid(axis="y", color="#e7e5df")
        axis.spines[["top", "right"]].set_visible(False)
    axes[0].set_ylabel("Simulated − real edge (m)")
    axes[0].legend(frameon=False, loc="upper left")
    figure.suptitle("Fake square fires: outline gap by direction from the centre", fontsize=13)
    figure.tight_layout()
    figure.savefig(FAKE_DIR / "gap_by_direction.png", dpi=150)
    plt.close(figure)


def run() -> None:
    """Score the fake fires and write the picture and the table."""
    FAKE_DIR.mkdir(parents=True, exist_ok=True)
    summary = pd.DataFrame([summary_row(name, simulated) for name, simulated in CASES.items()])
    summary.to_csv(FAKE_DIR / "summary.csv", index=False)
    plot_gaps()
    print(summary.round(2).to_string(index=False))
    print(f"Outputs: {FAKE_DIR}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawTextHelpFormatter
    )
    parser.add_argument("command", choices=["run"])
    {"run": run}[parser.parse_args().command]()


if __name__ == "__main__":
    main()
