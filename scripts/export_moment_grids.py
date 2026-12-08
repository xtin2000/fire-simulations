"""Save the cell states behind runs/moment/scores.csv, so they can be checked elsewhere.

Run from the repo root: PYTHONPATH=. python scripts/export_moment_grids.py
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

import numpy as np

from fire_sim import elmfire_csiro as elm
from fire_sim import engine_output
from fire_sim import moment_scores as ms
from fire_sim import validation_metrics as vm
from fire_sim.elmfire_csiro import CsiroFire
from fire_sim.engine_output import FireRun

GRIDS_DIR = ms.MOMENT_DIR / "grids"
ENGINE_FOLDERS = {
    engine_output.ELMFIRE: "elmfire",
    engine_output.WRF_SFIRE: "wrf_sfire",
    engine_output.FDS_FULL: "fds_full_physics",
}


def _git_commit() -> str:
    result = subprocess.run(
        ["git", "rev-parse", "HEAD"], capture_output=True, text=True, check=True
    )
    return result.stdout.strip()


def moment_states(fire: CsiroFire, fire_run: FireRun) -> tuple[np.ndarray, np.ndarray]:
    """The real and simulated states exactly as moment_scores.run() builds them."""
    time_s = ms.MOMENT_S[fire.name]
    real = ms.off_plot_not_burned(ms.real_states(fire, fire_run, time_s), fire_run)
    simulated = vm.cell_states(fire_run.arrival_s, time_s, vm.BURNING_S)
    return real, ms.off_plot_not_burned(simulated, fire_run)


def _save_states(folder: Path, name: str, states: np.ndarray) -> None:
    np.save(folder / f"{name}.npy", states)
    np.savetxt(folder / f"{name}.csv", states, fmt="%d", delimiter=",")


def grid_description(fire: CsiroFire, runs: list[FireRun]) -> dict:
    """Grid, moment and ignition line for one fire; every engine shares the grid."""
    first = runs[0]
    half_m = fire.field_lighting_half_length_m
    return {
        "fire": fire.name,
        "time_s": ms.MOMENT_S[fire.name],
        "cell_m": first.cell_m,
        "shape_rows_cols": list(first.arrival_s.shape),
        "origin_m": [
            float(first.x_m[0] - first.cell_m / 2),
            float(first.y_m[0] - first.cell_m / 2),
        ],
        "x_centres_m": [float(first.x_m[0]), float(first.x_m[-1])],
        "y_centres_m": [float(first.y_m[0]), float(first.y_m[-1])],
        "layout": "array[row, col] is the cell centred at (x_centres_m[col], y_centres_m[row]); "
        "row 0 is the south edge, col 0 the west edge. origin_m is the grid's lower-left corner.",
        "ignition_line": {
            "start_m": [fire.lighting_x_m, fire.lighting_centre_y_m - half_m],
            "end_m": [fire.lighting_x_m, fire.lighting_centre_y_m + half_m],
            "note": "Lit from the centre outward to both ends (Mell et al. 2007).",
        },
        "ray_origin_m": list(ms.ray_origin(fire)),
        "frame_turn_deg": vm.SIMULATION_FRAME_TURN_DEG,
        "burning_s": vm.BURNING_S,
        "plot_m": {"x": [0.0, fire.plot_length_m], "y_half_width": fire.plot_half_width_m},
        "states": {state.name.lower(): int(state) for state in vm.CellState},
        "off_plot": "Cells off the plot are set to not_burned in both arrays before scoring.",
        "engines": {
            ENGINE_FOLDERS[run.engine]: {"scores_csv_engine": run.engine, "case": run.case}
            for run in runs
        },
        "git_commit": _git_commit(),
    }


def export() -> None:
    """Write each fire's grid.json and every engine's real and simulated states."""
    for fire in elm.FIRES:
        runs = engine_output.runs_for(fire)
        fire_dir = GRIDS_DIR / fire.name
        for fire_run in runs:
            folder = fire_dir / ENGINE_FOLDERS[fire_run.engine]
            folder.mkdir(parents=True, exist_ok=True)
            real, simulated = moment_states(fire, fire_run)
            _save_states(folder, "real_states", real)
            _save_states(folder, "simulated_states", simulated)
        description = grid_description(fire, runs)
        (fire_dir / "grid.json").write_text(json.dumps(description, indent=2) + "\n")
    print(f"Wrote {GRIDS_DIR}")


if __name__ == "__main__":
    export()
