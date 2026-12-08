# From an Excel sheet to fool-proof code

Slides for the December 8, 2026 meeting with Professor Vejarano. They walk through the hand-made 11 × 11 Excel
answer key (fire-baseline-11x11.xlsx in Google Drive), how it was used to check and harden the
outline-gap code in `fire_sim/validation_metrics.py`, and what the code shows on the real C064 and F19 fires.

The current deck is `Excel_Sheet_to_Fool-Proof_Code_v6.pptx` (16 slides, about 22 minutes). Its speaker notes are
in the deck and in the Claude Doc "Speaker Notes: Two Ways to Measure the Gap"
(https://claude.ai/artifact/Gg38x7iYdwTX92cfUckMSy).

## Files

| File | What it is |
|---|---|
| `build_gap.js` | The earlier 9-slide deck "Two ways to measure the gap". Also the source of the shared helpers and slides |
| `excel_intro.js`, `excel_72.js`, `excel_bridge.js`, `excel_decide.js` | Slides only in the Excel deck |
| `splice.py` | Builds `build_excel.js` from `build_gap.js` blocks plus the files above, in slide order |
| `gap_notes.json`, `excel_notes.json` | Speaker notes, one entry per slide, in order |

## Build

Needs Node and the `apply_theme.js` helper from the Claude pptx skill.

```bash
cd docs/presentations/excel_sheet_to_code
npm install
python3 splice.py
NODE_PATH=$PWD/node_modules APPLY_THEME_JS=/path/to/pptx/scripts/apply_theme.js node build_excel.js out.pptx
```

`splice.py` and the build use paths relative to this folder, so run them from here. To change a slide, edit
`build_gap.js` or the `excel_*.js` file it lives in, never the generated `build_excel.js`. To change what is said,
edit `excel_notes.json` and the Claude Doc together.

## Where things stand (December 8, 2026)

- The real C064 and F19 scores, with rays and closest point, are in `runs/moment/scores.csv` on this branch.
- Slide 16 lists six questions for Gustavo: the sheet's assumptions and which Dice, report both ways side by
  side, leave out the lighting-line directions (±20° around north and south), where a ray stops (first unburned
  cell as on the sheet, or farthest burning cell as in the code), whether closest point averages the two
  one-way averages or pools all measurements, and tracing the other six fires.
- None of those are decided yet, and no code was changed for them. Any change waits for his answers and a plan.
- F19 FDS: the closest-point worst gap (28 m) is a dent in the real edge 67 m from the centre at bearing 211°.
  The rays there run past it to the outer edge at 110 m, so they read only about 8 m. This is why both ways are
  reported.
- Next: write a handoff from the December 8 meeting notes once they are in Granola.
