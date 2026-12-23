/* The two visuals of the RAID lesson: disks you can break at each level, and getting a lost disk back with parity. */

/* ---------- breaking disks ---------- */
(function () {
  var SIZE = 2, bn = Lesson.bn;
  // rows: what each disk holds, one row per stripe. A number is a piece of data; P and Q are parity.
  // parity: how many lost disks a row can work out again. usable: how many disks' worth of space is left for data.
  var LEVELS = [
    { name: "RAID 0", rows: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]], parity: 0, usable: 4, about: "শুধু ছড়ানো। কোনো কপি নেই, কোনো parity নেই।" },
    { name: "RAID 1", rows: [[1, 1], [2, 2], [3, 3], [4, 4]], parity: 0, usable: 1, about: "দুটি disk হুবহু এক।" },
    { name: "RAID 5", rows: [[1, 2, 3, "P"], [4, 5, "P", 6], [7, "P", 8, 9], ["P", 10, 11, 12]], parity: 1, usable: 3, about: "প্রতি সারিতে তিনটি data আর একটি parity।" },
    { name: "RAID 6", rows: [[1, 2, "P", "Q"], [3, "P", "Q", 4], ["P", "Q", 5, 6], ["Q", 7, 8, "P"]], parity: 2, usable: 2, about: "প্রতি সারিতে দুটি data আর দুটি আলাদা parity।" },
    { name: "RAID 10", rows: [[1, 1, 2, 2], [3, 3, 4, 4], [5, 5, 6, 6], [7, 7, 8, 8]], parity: 0, usable: 2, about: "Disk 1 আর 2 এক জোড়া, 3 আর 4 আরেক জোড়া।" }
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
    var count = level.rows[0].length, names = broken.map(function (d) { return d + 1; }).join(" আর "), gone = lost(level, broken);
    if (!broken.length) return level.about + " একটি disk নষ্ট করে দেখুন।";
    if (gone.length) return "Data শেষ। " + bn(gone.length) + "টি টুকরো আর ফিরবে না" + (level.parity || !at ? ", আর বড় file-এর টুকরো সব disk-এ থাকে বলে প্রায় সব file-ই নষ্ট।" : ", কারণ সেগুলোর দুটি কপিই গেছে।");
    var next = level.rows[0].map(function (v, d) { return d; }).filter(function (d) { return broken.indexOf(d) < 0 && lost(level, broken.concat(d)).length; });
    return "Disk " + names + " নষ্ট, তবু সব data আছে। " + (level.parity ? "হারানো টুকরোগুলো সারির বাকিদের থেকে হিসাব করে পাওয়া যায়। " : "জোড়ার অন্যটিতে কপি আছে। ") +
      (next.length === count - broken.length ? "কিন্তু আর একটি গেলেই শেষ।" : next.length ? "তবে Disk " + next.map(function (d) { return d + 1; }).join(" বা ") + " গেলে শেষ।" : "আরও একটি গেলেও চলবে।");
  }
  function draw() {
    var level = LEVELS[at], dead = lost(level, broken).length > 0;
    document.querySelectorAll("#ops button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("drives").innerHTML = level.rows[0].map(function (v, d) {
      var gone = broken.indexOf(d) >= 0;
      return '<button type="button" class="' + (gone ? "gone" : "") + '" aria-pressed="' + gone + '" data-d="' + d + '"><small>Disk ' + (d + 1) + "</small>" + level.rows.map(function (row, r) {
        var ok = alive(level, r, d, broken);
        return '<span class="' + (typeof row[d] === "number" ? "" : "parity ") + (!gone ? "" : ok ? "back" : "lost") + '">' + (ok ? row[d] : "✕") + "</span>";
      }).join("") + "<em>" + (gone ? "নষ্ট" : "চলছে") + "</em></button>";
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
      ? "প্রথম কলামে data-র 1 আছে " + Lesson.bn(data[0][0] + data[1][0] + data[2][0]) + "টি, তাই P " + rows[3][0] + "। প্রতি কলামেই এভাবে জোড় করা হয়েছে।"
      : NAMES[gone] + " নেই। প্রথম কলামে " + names.join(", ") + "-তে আছে " + rest.map(function (row) { return row[0]; }).join(", ") + "। 1-এর সংখ্যা জোড় হতে হলে হারানোটি " + rows[gone][0] + "। চারটি কলামেই একই হিসাবে ফিরে এল " + rows[gone].join("") + "।";
  }
  $("gone").innerHTML = ["সব ঠিক"].concat(NAMES.map(function (n) { return n + " নষ্ট"; })).map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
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
