// Picture for the sample lesson: customers joined to their orders.
const LESSON_ART = (() => {
  const rows = (x, y, w, list) => list.map(([n, t, off], i) => `<rect x="${x}" y="${y + i * 50}" width="${w}" height="46" fill="var(--${off ? "rule" : "sheet"})"/><text x="${x + 16}" y="${y + 32 + i * 50}">${n}</text><text x="${x + 50}" y="${y + 32 + i * 50}">${t}</text>`).join("");
  return `<g style="font-family:var(--font);font-weight:var(--w-read)" font-size="24" fill="var(--ink)"><path d="M400 158C480 158 480 108 560 108M400 158C480 158 480 208 560 208M400 208C480 208 480 158 560 158M400 308C480 308 480 258 560 258" fill="none" stroke="var(--l1)" stroke-width="7"/>
<text x="110" y="116" style="font-weight:var(--w-title)" font-size="29">customers</text>${rows(110, 133, 290, [[1, "Meera"], [2, "Arjun"], [3, "Farhan", 1], [4, "Divya"]])}
<text x="560" y="66" style="font-weight:var(--w-title)" font-size="29">orders</text>${rows(560, 83, 300, [[1, "Notebook"], [2, "Headphones"], [1, "Backpack"], [4, "Desk lamp"]])}</g>`;
})();
