const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const { applyTheme } = require(process.env.APPLY_THEME_JS);

const OUT = process.argv[2];
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, "gap_notes.json"), "utf8"));

const HEX = {
  ink: "2B2724", slate: "3D4A52", panel: "F3F2EF", white: "FFFFFF",
  hit: "2A78D6", miss: "EB6834", falseAlarm: "1BAF7A", leading: "9BD9BD", lagging: "F5B590",
  neither: "E7E5DF", ember: "E0A458", grid: "D9D6CE", exact: "52514E",
};
const THEME = {
  name: "Fire Validation",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: HEX.ink, lt1: HEX.white, dk2: HEX.slate, lt2: HEX.panel,
    accent1: HEX.hit, accent2: HEX.miss, accent3: HEX.falseAlarm, accent4: HEX.leading,
    accent5: HEX.lagging, accent6: HEX.ember, hlink: HEX.hit, folHlink: HEX.exact,
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "Two Ways to Measure the Gap";
pres.author = "Christine Langmayr";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: "Title Dark",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.3, w: 11.7, h: 1.6, fontSize: 44, bold: true, color: C.background1, align: "left", valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.1, w: 11.7, h: 1.2, fontSize: 20, color: C.accent6, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "Title Only",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 30, bold: true, color: C.text1, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "Fire-simulator validation · December 2026", options: { x: 0.6, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.text2, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.text2, align: "right" },
});
pres.defineSlideMaster({
  title: "Closing Dark",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 30, bold: true, color: C.background1, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
});

// ── Sheet grids: 11 x 11, rows top (north) to bottom, columns west to east ──
const SIZE = 11;
function square(top, bottom, left, right) {
  return Array.from({ length: SIZE }, (_, r) => Array.from({ length: SIZE }, (_, c) => {
    const row = r + 1, col = c + 1;
    if (row < top || row > bottom || col < left || col > right) return -1;
    return row === top || row === bottom || col === left || col === right ? 0 : 1;
  }));
}
const REAL = square(3, 9, 3, 9);
const TESTS = [
  { name: "Identical", sim: square(3, 9, 3, 9), counts: "49 hit · 72 neither" },
  { name: "Too small", sim: square(4, 8, 4, 8), counts: "9 hit · 24 miss · 16 lagging · 72 neither" },
  { name: "Moved one square east", sim: square(3, 9, 4, 10), counts: "32 hit · 7 miss · 7 false alarm · 5 leading · 5 lagging · 65 neither" },
];
const LABEL = { "-1,-1": "neither", "-1,0": "falseAlarm", "-1,1": "falseAlarm", "0,-1": "miss", "0,0": "hit", "0,1": "leading", "1,-1": "miss", "1,0": "lagging", "1,1": "hit" };
const LABEL_FILL = { hit: C.accent1, miss: C.accent2, falseAlarm: C.accent3, leading: C.accent4, lagging: C.accent5, neither: C.background2 };

function drawCells(slide, x0, y0, cell, fillAt, name) {
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
    slide.addShape(pres.shapes.RECTANGLE, {
      x: x0 + c * cell, y: y0 + r * cell, w: cell, h: cell,
      fill: { color: fillAt(r, c) }, line: { color: C.background1, width: 0.75 }, objectName: `${name}-${r}-${c}`,
    });
  }
}

function outline(slide, x, y, w, h, dashed, name) {
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h, fill: { color: C.background1, transparency: 100 },
    line: dashed ? { color: C.accent1, width: 2.25, dashType: "dash" } : { color: C.text1, width: 2.25 }, objectName: name,
  });
}

function segment(slide, x1, y1, x2, y2, line, name) {
  slide.addShape(pres.shapes.LINE, {
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    flipH: (x2 - x1) * (y2 - y1) < 0, line, objectName: name,
  });
}

function label(slide, text, opts) {
  slide.addText(text, { fontSize: 14, color: C.text2, margin: 0, isTextBox: true, valign: "top", ...opts });
}

function legendKey(slide, items, x, y) {
  let cursor = x;
  items.forEach(([key, text], i) => {
    slide.addShape(pres.shapes.RECTANGLE, { x: cursor, y: y + 0.05, w: 0.22, h: 0.22, fill: { color: LABEL_FILL[key] }, line: { color: C.text2, width: 0.5 }, objectName: `key-swatch-${i}` });
    label(slide, text, { x: cursor + 0.3, y, w: 1.4, h: 0.32, valign: "middle", objectName: `key-text-${i}` });
    cursor += 0.3 + text.length * 0.085 + 0.35;
  });
}

