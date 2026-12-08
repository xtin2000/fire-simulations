// ── 2. The idea ──
pres.addSection({ title: "The Excel sheet" });
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "The Excel sheet" });
s.addText("The idea: an answer key, made by hand", { placeholder: "title" });
label(s, "Before trusting the code on real fires, we need fake fires where we already know every right answer. Worked out by hand in Excel, with no code at all.", { x: 0.6, y: 1.45, w: 12.1, h: 0.9, fontSize: 18, color: C.text1, objectName: "idea-intro" });
[
  ["1", "Work it out by hand", "Three tiny fake fires, 11 × 11 squares. Every label, count, score and gap filled in by hand in Excel."],
  ["2", "Let the code do it", "The code gets the same three fake fires and computes everything itself."],
  ["3", "Compare", "Same numbers: the code is right. Different numbers: one of the two has a mistake, and we find out which."],
].forEach(([num, head, body], i) => {
  const x = 0.6 + i * 4.15;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.65, w: 3.75, h: 3.1, fill: { color: C.background2 }, rectRadius: 0.12, objectName: `idea-card-${num}` });
  s.addText(num, { shape: pres.shapes.OVAL, x: x + 0.35, y: 2.95, w: 0.7, h: 0.7, fill: { color: C.accent1 }, fontSize: 20, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `idea-num-${num}` });
  label(s, head, { x: x + 0.35, y: 3.85, w: 3.1, h: 0.45, fontSize: 20, bold: true, color: C.text1, objectName: `idea-head-${num}` });
  label(s, body, { x: x + 0.35, y: 4.35, w: 3.1, h: 1.3, fontSize: 15, objectName: `idea-body-${num}` });
  if (i < 2) s.addText("→", { x: x + 3.75, y: 3.8, w: 0.4, h: 0.6, fontSize: 28, bold: true, color: C.text2, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `idea-arrow-${num}` });
});
label(s, "Agreed with Gustavo on 1 December: 11 × 11, square fires, no code.", { x: 0.6, y: 6.1, w: 12.1, h: 0.4, italic: true, objectName: "idea-agreed" });
s.addNotes(NOTES[noteIndex++]);

// ── 3. The three fake fires ──
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "The Excel sheet" });
s.addText("The three fake fires", { placeholder: "title" });
{
  const STATE_FILL = { "-1": C.background2, "0": C.accent6, "1": C.text2 };
  const cell = 0.24, y0 = 1.95;
  const fires = [
    ["The real fire", REAL, "The same in every test. A 7 × 7 square: the outer ring is burning, the inside has burned out."],
    ["1. Identical", TESTS[0].sim, "The simulation is an exact copy of the real fire. Everything should match."],
    ["2. Too small", TESTS[1].sim, "5 × 5 instead of 7 × 7, around the same centre. It stops one square short on every side."],
    ["3. Moved one square east", TESTS[2].sim, "Same size, but one square to the right. One square too far in the east, one square short in the west."],
  ];
  fires.forEach(([title, grid, body], i) => {
    const x0 = 0.6 + i * 3.12;
    label(s, title, { x: x0, y: 1.45, w: 2.9, h: 0.4, fontSize: 17, bold: true, color: i === 0 ? C.text1 : C.accent1, objectName: `fires-title-${i}` });
    drawCells(s, x0, y0, cell, (r, c) => STATE_FILL[grid[r][c]], `fires-grid-${i}`);
    if (i > 0) outline(s, x0 + 2 * cell, y0 + 2 * cell, 7 * cell, 7 * cell, false, `fires-real-outline-${i}`);
    label(s, body, { x: x0, y: y0 + SIZE * cell + 0.2, w: 2.75, h: 1.3, fontSize: 15, color: C.text1, objectName: `fires-body-${i}` });
  });
  s.addShape(pres.shapes.LINE, { x: 3.47, y: 1.5, w: 0, h: 4.6, line: { color: HEX.grid, width: 1.5 }, objectName: "fires-divider" });
  legendStates(s, 0.6, 6.25);
}
s.addNotes(NOTES[noteIndex++]);

