// The game's level data and pure helpers live inline in the HTML between
// @@LEVELS-BEGIN / @@LEVELS-END. Evaluate just that block in a vm.
// Not counted by Node's file coverage (it is inline), but checks real content.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "../game/product-thinking-game.html"), "utf8");
const m = html.match(/\/\/ @@LEVELS-BEGIN([\s\S]*?)\/\/ @@LEVELS-END/);
assert.ok(m, "level block markers present");
const g = vm.runInNewContext(m[1] + "\n;({SPECIES,LEVELS,TOWNS,OW,parseLevel,buildOverworld,gateIsOpen,makeBuilder})");

test("every level parses with no errors", () => {
  assert.strictEqual(g.LEVELS.length, 7);
  for (const def of g.LEVELS) {
    const L = g.parseLevel(def);
    assert.strictEqual(L.errors.length, 0, `${def.id}: ${L.errors.join("; ")}`); // vm arrays are cross-realm, so no deepStrictEqual
    assert.ok(L.start && L.exit, `${def.id} has start and exit`);
  }
});

test("every enemy uses a known species", () => {
  for (const def of g.LEVELS) {
    for (const e of g.parseLevel(def).enemies) {
      assert.ok(g.SPECIES[e.spec.sp], `${def.id}: unknown species ${e.spec.sp}`);
    }
  }
});

test("gateIsOpen handles all-of and any-of gates", () => {
  assert.strictEqual(g.gateIsOpen({ needs: ["a", "b"] }, { a: true }), false);
  assert.strictEqual(g.gateIsOpen({ needs: ["a", "b"] }, { a: true, b: true }), true);
  assert.strictEqual(g.gateIsOpen({ needs: ["a", "b"], any: true }, { b: true }), true);
  assert.strictEqual(g.gateIsOpen({ needs: ["a", "b"], any: true }, {}), false);
});

test("makeBuilder clips out-of-range writes and chains", () => {
  const b = g.makeBuilder(4, 3);
  b.at(-1, 0, "x").at(9, 9, "x").frame().str(1, 1, "a b");
  assert.strictEqual(b.g[2].join(""), "####");
  assert.strictEqual(b.g[1].join(""), "#a b"); // str() skips spaces and overwrites the frame
});

test("every town is reachable in order as levels are cleared", () => {
  const grid = g.buildOverworld();
  const towns = g.TOWNS;
  const cleared = {};
  for (const t of towns) {
    const seen = new Set([g.OW.start.x + "," + g.OW.start.y]);
    const q = [[g.OW.start.x, g.OW.start.y]];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = nx + "," + ny;
        if (nx < 0 || ny < 0 || nx >= g.OW.w || ny >= g.OW.h || seen.has(k)) continue;
        const c = grid[ny][nx];
        const isTown = towns.some((tt) => tt.x === nx && tt.y === ny);
        const gate = c >= "0" && c <= "9" && g.gateIsOpen(g.OW.gates[+c], cleared);
        if (isTown || gate || c === ":" || c === "=" || c === "." || c === ",") { seen.add(k); q.push([nx, ny]); }
      }
    }
    assert.ok(seen.has(t.x + "," + t.y), `${t.id} reachable once earlier levels are cleared`);
    cleared[t.id] = true;
  }
});

test("lesson quizzes have valid data-correct and feedback, persist fields have unique ids", () => {
  const dir = path.join(__dirname, "../lessons");
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith(".html"))) {
    const s = fs.readFileSync(path.join(dir, f), "utf8");
    const parts = s.split(/(?=<div class="quiz")/).slice(1);
    parts.forEach((p, i) => {
      const body = p.split(/(?=<div class="quiz")/)[0];
      const c = body.match(/data-correct="(\d+)"/);
      const nOpts = (body.match(/class="opt"/g) || []).length;
      assert.ok(c && Number(c[1]) < nOpts, `${f} quiz ${i}: data-correct in range`);
      assert.ok(/class="fb"/.test(body), `${f} quiz ${i}: has feedback element`);
    });
    const ids = [...s.matchAll(/<(?:input|textarea)[^>]*data-persist[^>]*>/g)].map((x) => {
      const id = x[0].match(/\sid="([^"]+)"/);
      assert.ok(id, `${f}: persist field has id: ${x[0].slice(0, 60)}`);
      return id[1];
    });
    assert.strictEqual(new Set(ids).size, ids.length, `${f}: persist ids unique`);
  }
});