function legendStates(slide, x, y) {
  [["-1", "not burned (−1)"], ["0", "burning (0)"], ["1", "burned (+1)"]].forEach(([state, text], i) => {
    const fill = { "-1": C.background2, "0": C.accent6, "1": C.text2 }[state];
    slide.addShape(pres.shapes.RECTANGLE, { x: x + i * 2.3, y: y + 0.05, w: 0.22, h: 0.22, fill: { color: fill }, line: { color: C.text2, width: 0.5 }, objectName: `state-swatch-${i}` });
    label(slide, text, { x: x + i * 2.3 + 0.3, y, w: 1.9, h: 0.32, valign: "middle", objectName: `state-text-${i}` });
  });
  label(slide, "Black outline on the three simulations: where the real fire is.", { x: x + 7.0, y, w: 5.1, h: 0.32, valign: "middle", objectName: "state-outline-note" });
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const UNIT = COMPASS.map((_, i) => [Math.sin(i * Math.PI / 4), -Math.cos(i * Math.PI / 4)]);

let s;

// ── 1. Title ──
pres.addSection({ title: "Opening" });
s = pres.addSlide({ masterName: "Title Dark", sectionTitle: "Opening" });
s.addText("Two ways to measure the gap between two fire edges", { placeholder: "title" });
s.addText("The 11 × 11 sheet, lines from the centre, closest point, and what they show on the real fires · Christine Langmayr", { placeholder: "body" });
s.addNotes(NOTES[0]);

// ── 2. The sheet ──
pres.addSection({ title: "The hand-made sheet" });
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "The hand-made sheet" });
s.addText("The 11 × 11 sheet: three fake fires, worked out by hand", { placeholder: "title" });
TESTS.forEach((test, i) => {
  const x0 = 0.75 + i * 4.15, y0 = 1.95, cell = 0.27;
  label(s, `${i + 1}. ${test.name}`, { x: x0, y: 1.45, w: 3.6, h: 0.4, fontSize: 18, bold: true, color: C.text1, objectName: `sheet-title-${i}` });
  drawCells(s, x0, y0, cell, (r, c) => LABEL_FILL[LABEL[`${REAL[r][c]},${test.sim[r][c]}`]], `sheet-${i}`);
  label(s, test.counts, { x: x0, y: y0 + SIZE * cell + 0.15, w: 3.4, h: 0.7, objectName: `sheet-counts-${i}` });
});
legendKey(s, [["hit", "hit"], ["miss", "miss"], ["falseAlarm", "false alarm"], ["leading", "leading"], ["lagging", "lagging"], ["neither", "neither"]], 0.75, 6.0);
label(s, "Each square is 1 m. Real fire: a 7 × 7 square, its edge burning, its inside burned.", { x: 0.75, y: 6.45, w: 11.9, h: 0.35, objectName: "sheet-note" });
s.addNotes(NOTES[1]);

