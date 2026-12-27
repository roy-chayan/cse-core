/* The visuals of the Users and Permissions lesson: rules that disagree, and the nine letters of Linux. */

/* ---------- rules that disagree ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var RULES = ["Group A · Allow · Read", "Group B · Deny · Write", "User X · Allow · Write"];
  // Each step: [marked rules, done rules, decision, text]
  var ASKS = [
    ["Wants Read", [[[], [], "?", "X wants to read. The system will look for rules that apply to X."], [[1], [], "?", "First it looks for a deny. There is one, but for Write. It does not apply to Read."], [[0], [1], "Yes", "Now allow. Group A’s rule has Read, and X is in that group. X may read."]]],
    ["Wants Write", [[[], [], "?", "X wants to write. There is even an Allow in X’s own name!"], [[1], [], "No", "But deny is checked first. Group B has Deny Write, and X is in that group too."], [[1], [0, 2], "No", "It ends here. The Allow in X’s own name was never even reached."]]],
    ["Wants Delete", [[[], [], "?", "X wants to delete."], [[], [0, 1, 2], "?", "There is no deny, and no allow either. None of the three rules says anything about Delete."], [[], [0, 1, 2], "No", "Silence means “no”. This is called implicit deny."]]],
    ["Write after leaving B", [[[], [1], "?", "X was removed from Group B."], [[2], [1], "Yes", "The deny no longer applies to X. Now the Allow in X’s own name takes effect."]]]
  ];
  var load = Lesson.stepper(2500, function (f) {
    $("entries").innerHTML = RULES.map(function (r, i) { return '<p class="' + (f[0].indexOf(i) >= 0 ? "now" : f[1].indexOf(i) >= 0 ? "dim" : "") + '">' + r + "</p>"; }).join("");
    $("status").textContent = f[3];
    $("opcost").textContent = f[2];
  });
  Lesson.tabs("asks", ASKS.map(function (a) { return a[0]; }), function (i) { load(ASKS[i][1]); });
})();

/* ---------- the nine letters ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var mode = 416, WHO = ["Owner", "Group", "Others"], DOES = ["read", "write", "run"];
  function draw() {
    $("bits3").innerHTML = WHO.map(function (w, g) {
      var n = mode >> (6 - 3 * g) & 7;
      return "<div><h4>" + w + "</h4><p>" + [4, 2, 1].map(function (v, i) { return '<button type="button" aria-pressed="' + !!(n & v) + '" aria-label="' + w + " " + "rwx"[i] + '" data-v="' + (v << (6 - 3 * g)) + '">' + (n & v ? "rwx"[i] : "-") + "</button>"; }).join("") + "</p><b>" + n + "</b></div>";
    }).join("");
    $("mode").textContent = "chmod " + mode.toString(8).padStart(3, "0") + " file";
    $("verdict").textContent = ["Owner", "Group", "Others"].map(function (w, g) {
      var n = mode >> (6 - 3 * g) & 7, can = [4, 2, 1].map(function (v, i) { return n & v ? DOES[i] : ""; }).filter(Boolean);
      return w + " " + (can.length ? "can " + can.join(", ") : "can do nothing");
    }).join(". ") + "." + (mode & 2 ? " Careful, anyone in the world can write!" : "");
  }
  $("bits3").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var v = b.dataset.v;
    mode ^= +v; draw();
    $("bits3").querySelector('[data-v="' + v + '"]').focus();
  });
  draw();
})();
