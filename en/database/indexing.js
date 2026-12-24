/* The two visuals of the Index lesson: walking down a B-tree, and an index on two columns. */

/* ---------- walking down the tree ---------- */
(function () {
  // 27 ids, 3 to 81. Every page holds up to three keys. A branch keeps the first key of its second and third child.
  var LEAVES = [], BRANCHES = [], ROOT = [], load;
  for (var i = 0; i < 9; i++) LEAVES.push([9 * i + 3, 9 * i + 6, 9 * i + 9]);
  for (i = 0; i < 3; i++) BRANCHES.push([LEAVES[3 * i + 1][0], LEAVES[3 * i + 2][0]]);
  ROOT = [LEAVES[3][0], LEAVES[6][0]];
  var ASKS = [["id = 42", 42, 42], ["id = 75", 75, 75], ["id = 50", 50, 50], ["id BETWEEN 42 AND 54", 42, 54]];
  var ask = 0;
  function $(id) { return document.getElementById(id); }
  // Which way to go: the number of separators that are not bigger than the wanted key.
  function way(page, key) { return page.filter(function (k) { return k <= key; }).length; }
  function reason(page, key) {
    var w = way(page, key);
    return w === 0 ? key + " is less than " + page[0] + ". The left branch." : w === 1 ? key + " is between " + page[0] + " and " + page[1] + ". The middle branch." : key + " is equal to or more than " + page[1] + ". The right branch.";
  }

  function build() {
    var from = ASKS[ask][1], to = ASKS[ask][2], b = way(ROOT, from), l = 3 * b + way(BRANCHES[b], from);
    var frames = [{ read: 0, branch: -1, leaves: [], text: "Not a single page has been read. We always start from the root." }];
    frames.push({ read: 1, branch: -1, leaves: [], text: "We read the root. " + reason(ROOT, from) });
    frames.push({ read: 2, branch: b, leaves: [], text: reason(BRANCHES[b], from) });
    var hit = LEAVES[l].indexOf(from) >= 0, leaves = [l];
    frames.push({ read: 3, branch: b, leaves: leaves.slice(), text: from === to ? hit ? "In the leaf " + from + " is there, and beside it is written where the row is on the disk." : "In this leaf " + from + " is missing. So it is not in the whole table, and there is nowhere else to look." : "It starts from " + from + ". Now we do not go back up, but to the next leaf." });
    while (from !== to && LEAVES[l][2] < to) {
      leaves.push(++l);
      frames.push({ read: 2 + leaves.length, branch: b, leaves: leaves.slice(), text: "The leaves are in order, and each is tied to the next. When we reach " + to + " we are done." });
    }
    return frames;
  }
  function draw(f) {
    var from = ASKS[ask][1], to = ASKS[ask][2];
    function page(keys, state, found) {
      return '<p class="' + state + '">' + keys.map(function (k) { return "<span" + (found && k >= from && k <= to ? ' class="hit"' : "") + ">" + (state ? k : "··") + "</span>"; }).join("") + "</p>";
    }
    var last = f.leaves[f.leaves.length - 1];
    $("btree").innerHTML =
      "<h4>Root</h4><div>" + page(ROOT, f.read === 1 ? "now" : f.read ? "seen" : "") + "</div>" +
      "<h4>Branches</h4><div>" + BRANCHES.map(function (b, i) { return page(b, i !== f.branch ? "" : f.read === 2 ? "now" : "seen"); }).join("") + "</div>" +
      "<h4>Leaves" + (f.branch < 0 ? "" : ", the three of this branch") + "</h4><div>" + [0, 1, 2].map(function (i) {
        var l = 3 * Math.max(0, f.branch) + i;
        return page(LEAVES[l], f.leaves.indexOf(l) < 0 ? "" : l === last ? "now" : "seen", true);
      }).join("") + "</div>";
    $("status").textContent = f.text;
    $("opcost").textContent = f.read;
  }
  function start() {
    document.querySelectorAll("#asks button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === ask); });
    load(build());
  }
  load = Lesson.stepper(1900, draw);
  $("asks").innerHTML = ASKS.map(function (a, i) { return '<button type="button" data-v="' + i + '">' + a[0] + "</button>"; }).join("");
  $("asks").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { ask = Number(b.dataset.v); start(); }
  });
  start();
})();

/* ---------- an index on two columns ---------- */
(function () {
  var ENTRIES = [["Dhaka", 20, 7], ["Dhaka", 22, 2], ["Dhaka", 25, 9], ["Khulna", 19, 4], ["Khulna", 22, 1], ["Khulna", 24, 8], ["Sylhet", 21, 3], ["Sylhet", 22, 6], ["Sylhet", 30, 5]];
  // read: the entries the database has to look at; match: the ones that belong in the answer
  function dhaka(e) { return e[0] === "Dhaka"; }
  function all() { return true; }
  var ASKS = [
    ["city = 'Dhaka'", dhaka, dhaka, "All the Dhaka entries are side by side, so go straight there and read on."],
    ["city = 'Dhaka' AND age = 22", function (e) { return dhaka(e) && e[1] === 22; }, function (e) { return dhaka(e) && e[1] === 22; }, "Inside Dhaka the ages are sorted too, so you land on exactly the right place."],
    ["city = 'Dhaka' AND age > 21", function (e) { return dhaka(e) && e[1] > 21; }, function (e) { return dhaka(e) && e[1] > 21; }, "The first is fixed, the second is a range. These also lie side by side."],
    ["age = 22", all, function (e) { return e[1] === 22; }, "Age 22 is scattered over three cities. There is no straight way with this index, everything must be looked at."]
  ];
  function $(id) { return document.getElementById(id); }
  $("filters").innerHTML = ASKS.map(function (a, i) { return '<button type="button" data-v="' + i + '">' + a[0].replace(">", "&gt;") + "</button>"; }).join("");
  function draw(i) {
    var a = ASKS[i];
    $("entries").innerHTML = Lesson.sheet("INDEX (city, age)", ["city", "age", "row"], ENTRIES, function (r) { return a[2](ENTRIES[r]) ? "now" : a[1](ENTRIES[r]) ? "seen" : ""; });
    $("verdict").textContent = "Entries read: " + ENTRIES.filter(a[1]).length + ", matched: " + ENTRIES.filter(a[2]).length + ". " + a[3];
    document.querySelectorAll("#filters button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === i); });
  }
  $("filters").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(3);
})();