// ── 3. Way 1: lines ──
pres.addSection({ title: "Two ways to measure" });
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "Two ways to measure" });
s.addText("Way 1: lines from the centre", { placeholder: "title" });
{
  const cell = 0.3, x0 = 1.25, y0 = 1.75, cx = x0 + 5.5 * cell, cy = y0 + 5.5 * cell;
  drawCells(s, x0, y0, cell, (r, c) => (REAL[r][c] >= 0 ? C.accent6 : C.background2), "rays-grid");
  outline(s, x0 + 3 * cell, y0 + 3 * cell, 5 * cell, 5 * cell, true, "rays-sim");
  const gaps = ["−1", "−1.41", "−1", "−1.41", "−1", "−1.41", "−1", "−1.41"];
  UNIT.forEach(([dx, dy], i) => {
    const reach = 1.55;
    segment(s, cx, cy, cx + dx * reach, cy + dy * reach, { color: C.text1, width: 1.5 }, `ray-${i}`);
    const lx = cx + dx * 1.95, ly = cy + dy * 1.95;
    s.addText(gaps[i], { x: lx - 0.4, y: ly - 0.17, w: 0.8, h: 0.34, fontSize: 15, bold: true, color: C.text1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `ray-gap-${i}` });
  });
  s.addShape(pres.shapes.OVAL, { x: cx - 0.06, y: cy - 0.06, w: 0.12, h: 0.12, fill: { color: C.text1 }, objectName: "rays-centre" });
  label(s, "Orange: real fire · blue dashed: simulation (test 2, too small)", { x: 0.6, y: 6.15, w: 5.2, h: 0.5, objectName: "rays-key" });
}
[
  ["1", "Draw a straight line from the centre", "One line per direction: 8 on the sheet, every 5° in the code."],
  ["2", "Walk out along it", "Note where the real fire ends and where the simulation ends."],
  ["3", "Subtract", "Simulation minus real, in metres. + went too far, − stopped short."],
].forEach(([num, head, body], i) => {
  const y = 1.7 + i * 1.35;
  s.addText(num, { shape: pres.shapes.OVAL, x: 6.4, y, w: 0.6, h: 0.6, fill: { color: C.accent1 }, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `rays-step-num-${i}` });
  label(s, head, { x: 7.25, y: y - 0.02, w: 5.4, h: 0.4, fontSize: 20, bold: true, color: C.text1, objectName: `rays-step-head-${i}` });
  label(s, body, { x: 7.25, y: y + 0.42, w: 5.4, h: 0.7, fontSize: 16, objectName: `rays-step-body-${i}` });
});
label(s, "Good at: telling you which direction is off.", { x: 6.4, y: 5.85, w: 6.3, h: 0.45, fontSize: 18, italic: true, color: C.text1, objectName: "rays-strength" });
s.addNotes(NOTES[2]);

// ── 4. Way 2: closest point ──
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "Two ways to measure" });
s.addText("Way 2: closest point", { placeholder: "title" });
{
  const cell = 0.3, x0 = 1.25, y0 = 1.75;
  drawCells(s, x0, y0, cell, (r, c) => (REAL[r][c] >= 0 ? C.accent6 : C.background2), "closest-grid");
  outline(s, x0 + 3 * cell, y0 + 2 * cell, 7 * cell, 7 * cell, true, "closest-sim");
  for (let r = 2; r <= 8; r++) {
    const y = y0 + (r + 0.5) * cell;
    segment(s, x0 + 2.5 * cell, y, x0 + 3.5 * cell, y, { color: C.text1, width: 1.5, endArrowType: "triangle" }, `closest-west-${r}`);
    segment(s, x0 + 8.5 * cell, y, x0 + 9.5 * cell, y, { color: C.text1, width: 1.5, endArrowType: "triangle" }, `closest-east-${r}`);
  }
  label(s, "Test 3, moved one square east. Arrows: edge squares 1 m from the other edge. Top and bottom edges sit on each other: 0 m.", { x: 0.6, y: 5.3, w: 5.2, h: 0.9, objectName: "closest-key" });
}
[
  ["1", "Take every edge square of one fire", "Not just 8 or 72 directions: all of them."],
  ["2", "Find the nearest edge square of the other fire", "Measure that distance. Then do the same the other way round."],
  ["3", "Report the average and the worst", "Moved-east test: half the edge squares are 1 m off, half are 0. Average 0.5 m, worst 1 m."],
].forEach(([num, head, body], i) => {
  const y = 1.7 + i * 1.35;
  s.addText(num, { shape: pres.shapes.OVAL, x: 6.4, y, w: 0.6, h: 0.6, fill: { color: C.accent1 }, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `closest-step-num-${i}` });
  label(s, head, { x: 7.25, y: y - 0.02, w: 5.4, h: 0.4, fontSize: 20, bold: true, color: C.text1, objectName: `closest-step-head-${i}` });
  label(s, body, { x: 7.25, y: y + 0.42, w: 5.4, h: 0.7, fontSize: 16, objectName: `closest-step-body-${i}` });
});
label(s, "Good at: catching everything. But it has no direction.", { x: 6.4, y: 5.85, w: 6.3, h: 0.45, fontSize: 18, italic: true, color: C.text1, objectName: "closest-strength" });
s.addNotes(NOTES[3]);

