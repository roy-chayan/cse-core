/* The visuals of the Users and Permissions lesson: rules that disagree, and the nine letters of Linux. */

/* ---------- rules that disagree ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var RULES = ["Group A · Allow · Read", "Group B · Deny · Write", "User X · Allow · Write"];
  // Each step: [marked rules, done rules, decision, text]
  var ASKS = [
    ["Read চাই", [[[], [], "?", "X পড়তে চান। X-এর জন্য খাটে এমন নিয়ম খোঁজা হবে।"], [[1], [], "?", "আগে deny খোঁজা। একটি আছে, তবে Write-এর জন্য। Read-এ খাটে না।"], [[0], [1], "হ্যাঁ", "এবার allow। Group A-র নিয়মে Read আছে, আর X সেই দলে। পড়তে পারবেন।"]]],
    ["Write চাই", [[[], [], "?", "X লিখতে চান। তাঁর নিজের নামেই তো Allow লেখা!"], [[1], [], "না", "কিন্তু আগে দেখা হয় deny। Group B-র Deny Write, আর X সেই দলেও আছেন।"], [[1], [0, 2], "না", "এখানেই শেষ। নিজের নামের Allow পর্যন্ত আর যাওয়াই হলো না।"]]],
    ["Delete চাই", [[[], [], "?", "X মুছতে চান।"], [[], [0, 1, 2], "?", "Deny নেই, allow-ও নেই। তিনটি নিয়মের কোনোটিই Delete নিয়ে কিছু বলে না।"], [[], [0, 1, 2], "না", "চুপ থাকা মানে “না”। এর নাম implicit deny।"]]],
    ["B থেকে সরালে Write", [[[], [1], "?", "X-কে Group B থেকে সরিয়ে দেওয়া হলো।"], [[2], [1], "হ্যাঁ", "Deny আর তাঁর ওপর খাটে না। নিজের নামের Allow এবার কাজে লাগল।"]]]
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
  var mode = 416, WHO = ["Owner", "Group", "Others"], DOES = ["পড়তে", "লিখতে", "চালাতে"];
  function draw() {
    $("bits3").innerHTML = WHO.map(function (w, g) {
      var n = mode >> (6 - 3 * g) & 7;
      return "<div><h4>" + w + "</h4><p>" + [4, 2, 1].map(function (v, i) { return '<button type="button" aria-pressed="' + !!(n & v) + '" aria-label="' + w + " " + "rwx"[i] + '" data-v="' + (v << (6 - 3 * g)) + '">' + (n & v ? "rwx"[i] : "-") + "</button>"; }).join("") + "</p><b>" + n + "</b></div>";
    }).join("");
    $("mode").textContent = "chmod " + mode.toString(8).padStart(3, "0") + " file";
    $("verdict").textContent = ["Owner", "Group", "বাকিরা"].map(function (w, g) {
      var n = mode >> (6 - 3 * g) & 7, can = [4, 2, 1].map(function (v, i) { return n & v ? DOES[i] : ""; }).filter(Boolean);
      return w + " " + (can.length ? can.join(", ") + " পারবে" : "কিছুই পারবে না");
    }).join("। ") + "।" + (mode & 2 ? " সাবধান, পৃথিবীর যে কেউ লিখতে পারবে!" : "");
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