// ── 4. How a test tab works ──
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "The Excel sheet" });
s.addText("Steps 1 and 2: type two grids, the sheet labels every square", { placeholder: "title" });
{
  const STATE_FILL = { "-1": C.background2, "0": C.accent6, "1": C.text2 };
  const STATE_INK = { "-1": C.text2, "0": C.text1, "1": C.background1 };
  const SHORT = { hit: "H", miss: "M", falseAlarm: "FA", leading: "LD", lagging: "LG", neither: "N" };
  const cell = 0.28, y0 = 1.95, sim = TESTS[2].sim;
  const grids = [
    ["Real fire (typed by hand)", (r, c) => [STATE_FILL[REAL[r][c]], STATE_INK[REAL[r][c]], String(REAL[r][c])]],
    ["Simulated fire (typed by hand)", (r, c) => [STATE_FILL[sim[r][c]], STATE_INK[sim[r][c]], String(sim[r][c])]],
    ["Comparison (formulas)", (r, c) => { const key = LABEL[`${REAL[r][c]},${sim[r][c]}`]; return [LABEL_FILL[key], key === "hit" ? C.background1 : C.text1, SHORT[key]]; }],
  ];
  grids.forEach(([title, at], g) => {
    const x0 = 0.6 + g * 4.2;
    label(s, title, { x: x0, y: 1.5, w: 3.6, h: 0.4, fontSize: 16, bold: true, color: C.text1, objectName: `tab-grid-title-${g}` });
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const [fill, ink, text] = at(r, c);
      s.addText(text, { shape: pres.shapes.RECTANGLE, x: x0 + c * cell, y: y0 + r * cell, w: cell, h: cell, fill: { color: fill }, line: { color: C.background1, width: 0.5 }, fontSize: 8, color: ink, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `tab-grid-${g}-${r}-${c}` });
    }
    if (g < 2) s.addText(g === 0 ? "+" : "=", { x: x0 + SIZE * cell + 0.1, y: y0 + 1.1, w: 0.6, h: 0.6, fontSize: 32, bold: true, color: C.text2, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `tab-grid-op-${g}` });
  });
  label(s, "−1 not burned · 0 burning · +1 burned. Test 3: the simulation is moved one square east.", { x: 0.6, y: 5.15, w: 7.6, h: 0.4, objectName: "tab-grid-codes" });
  label(s, "How each square gets its label: look up the pair in the Outcome key.", { x: 0.6, y: 5.6, w: 7.6, h: 0.4, fontSize: 16, bold: true, color: C.text1, objectName: "tab-lookup-head" });
  label(s, "Real 0 and simulated +1 → leading (LD). Real +1 and simulated 0 → lagging (LG). Real fire and simulation agree → hit (H).", { x: 0.6, y: 6.0, w: 11, h: 0.7, fontSize: 15, objectName: "tab-lookup-body" });
}
s.addNotes(NOTES[noteIndex++]);

// ── 5. Counts and scores ──
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "The Excel sheet" });
s.addText("Step 3: count the labels and turn them into scores", { placeholder: "title" });
{
  const th = (t) => ({ text: t, options: { bold: true, fill: { color: C.background2 }, color: C.text1, align: "right" } });
  const thLeft = (t) => ({ text: t, options: { bold: true, fill: { color: C.background2 }, color: C.text1 } });
  const section = (t) => [{ text: t, options: { bold: true, color: C.text2, colspan: 4 } }];
  const row = (name, values, key) => [
    { text: name, options: { color: C.text1, bold: !!key } },
    ...values.map((v) => ({ text: v, options: { align: "right", color: C.text1 } })),
  ];
  s.addTable([
    [thLeft(""), th("1. Identical"), th("2. Too small"), th("3. Moved east")],
    section("Label counts (squares)"),
    row("Hit", ["49", "9", "32"]),
    row("Miss", ["0", "24", "7"]),
    row("False alarm", ["0", "0", "7"]),
    row("Leading", ["0", "0", "5"]),
    row("Lagging", ["0", "16", "5"]),
    row("Neither", ["72", "72", "65"]),
    section("Scores (1 = perfect)"),
    row("Hit share of the squares with fire", ["1", "0.18", "0.57"]),
    row("Dice, burning and burned kept apart", ["1", "0.26", "0.65"]),
    row("Footprint Dice, any fire counts as fire", ["1", "0.68", "0.86"]),
  ], { x: 0.6, y: 1.45, w: 7.4, colW: [3.8, 1.2, 1.2, 1.2], rowH: 0.4, fontSize: 14, valign: "middle", border: { type: "solid", pt: 0.75, color: HEX.grid }, objectName: "counts-table" });
}
label(s, "Every test adds up to 121 squares.", { x: 8.5, y: 1.5, w: 4.2, h: 0.45, fontSize: 18, bold: true, color: C.text1, objectName: "counts-check" });
label(s, "That is the first quick check that nothing was counted twice or forgotten.", { x: 8.5, y: 1.95, w: 4.2, h: 0.8, fontSize: 15, objectName: "counts-check-body" });
label(s, "Hit share", { x: 8.5, y: 3.0, w: 4.2, h: 0.45, fontSize: 18, bold: true, color: C.text1, objectName: "counts-hit-head" });
label(s, "Hits ÷ squares that have fire in either grid. The neither squares are left out, so empty ground cannot make a fire look good. Too small: 9 ÷ 49 = 0.18.", { x: 8.5, y: 3.45, w: 4.2, h: 1.3, fontSize: 15, objectName: "counts-hit-body" });
label(s, "Dice: next slide.", { x: 8.5, y: 4.95, w: 4.2, h: 0.45, fontSize: 18, bold: true, color: C.text1, objectName: "counts-dice-next" });
s.addNotes(NOTES[noteIndex++]);