// ── 5. Code matches the sheet ──
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "Two ways to measure" });
s.addText("The code gives the same numbers as the sheet", { placeholder: "title" });
{
  const th = (t) => ({ text: t, options: { bold: true, fill: { color: C.background2 }, color: C.text1, align: "center" } });
  const td = (t) => ({ text: t, options: { color: C.text1, align: "center" } });
  const rowHead = (t) => ({ text: t, options: { bold: true, color: C.text1, align: "left" } });
  s.addTable([
    [th("Test"), ...COMPASS.map(th), th("Closest: average"), th("Closest: worst")],
    [rowHead("1. Identical"), ...Array(8).fill(td("0")), td("0"), td("0")],
    [rowHead("2. Too small"), ...["−1", "−1.41", "−1", "−1.41", "−1", "−1.41", "−1", "−1.41"].map(td), td("1.03"), td("1.41")],
    [rowHead("3. Moved 1 east"), ...["0", "0", "+1", "0", "0", "−1.41", "−1", "−1.41"].map(td), td("0.50"), td("1.00")],
  ], { x: 0.6, y: 1.6, w: 12.1, colW: [2.2, 0.85, 0.85, 0.85, 0.85, 0.85, 0.85, 0.85, 0.85, 1.6, 1.5], rowH: 0.62, fontSize: 16, valign: "middle", border: { type: "solid", pt: 0.75, color: HEX.grid }, objectName: "match-table" });
}
s.addText("✓", { shape: pres.shapes.OVAL, x: 0.6, y: 4.5, w: 0.8, h: 0.8, fill: { color: C.accent3 }, fontSize: 28, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "match-tick" });
label(s, "Every number matches. The code is tested against this table every time it changes.", { x: 1.65, y: 4.5, w: 11, h: 0.45, fontSize: 20, bold: true, color: C.text1, objectName: "match-head" });
label(s, "Only difference: the diagonals read 1.40 in the code and 1.41 on the sheet, because the code walks in 10 cm steps.", { x: 1.65, y: 5.0, w: 11, h: 0.5, fontSize: 16, objectName: "match-body" });
s.addNotes(NOTES[4]);

// ── 6. Thin finger ──
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "Two ways to measure" });
s.addText("Why we need both: a thin finger can slip between the lines", { placeholder: "title" });
{
  const scale = 0.075, cx = 3.2, cy = 4.3;
  s.addShape(pres.shapes.RECTANGLE, { x: cx - 10 * scale, y: cy - 10 * scale, w: 20 * scale, h: 20 * scale, fill: { color: C.accent6 }, line: { color: C.text1, width: 2 }, objectName: "finger-square" });
  s.addShape(pres.shapes.RECTANGLE, { x: cx + 4 * scale, y: cy - 15 * scale, w: 1 * scale, h: 5 * scale, fill: { color: C.accent2 }, line: { color: C.accent2, width: 0.75 }, objectName: "finger-tongue" });
  UNIT.forEach(([dx, dy], i) => {
    segment(s, cx, cy, cx + dx * 2.0, cy + dy * 2.0, { color: C.accent1, width: 1.5, dashType: "dash" }, `finger-ray-${i}`);
  });
  s.addShape(pres.shapes.OVAL, { x: cx - 0.06, y: cy - 0.06, w: 0.12, h: 0.12, fill: { color: C.text1 }, objectName: "finger-centre" });
  label(s, "Orange square: real fire. Red: a 5 m finger, one square wide, only in the simulation. Blue dashed: the 8 lines.", { x: 0.6, y: 6.35, w: 5.4, h: 0.6, objectName: "finger-key" });
}
s.addText("0 m", { x: 6.6, y: 1.6, w: 2.8, h: 0.9, fontSize: 48, bold: true, color: C.accent1, margin: 0, isTextBox: true, objectName: "finger-stat-rays" });
label(s, "Lines (8 directions): the finger sits between two lines, so they never see it", { x: 6.6, y: 2.45, w: 2.8, h: 0.9, objectName: "finger-stat-rays-label" });
s.addText("5 m", { x: 9.9, y: 1.6, w: 2.8, h: 0.9, fontSize: 48, bold: true, color: C.accent2, margin: 0, isTextBox: true, objectName: "finger-stat-closest" });
label(s, "Closest point: the tip of the finger is 5 m from the real edge", { x: 9.9, y: 2.45, w: 2.8, h: 0.9, objectName: "finger-stat-closest-label" });
label(s, "Blind spot 1: between two lines", { x: 6.6, y: 3.5, w: 6.1, h: 0.4, fontSize: 18, bold: true, color: C.text1, objectName: "finger-blind1-head" });
label(s, "The code's 72 lines do catch this finger. But 100 m out they are almost 9 m apart, so anything thinner can still slip through.", { x: 6.6, y: 3.9, w: 6.1, h: 0.75, fontSize: 15, objectName: "finger-spacing" });
label(s, "Blind spot 2: dents", { x: 6.6, y: 4.75, w: 6.1, h: 0.4, fontSize: 18, bold: true, color: C.text1, objectName: "finger-blind2-head" });
label(s, "A line only measures where the fire ends. A dent further in is invisible to it, even with 72 lines. This happens on F19 (in two slides).", { x: 6.6, y: 5.15, w: 6.1, h: 0.75, fontSize: 15, objectName: "finger-blind2-body" });
label(s, "Closest point checks every edge square, dents included. So we report both: if closest point is much bigger, the lines missed something.", { x: 6.6, y: 6.0, w: 6.1, h: 0.8, fontSize: 18, italic: true, color: C.text1, objectName: "finger-rule" });
s.addNotes(NOTES[5]);

