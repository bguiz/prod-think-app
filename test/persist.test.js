const test = require("node:test");
const assert = require("node:assert");
const { el, install, load, memoryStorage } = require("./fake-dom");

function setup(fields, storage, lesson = "l1") {
  const doc = el();
  doc._children["main"] = el({ dataset: lesson ? { lesson } : {} });
  doc._children["[data-persist]"] = fields;
  install(doc, storage);
  load("../assets/persist.js");
}

test("restores text values from storage", () => {
  const f = el({ id: "ps", type: "textarea" });
  setup([f], memoryStorage({ "ptg-l1-ps": "hello" }));
  assert.strictEqual(f.value, "hello");
});

test("restores checkbox state from storage", () => {
  const on = el({ id: "a", type: "checkbox" }), off = el({ id: "b", type: "checkbox", checked: true });
  setup([on, off], memoryStorage({ "ptg-l1-a": "1", "ptg-l1-b": "0" }));
  assert.strictEqual(on.checked, true);
  assert.strictEqual(off.checked, false);
});

test("leaves fields alone when nothing is stored", () => {
  const f = el({ id: "ps", value: "default" });
  setup([f], memoryStorage());
  assert.strictEqual(f.value, "default");
});

test("saves on input using the ptg-<lesson>-<id> key format", () => {
  const storage = memoryStorage();
  const t = el({ id: "ps", type: "text" }), c = el({ id: "ok", type: "checkbox" });
  setup([t, c], storage, "l4");
  t.value = "typed"; t.dispatch("input");
  c.checked = true; c.dispatch("input");
  assert.deepStrictEqual(storage.data, { "ptg-l4-ps": "typed", "ptg-l4-ok": "1" });
  c.checked = false; c.dispatch("input");
  assert.strictEqual(storage.data["ptg-l4-ok"], "0");
});

test("falls back to the 'page' prefix without data-lesson", () => {
  const storage = memoryStorage();
  const f = el({ id: "x" });
  setup([f], storage, null);
  f.value = "v"; f.dispatch("input");
  assert.strictEqual(storage.data["ptg-page-x"], "v");
});

test("does not throw when storage is unavailable", () => {
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  const f = el({ id: "ps" });
  assert.doesNotThrow(() => setup([f], broken));
  f.value = "v";
  assert.doesNotThrow(() => f.dispatch("input"));
});
