const assert = require("node:assert/strict"),
  fs = require("fs"),
  vm = require("vm"),
  a = require("../dictionary.json"),
  k = require("../assets/katex/katex.min.js");
const ids = new Set(a.map((d) => d.id));
assert.equal(ids.size, a.length);
let count = 0;
for (const d of a) {
  assert(d.title && d.learning.intro && d.category, d.id);
  for (const id of [
    ...(d.learning.related || []),
    ...(d.learning.prerequisites || []),
  ])
    assert(ids.has(id), id);
  if (d.learning.sim != null)
    assert(
      Number.isInteger(d.learning.sim) &&
        d.learning.sim >= 0 &&
        d.learning.sim <= 9,
    );
  for (const t of [
    ...(d.latex || []),
    ...d.steps.map((s) => s.latex),
    ...(d.worked || []),
  ]) {
    assert(t, d.id);
    k.renderToString(t, { throwOnError: true });
    count++;
  }
}
let stages = vm.runInNewContext(
  fs.readFileSync("js/app.js", "utf8").match(/const stages\s*=([\s\S]*?);/)[1],
);
let road = stages.flatMap((s) => s[1]).map((n) => "mri-" + n);
assert.deepEqual([...road].sort(), [...ids].sort());
const values = vm.runInNewContext(
  fs.readFileSync("js/visual.js", "utf8") + ";ghostValues",
);
for (let deg = 0; deg <= 180; deg++) {
  const [a, b, r, p] = values(deg);
  assert(Math.abs(a * a + b * b - 1) < 1e-10);
  if (deg === 180) assert(r === null && p === null);
  else assert(Math.abs(r - Math.tan((deg * Math.PI) / 360)) < 1e-10);
  // Inverse DFT of an alternating phase error for a unit impulse at zero.
  for (let j = 0; j < 16; j++) {
    let x = 0,
      y = 0;
    for (let m = 0; m < 16; m++) {
      const angle =
        (2 * Math.PI * m * j) / 16 + ((m % 2) * deg * Math.PI) / 180;
      x += Math.cos(angle);
      y += Math.sin(angle);
    }
    assert(
      Math.abs(Math.hypot(x, y) / 16 - (j === 0 ? a : j === 8 ? b : 0)) < 1e-10,
    );
  }
}
console.log(a.length, count);
