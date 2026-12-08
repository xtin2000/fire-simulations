from __future__ import annotations
import re
from pathlib import Path

source = Path("build_gap.js").read_text()
marks = ["// ── Sheet grids", "// ── 1. Title", "// ── 2. The sheet", "// ── 3. Way 1", "// ── 4. Way 2",
         "// ── 5. Code matches", "// ── 6. Thin finger", "// ── 7. Real fires", "// ── 8. Lighting line",
         "// ── 9. Decisions", "pres.writeFile"]
starts = [source.index(m) for m in marks]
header_end = starts[0]
blocks = {m: source[a:b] for m, a, b in zip(marks, starts, starts[1:] + [len(source)])}

def swap(text: str, old: str, new: str) -> str:
    assert old in text, old
    return text.replace(old, new)

header = source[:header_end]
header = swap(header, '"gap_notes.json"', '"excel_notes.json"')
header = swap(header, 'pres.title = "Two Ways to Measure the Gap";', 'pres.title = "From an Excel Sheet to Fool-Proof Code";')

title = blocks["// ── 1. Title"]
title = swap(title, '"Two ways to measure the gap between two fire edges"', '"From a hand-made Excel sheet to fool-proof code"')
title = swap(title, '"The 11 × 11 sheet, lines from the centre, closest point, and what they show on the real fires · Christine Langmayr"',
             '"The 11 × 11 answer key, what it taught the code, and what the code now shows on the real fires · Christine Langmayr"')

sheet = blocks["// ── 2. The sheet"]
sheet = swap(sheet, 'pres.addSection({ title: "The hand-made sheet" });\n', "")
sheet = sheet.replace('"The hand-made sheet"', '"The Excel sheet"')
sheet = swap(sheet, '"The 11 × 11 sheet: three fake fires, worked out by hand"', '"All three tests behave as expected"')
sheet = swap(sheet, "objectName: `sheet-counts-${i}` });",
             "objectName: `sheet-counts-${i}` });\n  label(s, SHEET_EXPECT[i], { x: x0, y: y0 + SIZE * cell + 0.85, w: 3.6, h: 0.4, fontSize: 15, bold: true, color: C.accent3, objectName: `sheet-expect-${i}` });")
sheet = swap(sheet, "TESTS.forEach((test, i) => {", 'const SHEET_EXPECT = ["✓ gap 0 everywhere, Dice 1", "✓ every gap negative", "✓ + east, − west"];\nTESTS.forEach((test, i) => {')
sheet = swap(sheet, "6.0);", "6.3);")
sheet = swap(sheet, "y: 6.45, w: 11.9, h: 0.35, objectName: \"sheet-note\"", "y: 6.65, w: 11.9, h: 0.3, objectName: \"sheet-note\"")

way1 = blocks["// ── 3. Way 1"]
way1 = swap(way1, 'pres.addSection({ title: "Two ways to measure" });\n', "")
way1 = way1.replace('"Two ways to measure"', '"The Excel sheet"')
way1 = swap(way1, '"Way 1: lines from the centre"', '"Step 4: the gap, along 8 lines from the centre"')

def bridge_block(name: str, new_title_old: str, new_title: str) -> str:
    text = blocks[name].replace('"Two ways to measure"', '"From sheet to code"')
    return swap(text, new_title_old, new_title)

match = bridge_block("// ── 5. Code matches", '"The code gives the same numbers as the sheet"', '"1. The sheet became an automatic test"')
way2 = bridge_block("// ── 4. Way 2", '"Way 2: closest point"', '"2. Closest point sees what the 8 lines cannot"')
finger = bridge_block("// ── 6. Thin finger", '"Why we need both: a thin finger can slip between the lines"', '"3. The lines have two blind spots, so we report both"')

real = blocks["// ── 7. Real fires"]
light = blocks["// ── 8. Lighting line"]

out = (header + "let noteIndex = 0;\n\n" + blocks["// ── Sheet grids"] + title + Path("excel_intro.js").read_text() + way1 + Path("excel_72.js").read_text() + sheet
       + Path("excel_bridge.js").read_text() + match + way2 + finger + real + light
       + Path("excel_decide.js").read_text() + blocks["pres.writeFile"])
out = re.sub(r"s\.addNotes\(NOTES\[\d+\]\);", "s.addNotes(NOTES[noteIndex++]);", out)
Path("build_excel.js").write_text(out)
print(out.count("NOTES[noteIndex++]"), "slides with notes;", out.count("addSection"), "sections")
