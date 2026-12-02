// Minimal DOM stand-in, just enough for assets/quiz.js and assets/persist.js.
// Aiyoh, no jsdom allowed (no new dependencies), so hand-roll lah.
function el(props) {
  const listeners = {};
  const classes = new Set();
  return Object.assign({
    dataset: {}, disabled: false, textContent: "", value: "", checked: false, type: "", id: "",
    classList: { add: (c) => classes.add(c), has: (c) => classes.has(c) },
    addEventListener(name, fn) { (listeners[name] = listeners[name] || []).push(fn); },
    dispatch(name) { (listeners[name] || []).forEach((fn) => fn({ target: this })); },
    _children: {},
    querySelector(sel) { return this._children[sel] || null; },
    querySelectorAll(sel) { return this._children[sel] || []; },
  }, props);
}

function install(doc, storage) {
  globalThis.document = doc;
  globalThis.localStorage = storage;
}

function load(path) {
  const full = require.resolve(path);
  delete require.cache[full];
  require(full);
}

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
  };
}

module.exports = { el, install, load, memoryStorage };
