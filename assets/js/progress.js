/* Persist task-list checkboxes per page in localStorage and show a progress bar.
   Works with MkDocs Material instant navigation. */
(function () {
  function key() { return "ninja-progress:" + location.pathname; }
  function init() {
    var boxes = document.querySelectorAll(".md-typeset .task-list-item input[type=checkbox]");
    if (!boxes.length) return;
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key()) || "{}"); } catch (e) {}
    var bar = document.createElement("div");
    bar.className = "ninja-progress";
    bar.innerHTML = '<div class="label"></div><div class="bar"><div class="fill"></div></div>';
    var content = document.querySelector(".md-content__inner");
    if (content) content.insertBefore(bar, content.firstChild.nextSibling);
    function render() {
      var done = 0;
      boxes.forEach(function (b) { if (b.checked) done++; });
      var pct = Math.round(100 * done / boxes.length);
      bar.querySelector(".label").textContent = "Checkpoint progress on this page: " + done + "/" + boxes.length + " (" + pct + "%)";
      bar.querySelector(".fill").style.width = pct + "%";
    }
    boxes.forEach(function (b, i) {
      b.disabled = false;
      if (saved[i]) b.checked = true;
      b.addEventListener("change", function () {
        saved[i] = b.checked;
        localStorage.setItem(key(), JSON.stringify(saved));
        render();
        if (window.Ninja) {
          var all = true; boxes.forEach(function (x) { if (!x.checked) all = false; });
          Ninja.markCheckpoint(location.pathname, all);
          if (b.checked) { Ninja.touch(); Ninja.save(); }
        }
      });
    });
    render();
  }
  if (typeof document$ !== "undefined") { document$.subscribe(init); } else { document.addEventListener("DOMContentLoaded", init); }
  if (window.mermaid) { try { mermaid.initialize({ startOnLoad: true, theme: "neutral" }); } catch (e) {} }
})();
