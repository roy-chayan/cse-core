/* The visuals of the Logic and Sets lesson: a truth table built column by column, and four works on two sets. */

/* ---------- a truth table, column by column ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function imp(p, q) { return !p || q; }
  // Each claim: the columns after P and Q, how each is found, and what the last one means.
  var CLAIMS = [
    ["(P→Q) → (¬P→¬Q)", [["P→Q", function (p, q) { return imp(p, q); }, "মিথ্যা শুধু দ্বিতীয় সারিতে: P সত্যি, Q মিথ্যা।"], ["¬P→¬Q", function (p, q) { return imp(!p, !q); }, "এটি inverse। মিথ্যা তৃতীয় সারিতে: ¬P সত্যি, ¬Q মিথ্যা।"], ["পুরোটা", function (p, q) { return imp(imp(p, q), imp(!p, !q)); }, "তৃতীয় সারিতে প্রথমটি সত্যি, দ্বিতীয়টি মিথ্যা, তাই F। বাকিগুলো T।"]], "Contingency"],
    ["(P→Q) ↔ (¬Q→¬P)", [["P→Q", function (p, q) { return imp(p, q); }, "আগের মতোই।"], ["¬Q→¬P", function (p, q) { return imp(!q, !p); }, "Contrapositive। এটিও মিথ্যা শুধু দ্বিতীয় সারিতে।"], ["পুরোটা", function (p, q) { return imp(p, q) === imp(!q, !p); }, "দুটি column হুবহু এক, তাই সব সারিতে সত্যি।"]], "Tautology"],
    ["(P∨Q) ∧ (¬P∧¬Q)", [["P∨Q", function (p, q) { return p || q; }, "মিথ্যা শুধু শেষ সারিতে।"], ["¬P∧¬Q", function (p, q) { return !p && !q; }, "সত্যি শুধু শেষ সারিতে, ঠিক উল্টো।"], ["পুরোটা", function (p, q) { return (p || q) && !p && !q; }, "একসঙ্গে দুটি কখনো সত্যি হয় না।"]], "Contradiction"]
  ], ROWS = [[true, true], [true, false], [false, true], [false, false]], at = 0;
  function t(x) { return x ? "T" : "F"; }
  var load = Lesson.stepper(2400, function (n) {
    var c = CLAIMS[at], cols = c[1].slice(0, n);
    $("truths").innerHTML = Lesson.sheet(c[0], ["P", "Q"].concat(c[1].map(function (x) { return x[0]; })), ROWS.map(function (r) {
      return [t(r[0]), t(r[1])].concat(c[1].map(function (x, i) { return i < n ? t(x[1](r[0], r[1])) : "·"; }));
    }), function (r, k) { return k === n + 1 && n ? "now" : ""; });
    $("status").textContent = n ? cols[n - 1][2] : "দুটি কথা, তাই 2² = 4 রকম অবস্থা। এবার এক column করে ভরি।";
    $("opcost").textContent = n === 3 ? c[2] : "?";
  });
  Lesson.tabs("claims", CLAIMS.map(function (c) { return c[0]; }), function (i) { at = i; load([0, 1, 2, 3]); });
})();

/* ---------- four works on two sets ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var PARTS = [["left", [[125, 80, 1], [115, 122, 2], [145, 160, 3]]], ["mid", [[220, 95, 4], [220, 140, 5]]], ["right", [[312, 88, 6], [312, 142, 7]]]];
  var WORKS = [["X ∪ Y", [1, 1, 1], "Union: X বা Y, যেকোনো একটিতে থাকলেই। {1, 2, 3, 4, 5, 6, 7}। SQL-এর OR।"], ["X ∩ Y", [0, 1, 0], "Intersection: দুটিতেই আছে যারা। {4, 5}। SQL-এর AND।"], ["X − Y", [1, 0, 0], "Difference: X-এ আছে, Y-এ নেই। {1, 2, 3}।"], ["Y − X", [0, 0, 1], "উল্টো দিকের difference। {6, 7}। X − Y আর Y − X এক নয়।"], ["X △ Y", [1, 0, 1], "Symmetric difference: ঠিক একটিতে আছে যারা। {1, 2, 3, 6, 7}। XOR-এর মতো।"]];
  Lesson.tabs("works", WORKS.map(function (w) { return w[0]; }), function (i) {
    var on = WORKS[i][1];
    $("venn").innerHTML = '<defs><clipPath id="in-x"><circle cx="165" cy="110" r="95"/></clipPath></defs>' +
      '<circle class="zone' + (on[0] ? " on" : "") + '" cx="165" cy="110" r="95"/><circle class="zone' + (on[2] ? " on" : "") + '" cx="275" cy="110" r="95"/><circle class="zone' + (on[1] ? " on" : "") + '" cx="275" cy="110" r="95" clip-path="url(#in-x)"/>' +
      '<circle class="rim" cx="165" cy="110" r="95"/><circle class="rim" cx="275" cy="110" r="95"/><text class="set" x="50" y="40">X</text><text class="set" x="390" y="40">Y</text>' +
      PARTS.map(function (p, k) { return p[1].map(function (e) { return '<text class="' + (on[k] ? "on" : "") + '" x="' + e[0] + '" y="' + e[1] + '">' + e[2] + "</text>"; }).join(""); }).join("");
    $("verdict").textContent = WORKS[i][2];
  });
})();
