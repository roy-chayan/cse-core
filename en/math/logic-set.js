/* The visuals of the Logic and Sets lesson: a truth table built column by column, and four works on two sets. */

/* ---------- a truth table, column by column ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function imp(p, q) { return !p || q; }
  // Each claim: the columns after P and Q, how each is found, and what the last one means.
  var CLAIMS = [
    ["(P→Q) → (¬P→¬Q)", [["P→Q", function (p, q) { return imp(p, q); }, "False only in the second row: P true, Q false."], ["¬P→¬Q", function (p, q) { return imp(!p, !q); }, "This is the inverse. False in the third row: ¬P true, ¬Q false."], ["All of it", function (p, q) { return imp(imp(p, q), imp(!p, !q)); }, "In the third row the first is true and the second false, so F. The rest are T."]], "Contingency"],
    ["(P→Q) ↔ (¬Q→¬P)", [["P→Q", function (p, q) { return imp(p, q); }, "Same as before."], ["¬Q→¬P", function (p, q) { return imp(!q, !p); }, "The contrapositive. It too is false only in the second row."], ["All of it", function (p, q) { return imp(p, q) === imp(!q, !p); }, "The two columns are exactly the same, so it is true in every row."]], "Tautology"],
    ["(P∨Q) ∧ (¬P∧¬Q)", [["P∨Q", function (p, q) { return p || q; }, "False only in the last row."], ["¬P∧¬Q", function (p, q) { return !p && !q; }, "True only in the last row, exactly the opposite."], ["All of it", function (p, q) { return (p || q) && !p && !q; }, "The two are never true together."]], "Contradiction"]
  ], ROWS = [[true, true], [true, false], [false, true], [false, false]], at = 0;
  function t(x) { return x ? "T" : "F"; }
  var load = Lesson.stepper(2400, function (n) {
    var c = CLAIMS[at], cols = c[1].slice(0, n);
    $("truths").innerHTML = Lesson.sheet(c[0], ["P", "Q"].concat(c[1].map(function (x) { return x[0]; })), ROWS.map(function (r) {
      return [t(r[0]), t(r[1])].concat(c[1].map(function (x, i) { return i < n ? t(x[1](r[0], r[1])) : "·"; }));
    }), function (r, k) { return k === n + 1 && n ? "now" : ""; });
    $("status").textContent = n ? cols[n - 1][2] : "Two statements, so 2² = 4 cases. Now we fill one column at a time.";
    $("opcost").textContent = n === 3 ? c[2] : "?";
  });
  Lesson.tabs("claims", CLAIMS.map(function (c) { return c[0]; }), function (i) { at = i; load([0, 1, 2, 3]); });
})();

/* ---------- four works on two sets ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var PARTS = [["left", [[125, 80, 1], [115, 122, 2], [145, 160, 3]]], ["mid", [[220, 95, 4], [220, 140, 5]]], ["right", [[312, 88, 6], [312, 142, 7]]]];
  var WORKS = [["X ∪ Y", [1, 1, 1], "Union: in X or in Y, either one is enough. {1, 2, 3, 4, 5, 6, 7}. The OR of SQL."], ["X ∩ Y", [0, 1, 0], "Intersection: those in both. {4, 5}. The AND of SQL."], ["X − Y", [1, 0, 0], "Difference: in X, not in Y. {1, 2, 3}."], ["Y − X", [0, 0, 1], "The difference the other way round. {6, 7}. X − Y and Y − X are not the same."], ["X △ Y", [1, 0, 1], "Symmetric difference: those in exactly one. {1, 2, 3, 6, 7}. Like XOR."]];
  Lesson.tabs("works", WORKS.map(function (w) { return w[0]; }), function (i) {
    var on = WORKS[i][1];
    $("venn").innerHTML = '<defs><clipPath id="in-x"><circle cx="165" cy="110" r="95"/></clipPath></defs>' +
      '<circle class="zone' + (on[0] ? " on" : "") + '" cx="165" cy="110" r="95"/><circle class="zone' + (on[2] ? " on" : "") + '" cx="275" cy="110" r="95"/><circle class="zone' + (on[1] ? " on" : "") + '" cx="275" cy="110" r="95" clip-path="url(#in-x)"/>' +
      '<circle class="rim" cx="165" cy="110" r="95"/><circle class="rim" cx="275" cy="110" r="95"/><text class="set" x="50" y="40">X</text><text class="set" x="390" y="40">Y</text>' +
      PARTS.map(function (p, k) { return p[1].map(function (e) { return '<text class="' + (on[k] ? "on" : "") + '" x="' + e[0] + '" y="' + e[1] + '">' + e[2] + "</text>"; }).join(""); }).join("");
    $("verdict").textContent = WORKS[i][2];
  });
})();