// ── 7. Real fires ──
pres.addSection({ title: "Real fires" });
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "Real fires" });
s.addText("On the real fires the two ways mostly agree", { placeholder: "title" });
{
  const th = (t, right) => ({ text: t, options: { bold: true, fill: { color: C.background2 }, color: C.text1, align: right ? "right" : "left" } });
  const row = (fire, engine, values, flag) => [
    { text: fire, options: { color: C.text1 } }, { text: engine, options: { color: C.text1 } },
    ...values.map((v, j) => ({ text: v, options: { align: "right", bold: flag && j === 1, color: flag && j === 1 ? C.accent2 : C.text1 } })),
  ];
  s.addTable([
    [th("Fire"), th("Simulator"), th("Lines: average", true), th("Lines: worst", true), th("Closest: average", true), th("Closest: worst", true)],
    row("C064", "ELMFIRE", ["8.9", "34.0", "7.5", "34.0"]),
    row("C064", "WRF-SFIRE", ["6.4", "33.0", "8.2", "32.2"]),
    row("C064", "FDS", ["5.0", "25.7", "7.0", "18.6"]),
    row("F19", "ELMFIRE", ["20.0", "96.1", "17.5", "67.0"], true),
    row("F19", "WRF-SFIRE", ["14.8", "91.1", "19.4", "83.5"], true),
    row("F19", "FDS", ["5.0", "88.1", "5.1", "28.0"], true),
  ], { x: 0.6, y: 1.5, w: 8.2, colW: [0.9, 1.8, 1.4, 1.3, 1.45, 1.35], rowH: 0.55, fontSize: 15, valign: "middle", border: { type: "solid", pt: 0.75, color: HEX.grid }, objectName: "real-table" });
  label(s, "Metres, at one moment: C064 at 53 s, F19 at 86 s.", { x: 0.6, y: 5.55, w: 8.2, h: 0.4, objectName: "real-units" });
}
label(s, "Averages agree", { x: 9.3, y: 1.5, w: 3.4, h: 0.45, fontSize: 20, bold: true, color: C.text1, objectName: "real-agree-head" });
label(s, "Both ways put FDS closest to the real fire on both fires.", { x: 9.3, y: 1.95, w: 3.4, h: 0.9, fontSize: 16, objectName: "real-agree-body" });
label(s, "F19 worst: lines too big", { x: 9.3, y: 3.2, w: 3.4, h: 0.45, fontSize: 20, bold: true, color: C.accent2, objectName: "real-odd-head" });
label(s, "FDS: lines say 88 m, closest point says the edges are never more than 28 m apart. Next slide.", { x: 9.3, y: 3.65, w: 3.4, h: 1.2, fontSize: 16, objectName: "real-odd-body" });
s.addNotes(NOTES[6]);

