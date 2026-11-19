/* Reusable autosave. Add data-persist to any input/textarea/checkbox with an id,
   and data-lesson="lesson-key" on <main>. Values live in this browser only. */
(function () {
  var main = document.querySelector("main");
  var prefix = "ptg-" + ((main && main.dataset.lesson) || "page") + "-";
  document.querySelectorAll("[data-persist]").forEach(function (el) {
    var key = prefix + el.id, box = el.type === "checkbox";
    try {
      var v = localStorage.getItem(key);
      if (v !== null) { if (box) el.checked = v === "1"; else el.value = v; }
    } catch (e) {}
    el.addEventListener("input", function () {
      try { localStorage.setItem(key, box ? (el.checked ? "1" : "0") : el.value); } catch (e) {}
    });
  });
})();
