/* The two visuals of the RAID lesson: disks you can break at each level, and getting a lost disk back with parity. */

/* ---------- breaking disks ---------- */
(function () {
  var SIZE = 2, bn = Lesson.bn;
  // rows: what each disk holds, one row per stripe. A number is a piece of data; P and Q are parity.
  // parity: how many lost disks a row can work out again. usable: how many disks' worth of space is left for data.
  var LEVELS = [
    { name: "RAID 0", rows: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]], parity: 0, usable: 4, about: "Only spread out. No copy, no parity." },
    { name: "RAID 1", rows: [[1, 1], [2, 2], [3, 3], [4, 4]], parity: 0, usable: 1, about: "Two disks exactly the same." },
    { name: "RAID 5", rows: [[1, 2, 3, "P"], [4, 5, "P", 6], [7, "P", 8, 9], ["P", 10, 11, 12]], parity: 1, usable: 3, about: "Three data pieces and one parity in each row." },
    { name: "RAID 6", rows: [[1, 2, "P", "Q"], [3, "P", "Q", 4], ["P", "Q", 5, 6], ["Q", 7, 8, "P"]], parity: 2, usable: 2, about: "Two data pieces and two different parities in each row." },
    { name: "RAID 10", rows: [[1, 1, 2, 2], [3, 3, 4, 4], [5, 5, 6, 6], [7, 7, 8, 8]], parity: 0, usable: 2, about: "Disks 1 and 2 are one pair, 3 and 4 are the other." }
  ];
  var at = 2, broken = [];
  function $(id) { return document.getElementById(id); }

  // Can the piece in this row and disk still be read or worked out when these disks are gone?
  function alive(level, r, d, gone) {
    var row = level.rows[r];
    if (gone.indexOf(d) < 0) return true;
    if (level.parity) return gone.length <= level.parity;
    return row.some(function (v, i) { return v === row[d] && gone.indexOf(i) < 0; });
  }
  function lost(level, gone) {
    var list = [];
    level.rows.forEach(function (row, r) { row.forEach(function (v, d) { if (!alive(level, r, d, gone) && typeof v === "number" && list.indexOf(v) < 0) list.push(v); }); });
    return list;
  }
  function message(level) {
    var count = level.rows[0].length, names = broken.map(function (d) { return d + 1; }).join(" and "), gone = lost(level, broken);
    if (!broken.length) return level.about + " Break a disk and see.";
    if (gone.length) return "The data is gone. Pieces that will not come back: " + bn(gone.length) + "" + (level.parity || !at ? ". And since a big file has pieces on every disk, almost every file is damaged." : ", because both of their copies are gone.");
    var next = level.rows[0].map(function (v, d) { return d; }).filter(function (d) { return broken.indexOf(d) < 0 && lost(level, broken.concat(d)).length; });
    return "Disk " + names + " dead, yet all the data is there. " + (level.parity ? "The lost pieces can be calculated from the others in the row. " : "The other one of the pair has a copy. ") +
      (next.length === count - broken.length ? "But one more and it is over." : next.length ? "But if Disk " + next.map(function (d) { return d + 1; }).join(" or ") + " goes too, it is over." : "One more can go as well.");
  }
  function draw() {
    var level = LEVELS[at], dead = lost(level, broken).length > 0;
    document.querySelectorAll("#ops button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("drives").innerHTML = level.rows[0].map(function (v, d) {
      var gone = broken.indexOf(d) >= 0;
      return '<button type="button" class="' + (gone ? "gone" : "") + '" aria-pressed="' + gone + '" data-d="' + d + '"><small>Disk ' + (d + 1) + "</small>" + level.rows.map(function (row, r) {
        var ok = alive(level, r, d, broken);
        return '<span class="' + (typeof row[d] === "number" ? "" : "parity ") + (!gone ? "" : ok ? "back" : "lost") + '">' + (ok ? row[d] : "✕") + "</span>";
      }).join("") + "<em>" + (gone ? "Dead" : "Running") + "</em></button>";
    }).join("");
    $("status").textContent = message(level);
    $("opcost").textContent = dead ? "0 TB" : level.usable * SIZE + " / " + level.rows[0].length * SIZE + " TB";
  }
  $("ops").innerHTML = LEVELS.map(function (l) { return '<button type="button">' + l.name.replace("RAID ", '<span class="wide-only">RAID </span>') + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); broken = []; draw(); }
  });
  $("drives").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var d = Number(b.dataset.d), i = broken.indexOf(d);
    if (i < 0) broken.push(d); else broken.splice(i, 1);
    broken.sort();
    draw();
    $("drives").children[d].focus({ preventScroll: true });
  });
  $("reset").addEventListener("click", function () { broken = []; draw(); });
  draw();
})();

/* ---------- parity ---------- */
(function () {
  var data = [[1, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 0]], NAMES = ["Disk 1", "Disk 2", "Disk 3", "P"], gone = -1;
  function $(id) { return document.getElementById(id); }
  function parity() { return data[0].map(function (b, k) { return b ^ data[1][k] ^ data[2][k]; }); }
  function draw() {
    var rows = data.concat([parity()]);
    document.querySelectorAll("#gone button").forEach(function (b, i) { b.setAttribute("aria-pressed", i - 1 === gone); });
    $("bits").innerHTML = rows.map(function (row, r) {
      return '<div class="' + (r === gone ? "gone" : r === 3 ? "parity" : "") + '"><span>' + NAMES[r] + "</span>" + row.map(function (b, k) {
        return '<button type="button" data-r="' + r + '" data-k="' + k + '"' + (r === 3 || gone >= 0 ? " disabled" : "") + ' aria-label="' + NAMES[r] + ", bit " + (k + 1) + '">' + b + "</button>";
      }).join("") + "</div>";
    }).join("");
    var rest = rows.filter(function (row, r) { return r !== gone; }), names = NAMES.filter(function (n, r) { return r !== gone; });
    $("verdict").textContent = gone < 0
      ? "In the first column, the number of 1s in the data is " + Lesson.bn(data[0][0] + data[1][0] + data[2][0]) + ", so P is " + rows[3][0] + ". Every column is made even in the same way."
      : NAMES[gone] + " is missing. In the first column, " + names.join(", ") + " have " + rest.map(function (row) { return row[0]; }).join(", ") + ". For the number of 1s to be even, the lost one must be " + rows[gone][0] + ". The same calculation in all four columns brings back " + rows[gone].join("") + ".";
  }
  $("gone").innerHTML = ["All correct"].concat(NAMES.map(function (n) { return n + " dead"; })).map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
  $("gone").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { gone = [].indexOf.call($("gone").children, b) - 1; draw(); }
  });
  $("bits").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || b.disabled) return;
    var r = Number(b.dataset.r), k = Number(b.dataset.k);
    data[r][k] ^= 1;
    draw();
    $("bits").children[r].children[k + 1].focus({ preventScroll: true });
  });
  draw();
})();
