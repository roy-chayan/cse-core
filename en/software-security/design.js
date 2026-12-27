/* The two visuals of the Software Design lesson: how far one change travels, and two ways to split the same code. */

/* ---------- one change, how many places ---------- */
(function () {
  var PARTS = [["order", "Order"], ["screen", "Screen"], ["price", "Price"], ["database", "Database"], ["payment", "Payment"], ["sms", "SMS"]];
  // [a, b] means a uses b, so a change in b may break a
  var DESIGNS = [
    { name: "Tangled", uses: [["screen", "order"], ["screen", "price"], ["order", "price"], ["order", "database"], ["order", "payment"], ["order", "sms"], ["price", "database"], ["payment", "order"], ["payment", "sms"], ["sms", "order"]] },
    { name: "Tidy", uses: [["screen", "order"], ["price", "order"], ["database", "order"], ["payment", "order"], ["sms", "order"]] }
  ];
  var at = 0, changed = "database";
  function $(id) { return document.getElementById(id); }
  function hit(uses, from) {
    var seen = [from];
    for (var i = 0; i < seen.length; i++) uses.forEach(function (u) { if (u[1] === seen[i] && seen.indexOf(u[0]) < 0) seen.push(u[0]); });
    return seen.slice(1);
  }
  function place(id) {
    var i = PARTS.findIndex(function (p) { return p[0] === id; }), turn = (i - 1) * 2 * Math.PI / 5 - Math.PI / 2;
    return i ? [170 + 118 * Math.cos(turn), 158 + 126 * Math.sin(turn)] : [170, 158];
  }
  function draw() {
    var uses = DESIGNS[at].uses, broken = hit(uses, changed), html = '<defs><marker id="use" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0l8 4-8 4z"/></marker></defs>';
    uses.forEach(function (u) {
      var a = place(u[0]), b = place(u[1]), dx = b[0] - a[0], dy = b[1] - a[1], two = uses.some(function (v) { return v[0] === u[1] && v[1] === u[0]; }), d = Math.hypot(dx, dy), side = two ? 7 : 0;
      function edge(p, s) { var t = Math.min(44 / Math.abs(dx || 1e-9), 23 / Math.abs(dy || 1e-9)); return [p[0] + s * dx * t - dy / d * side, p[1] + s * dy * t + dx / d * side]; }
      var from = edge(a, 1), to = edge(b, -1), live = broken.indexOf(u[0]) >= 0 && (u[1] === changed || broken.indexOf(u[1]) >= 0);
      html += '<path class="use' + (live ? " live" : "") + '" marker-end="url(#use)" d="M' + from.map(Math.round).join(" ") + "L" + to.map(Math.round).join(" ") + '"/>';
    });
    PARTS.forEach(function (p) {
      var c = place(p[0]);
      html += '<g class="part ' + (p[0] === changed ? "now" : broken.indexOf(p[0]) >= 0 ? "hit" : "") + '" data-part="' + p[0] + '" role="button" tabindex="0" aria-label="' + p[1] + ': change it"><rect x="' + (c[0] - 42) + '" y="' + (c[1] - 21) + '" width="84" height="42" rx="8"/><text x="' + c[0] + '" y="' + (c[1] + 6) + '">' + p[1] + "</text></g>";
    });
    $("web").innerHTML = html;
    var name = PARTS.find(function (p) { return p[0] === changed; })[1];
    $("status").textContent = !broken.length ? name + " changed, and nobody else had to be touched." :
      at ? "Order is in the middle of everyone, so changing it means checking everyone. That is why the thing that changes least is put in the middle." :
      name + " changed. Whoever uses it directly, and whoever uses them, must all be checked again.";
    $("opcost").textContent = broken.length;
    document.querySelectorAll("#ops button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === at); });
  }
  function pick(e) {
    var g = e.target.closest("[data-part]");
    if (!g || e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    changed = g.dataset.part;
    draw();
    $("web").querySelector('[data-part="' + changed + '"]').focus({ preventScroll: true });
  }
  $("web").addEventListener("click", pick);
  $("web").addEventListener("keydown", pick);
  $("ops").innerHTML = DESIGNS.map(function (d, i) { return '<button type="button" data-op="' + i + '">' + d.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); draw(); }
  });
  draw();
})();

/* ---------- two ways to split the same code ---------- */
(function () {
  var KINDS = ["Cash", "Card", "Mobile"], JOBS = ["Charge", "Receipt", "Limit"];
  var SPLITS = ["Split by job (function)", "Split by kind (class)"], NEEDS = ["New kind: instalment", "New job: refund"];
  var split = 0, need = 0;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var kinds = need ? KINDS : KINDS.concat("Instalment"), jobs = need ? JOBS.concat("Refund") : JOBS, files = split ? kinds : jobs;
    var fresh = need === (split ? 1 : 0) ? "" : files[files.length - 1], opened = 0;
    $("files").innerHTML = files.map(function (f) {
      var added = 0, body = (split ? jobs : kinds).map(function (x) {
        var isNew = split ? x === "Refund" || f === "Instalment" : x === "Instalment" || f === "Refund";
        if (isNew) added++;
        return '<li class="' + (isNew ? "now" : "") + '">' + (split ? x : "if " + x.toLowerCase()) + "</li>";
      }).join("");
      if (f !== fresh && added) opened++;
      return '<div class="' + (f === fresh ? "fresh" : "") + '"><h4>' + (split ? "class " : "def ") + f + "</h4><ul>" + body + "</ul></div>";
    }).join("");
    $("verdict").innerHTML = "Times an old " + (split ? "class" : "function") + " was opened: <b>" + opened + "</b>. " +
      (opened ? "What if you forget one? That is where the bug is." : "Only one new piece was added, and nothing old was touched.");
    [["splits", split], ["needs", need]].forEach(function (g) {
      document.querySelectorAll("#" + g[0] + " button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === g[1]); });
    });
  }
  function buttons(id, list, pick) {
    $(id).innerHTML = list.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + x + "</button>"; }).join("");
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { pick(Number(b.dataset.i)); draw(); }
    });
  }
  buttons("splits", SPLITS, function (i) { split = i; });
  buttons("needs", NEEDS, function (i) { need = i; });
  draw();
})();
