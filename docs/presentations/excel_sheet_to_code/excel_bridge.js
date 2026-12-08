// ── 8. From sheet to code ──
pres.addSection({ title: "From sheet to code" });
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "From sheet to code" });
s.addText("How the sheet made the code more fool-proof", { placeholder: "title" });
[
  ["1", "The sheet became an automatic test", "The code is checked against the sheet's numbers every time it changes. If anyone breaks it, the test fails."],
  ["2", "Eight directions showed a blind spot", "By hand you only look along 8 lines. Anything between two lines is invisible. So the code now also measures closest point, which checks every edge square."],
  ["3", "A test that proves we need both", "A thin finger of fire between two lines: the lines say 0 m, closest point says 5 m."],
].forEach(([num, head, body], i) => {
  const x = 0.6 + i * 4.15;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.6, w: 3.75, h: 4.3, fill: { color: C.background2 }, rectRadius: 0.12, objectName: `bridge-card-${num}` });
  s.addText(num, { shape: pres.shapes.OVAL, x: x + 0.35, y: 1.95, w: 0.7, h: 0.7, fill: { color: C.accent3 }, fontSize: 20, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `bridge-num-${num}` });
  label(s, head, { x: x + 0.35, y: 2.9, w: 3.1, h: 0.85, fontSize: 20, bold: true, color: C.text1, objectName: `bridge-head-${num}` });
  label(s, body, { x: x + 0.35, y: 3.8, w: 3.1, h: 2.0, fontSize: 15, objectName: `bridge-body-${num}` });
});
label(s, "The next three slides take these one at a time.", { x: 0.6, y: 6.2, w: 12.1, h: 0.4, italic: true, objectName: "bridge-next" });
s.addNotes(NOTES[noteIndex++]);