// ── 6. How Dice works ──
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "The Excel sheet" });
s.addText("How the Dice score works", { placeholder: "title" });
{
  const cell = 0.3, x0 = 0.8, y0 = 1.65, sim = TESTS[1].sim;
  drawCells(s, x0, y0, cell, (r, c) => (REAL[r][c] >= 0 ? C.accent6 : C.background2), "dice-grid");
  outline(s, x0 + 3 * cell, y0 + 3 * cell, 5 * cell, 5 * cell, true, "dice-sim");
  label(s, "Too small. Orange: real fire, 49 squares. Inside the blue dashed line: simulated fire, 25 squares. Both have fire in those same 25.", { x: 0.6, y: y0 + SIZE * cell + 0.15, w: 3.8, h: 1.1, objectName: "dice-key" });
}
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.9, y: 1.55, w: 7.8, h: 1.35, fill: { color: C.background2 }, rectRadius: 0.1, objectName: "dice-formula-box" });
s.addText([
  { text: "Dice = 2 × squares where both have fire", options: { bold: true, breakLine: true } },
  { text: "÷ (real fire squares + simulated fire squares)", options: { bold: true } },
], { x: 5.2, y: 1.65, w: 7.3, h: 0.8, fontSize: 20, color: C.text1, margin: 0, isTextBox: true, objectName: "dice-formula" });
label(s, "1 = the two fires cover exactly the same squares. 0 = they do not touch at all.", { x: 5.2, y: 2.45, w: 7.3, h: 0.4, fontSize: 15, objectName: "dice-range" });
label(s, "Footprint Dice: any fire counts as fire", { x: 4.9, y: 3.15, w: 7.8, h: 0.4, fontSize: 18, bold: true, color: C.text1, objectName: "dice-fp-head" });
label(s, "2 × 25 ÷ (49 + 25) = 50 ÷ 74 = 0.68", { x: 4.9, y: 3.55, w: 7.8, h: 0.4, fontSize: 17, color: C.accent1, bold: true, objectName: "dice-fp-sum" });
label(s, "Burning and burned kept apart: the same sum twice, then average", { x: 4.9, y: 4.2, w: 7.8, h: 0.4, fontSize: 18, bold: true, color: C.text1, objectName: "dice-split-head" });
s.addTable([
  [{ text: "Only burning squares" }, { text: "2 × 0 ÷ (24 + 16)", options: { align: "right" } }, { text: "= 0", options: { align: "right", bold: true } }],
  [{ text: "Only burned squares" }, { text: "2 × 9 ÷ (25 + 9)", options: { align: "right" } }, { text: "= 0.53", options: { align: "right", bold: true } }],
  [{ text: "Average", options: { bold: true } }, { text: "(0 + 0.53) ÷ 2", options: { align: "right" } }, { text: "= 0.26", options: { align: "right", bold: true, color: C.accent1 } }],
], { x: 4.9, y: 4.65, w: 6.0, colW: [2.4, 2.4, 1.2], rowH: 0.4, fontSize: 15, color: C.text1, valign: "middle", border: { type: "solid", pt: 0.75, color: HEX.grid }, objectName: "dice-split-table" });
label(s, "Much lower, because the real burning ring and the simulated burning ring never sit on the same squares: the timing is wrong, so it counts as a mistake.", { x: 4.9, y: 6.0, w: 7.8, h: 0.7, fontSize: 15, italic: true, color: C.text1, objectName: "dice-why" });
s.addNotes(NOTES[noteIndex++]);
