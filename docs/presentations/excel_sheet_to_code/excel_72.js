// ── 8. 72 lines in the code ──
s = pres.addSlide({ masterName: "Title Only", sectionTitle: "The Excel sheet" });
s.addText("In the code: 72 lines instead of 8", { placeholder: "title" });
{
  const cx = 3.0, cy = 3.95, radius = 2.1;
  s.addShape(pres.shapes.OVAL, { x: cx - 1.5, y: cy - 1.2, w: 2.6, h: 2.2, fill: { color: C.accent6 }, line: { color: C.text1, width: 1.5 }, objectName: "lines72-fire" });
  for (let i = 0; i < 72; i++) {
    const angle = (i * 5 + 2.5) * Math.PI / 180;
    const highlight = i === 17 || i === 18;
    segment(s, cx, cy, cx + Math.sin(angle) * radius, cy - Math.cos(angle) * radius,
      { color: highlight ? C.accent2 : C.accent1, width: highlight ? 2 : 0.75 }, `lines72-ray-${i}`);
  }
  s.addShape(pres.shapes.OVAL, { x: cx - 0.06, y: cy - 0.06, w: 0.12, h: 0.12, fill: { color: C.text1 }, objectName: "lines72-centre" });
  label(s, "Red: two neighbouring lines. Close to the centre they almost touch; further out there is a growing gap between them.", { x: 0.6, y: 6.35, w: 4.9, h: 0.6, objectName: "lines72-key" });
}
[
  ["One line every 5°", "360° ÷ 5° = 72 lines around the fire, instead of the sheet's 8 compass directions."],
  ["Why more lines?", "A real fire is not a square. Its front, sides and back all move differently, so 8 directions would skip most of the edge."],
  ["Each line walks out in 10 cm steps", "It records the farthest burning square on the line. The small steps are why the code says 1.40 where the sheet says 1.41."],
].forEach(([head, body], i) => {
  const y = 1.5 + i * 1.05;
  label(s, head, { x: 6.0, y, w: 6.7, h: 0.4, fontSize: 18, bold: true, color: C.text1, objectName: `lines72-head-${i}` });
  label(s, body, { x: 6.0, y: y + 0.4, w: 6.7, h: 0.6, fontSize: 15, objectName: `lines72-body-${i}` });
});
label(s, "But the lines spread apart as they go out", { x: 6.0, y: 4.75, w: 6.7, h: 0.4, fontSize: 18, bold: true, color: C.accent2, objectName: "lines72-spread-head" });
s.addTable([
  [{ text: "Distance from the centre", options: { bold: true, fill: { color: C.background2 } } }, ...["10 m", "50 m", "100 m", "200 m"].map((t) => ({ text: t, options: { bold: true, fill: { color: C.background2 }, align: "right" } }))],
  [{ text: "Gap between two lines" }, ...["0.9 m", "4.4 m", "8.7 m", "17.5 m"].map((t) => ({ text: t, options: { align: "right" } }))],
], { x: 6.0, y: 5.2, w: 6.7, colW: [2.7, 1.0, 1.0, 1.0, 1.0], rowH: 0.42, fontSize: 15, color: C.text1, valign: "middle", border: { type: "solid", pt: 0.75, color: HEX.grid }, objectName: "lines72-spread-table" });
label(s, "Anything narrower than that gap can slip between two lines.", { x: 6.0, y: 6.15, w: 6.7, h: 0.4, fontSize: 15, italic: true, color: C.text1, objectName: "lines72-spread-note" });
s.addNotes(NOTES[noteIndex++]);

