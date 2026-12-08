// ── 14. Decisions ──
pres.addSection({ title: "Next" });
s = pres.addSlide({ masterName: "Closing Dark", sectionTitle: "Next" });
s.addText("To decide today", { placeholder: "title" });
[
  ["1", "Confirm the sheet's assumptions", "Six labels (the 1 December notes said five), and which Dice to report: burning and burned apart, or footprint."],
  ["2", "Report both ways of measuring, side by side?", "Lines show the direction, closest point catches what slips between them."],
  ["3", "Leave out the directions along the lighting line?", "±20° around north and south, the same band the direction graph already greys out."],
  ["4", "Where should a line stop?", "At the first unburned square (the sheet) or at the farthest burning square (the code)? This decides whether dents show up."],
  ["5", "Closest point: one average or two?", "The code averages the two one-way averages. Pooling all measurements differs a little when the edges differ in length (too small: 1.035 against 1.041 m)."],
  ["6", "Then run it on more fires", "Trace the other six fires, so all three simulators can be scored on all eight."],
].forEach(([num, head, body], i) => {
  const y = 1.4 + i * 0.93;
  s.addText(num, { shape: pres.shapes.OVAL, x: 0.6, y, w: 0.6, h: 0.6, fill: { color: C.accent6 }, fontSize: 18, bold: true, color: C.text1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `decide-num-${num}` });
  s.addText(head, { x: 1.5, y: y - 0.05, w: 11.2, h: 0.42, fontSize: 19, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: `decide-head-${num}` });
  s.addText(body, { x: 1.5, y: y + 0.37, w: 11.2, h: 0.42, fontSize: 14, color: C.background2, margin: 0, isTextBox: true, objectName: `decide-body-${num}` });
});
s.addNotes(NOTES[noteIndex++]);