// ── 8. Lighting line ──
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "Real fires" });
s.addText("On F19 the lines along the lighting line exaggerate", { placeholder: "title" });
{
  const lineX = 3.6, top = 1.7, bottom = 6.2, cy = (top + bottom) / 2;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.9, y: top + 0.35, w: lineX - 0.95, h: bottom - top - 0.7, fill: { color: C.accent6 }, rectRadius: 0.4, line: { color: C.text1, width: 2 }, objectName: "light-real-fire" });
  s.addShape(pres.shapes.RECTANGLE, { x: lineX - 0.05, y: top, w: 0.1, h: bottom - top, fill: { color: C.text2 }, objectName: "light-line" });
  segment(s, lineX + 0.15, cy, lineX + 0.15, top, { color: C.accent2, width: 2.5, beginArrowType: "triangle" }, "light-ray-north");
  segment(s, lineX + 0.15, cy, lineX + 0.15, bottom, { color: C.accent2, width: 2.5, endArrowType: "triangle" }, "light-ray-south");
  s.addShape(pres.shapes.OVAL, { x: lineX - 0.08, y: cy - 0.08, w: 0.16, h: 0.16, fill: { color: C.text1 }, objectName: "light-centre" });
  label(s, "lighting line", { x: lineX + 0.35, y: top, w: 1.6, h: 0.35, objectName: "light-line-label" });
  label(s, "fire spreads this way ←", { x: 0.9, y: cy - 0.2, w: 2.6, h: 0.4, fontSize: 14, color: C.text1, align: "center", objectName: "light-fire-label" });
  label(s, "lines going north and south (red) run right along the lighting line", { x: lineX + 0.35, y: cy + 0.3, w: 1.9, h: 1.2, objectName: "light-ray-label" });
}
label(s, "Along the lighting line, the real fire reads 0 m and all three simulations about 90 m. The lines skim along the edge of the fire, so a thin strip turns into a huge gap.", { x: 6.4, y: 1.5, w: 6.3, h: 1.3, fontSize: 16, color: C.text1, objectName: "light-explain" });
{
  const th = (t, right) => ({ text: t, options: { bold: true, fill: { color: C.background2 }, color: C.text1, align: right ? "right" : "left" } });
  const td = (t, bold) => ({ text: t, options: { align: "right", bold, color: bold ? C.accent1 : C.text1 } });
  s.addTable([
    [th("F19, worst gap (m)"), th("Lines: all", true), th("Lines: without ±20° of N and S", true), th("Closest point", true)],
    [{ text: "ELMFIRE" }, td("96.1"), td("70.6", true), td("67.0")],
    [{ text: "WRF-SFIRE" }, td("91.1"), td("83.7", true), td("83.5")],
    [{ text: "FDS" }, td("88.1"), td("14.7", true), td("28.0")],
  ], { x: 6.4, y: 3.0, w: 6.3, colW: [1.7, 1.2, 2.1, 1.3], rowH: 0.55, fontSize: 15, color: C.text1, valign: "middle", border: { type: "solid", pt: 0.75, color: HEX.grid }, objectName: "light-table" });
label(s, "Leave those directions out: ELMFIRE and WRF-SFIRE then agree with closest point. FDS still differs, 15 against 28 m: the 28 m is at a dent in the real edge that the lines run past (blind spot 2).", { x: 6.4, y: 5.3, w: 6.3, h: 1.3, fontSize: 16, italic: true, color: C.text1, objectName: "light-fix" });
}
s.addNotes(NOTES[7]);

// ── 9. Decisions ──
pres.addSection({ title: "Next" });
s = pres.addSlide({ masterName: "Closing Dark", sectionTitle: "Next" });
s.addText("To decide today", { placeholder: "title" });
[
  ["1", "Report both ways, side by side?", "Lines show the direction, closest point catches what slips between them."],
  ["2", "Leave out the directions along the lighting line?", "±20° around north and south, the same band the direction graph already greys out."],
  ["3", "Then run it on more fires", "Trace the other six fires, so all three simulators can be scored on all eight."],
].forEach(([num, head, body], i) => {
  const y = 1.6 + i * 1.5;
  s.addText(num, { shape: pres.shapes.OVAL, x: 0.6, y, w: 0.7, h: 0.7, fill: { color: C.accent6 }, fontSize: 20, bold: true, color: C.text1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `decide-num-${num}` });
  s.addText(head, { x: 1.6, y: y - 0.05, w: 11.1, h: 0.5, fontSize: 22, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: `decide-head-${num}` });
  s.addText(body, { x: 1.6, y: y + 0.5, w: 11.1, h: 0.5, fontSize: 16, color: C.background2, margin: 0, isTextBox: true, objectName: `decide-body-${num}` });
});
s.addNotes(NOTES[8]);

pres.writeFile({ fileName: OUT }).then(async () => {
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
});
