/* The two visuals of the File System lesson: sharing out the blocks of a disk, and following a path. */

/* ---------- a disk of 24 blocks ---------- */
(function () {
  var COUNT = 24;
  var FILES = [{ name: "photo.jpg", mark: "P", size: 4 }, { name: "notes.txt", mark: "N", size: 2 }, { name: "song.mp3", mark: "S", size: 3 }, { name: "game.zip", mark: "G", size: 5 }];
  var data, used, places, chosen;   // places[f] is the list of blocks of file f, or null when there is no such file
  function $(id) { return document.getElementById(id); }
  $("files").innerHTML = FILES.map(function (f, i) {
    return '<div data-f="' + i + '"><button type="button" class="file" data-do="look">' + f.name + '</button><p></p><button type="button" data-do="grow"></button><button type="button" data-do="drop">মুছুন</button></div>';
  }).join("");
  function firstFree() { return used.indexOf(false); }
  function room() { return used.filter(function (u) { return !u; }).length; }
  function pieces(list) {
    return list.filter(function (b, k) { return k === 0 || b !== list[k - 1] + 1; }).length;
  }
  function put(f, block) {
    places[f].push(block);
    used[block] = true;
    data[block] = FILES[f].mark + places[f].length;
  }
  function draw(text) {
    var html = "";
    for (var b = 0; b < COUNT; b++) {
      var cls = used[b] ? (chosen !== null && places[chosen] && places[chosen].indexOf(b) >= 0 ? "now" : "") : data[b] ? "ghost" : "empty";
      html += "<span><small>" + b + '</small><b class="' + cls + '">' + data[b] + "</b></span>";
    }
    $("disk").innerHTML = html;
    [].forEach.call($("files").children, function (row, f) {
      var here = places[f], buttons = row.querySelectorAll("button");
      buttons[0].disabled = !here;
      buttons[0].setAttribute("aria-pressed", !!here && f === chosen);
      row.querySelector("p").textContent = here ? here.join(" ") : "নেই";
      buttons[1].textContent = here ? "+1 block" : "তৈরি করুন";
      buttons[2].disabled = !here;
    });
    $("status").textContent = text;
    $("opcost").textContent = room();
  }
  function spread(f) {
    var n = pieces(places[f]);
    return n === 1 ? "সব পাশাপাশি।" : n + " জায়গায় ছড়িয়ে আছে।";
  }
  function grow(f) {
    var file = FILES[f], here = places[f];
    if (!here) {
      if (room() < file.size) return draw(file.name + "-এর লাগবে " + file.size + "টি block, খালি আছে " + room() + "টি। আগে কিছু মুছুন।");
      places[f] = [];
      for (var k = 0; k < file.size; k++) put(f, firstFree());
      chosen = f;
      return draw(file.name + " তৈরি হলো, " + file.size + "টি block নিয়ে। " + spread(f));
    }
    if (!room()) return draw("Disk ভরে গেছে, একটি block-ও খালি নেই।");
    var beside = here[here.length - 1] + 1, near = beside < COUNT && !used[beside];
    var block = near ? beside : firstFree();
    put(f, block);
    chosen = f;
    draw(near ? "পাশের block " + block + " খালি ছিল, " + file.name + " সেটিই নিল।"
      : (beside < COUNT ? "পাশের block " + beside + " অন্যের" : "Disk-এর শেষ মাথা") + ", তাই " + file.name + " নিল block " + block + "। এখন " + spread(f));
  }
  function drop(f) {
    var gone = places[f];
    gone.forEach(function (b) { used[b] = false; });
    places[f] = null;
    if (chosen === f) chosen = null;
    draw(FILES[f].name + " মোছা হলো, মানে block " + gone.join(", ") + " এখন খালি। কিন্তু ভেতরের data এখনো আছে!");
  }
  function look(f) {
    chosen = f;
    draw(FILES[f].name + " আছে block " + places[f].join(", ") + "-এ। " + spread(f));
  }
  function reset() {
    data = []; used = []; places = [null, null, null, null]; chosen = null;
    for (var b = 0; b < COUNT; b++) { data.push(""); used.push(false); }
    [0, 1, 2].forEach(function (f) {
      places[f] = [];
      for (var k = 0; k < FILES[f].size; k++) put(f, firstFree());
    });
    draw("তিনটি file আছে। notes.txt বড় করে দেখুন।");
  }
  $("files").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || b.disabled) return;
    var f = Number(b.parentNode.dataset.f);
    ({ look: look, grow: grow, drop: drop })[b.dataset.do](f);
  });
  $("reset").addEventListener("click", reset);
  reset();
})();

/* ---------- following a path ---------- */
(function () {
  var ROOT = 2;
  var INODES = {
    2: { blocks: [40], names: [["bin", 3], ["home", 5], ["tmp", 4]] },
    5: { blocks: [41], names: [["karim", 9], ["rina", 8]] },
    8: { blocks: [42], names: [["gaan", 14], ["notes.txt", 12]] },
    9: { blocks: [43], names: [["khata.txt", 12]] },
    12: { blocks: [57, 63], size: "5,000 byte", links: 2, text: "আজ paging পড়লাম…" }
  };
  var PATHS = [["home", "rina", "notes.txt"], ["home", "karim", "khata.txt"], ["home", "rina", "boi.txt"]];
  var pick = 0, at, inode, reads, over;
  function $(id) { return document.getElementById(id); }
  function line(a, b, cls) { return '<p class="' + (cls || "") + '"><span>' + a + "</span><b>" + b + "</b></p>"; }
  function show() {
    var node = INODES[inode], want = PATHS[pick][at], next = null, text;
    reads += 1 + node.blocks.length;
    var card = line("ধরন", node.names ? "directory" : "file") + (node.size ? line("মাপ", node.size) + line("কয়টি নাম", node.links) : "") + line("block", node.blocks.join(", "));
    var inside = !node.names ? "<p>" + node.text + "</p>" : node.names.map(function (n) {
      if (n[0] === want) next = n[1];
      return '<p class="' + (n[0] === want ? "now" : "") + '">' + n[0] + "<b>" + n[1] + "</b></p>";
    }).join("");
    $("level").innerHTML = "<div><h4>Inode " + inode + "</h4>" + card + "</div><div><h4>Block " + node.blocks.join(", ") + "-এর ভেতরে</h4>" + inside + "</div>";
    if (!node.names) { over = true; text = "পৌঁছে গেছি! এটি একটি file, data আছে block " + node.blocks.join(" আর ") + "-এ।"; }
    else if (next === null) { over = true; text = "“" + want + "” নামে এখানে কিছু লেখা নেই। Python-এ এটিই FileNotFoundError।"; }
    else { text = "“" + want + "” খুঁজছি। পেয়েছি, তার inode " + next + "।"; }
    $("route").innerHTML = ["/"].concat(PATHS[pick]).map(function (part, k) {
      return (k > 1 ? "/" : "") + '<span class="' + (k === at + 1 || (k === at && !node.names) ? "now" : k <= at ? "past" : "") + '">' + part + "</span>";
    }).join("");
    $("reads").textContent = reads;
    $("verdict").textContent = text;
    $("walk").disabled = over;
    document.querySelectorAll("#paths button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === pick); });
    inode = next;
  }
  function start() { at = 0; inode = ROOT; reads = 0; over = false; show(); }
  $("walk").addEventListener("click", function () { if (!over) { at++; show(); } });
  $("again").addEventListener("click", start);
  $("paths").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { pick = Number(b.dataset.v); start(); }
  });
  start();
})();
