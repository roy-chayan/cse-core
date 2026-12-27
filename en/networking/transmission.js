/* The visuals of the Transmission lesson: bits in one wave, the Shannon limit, three senders on one wire, and guard bands. */

/* ---------- bits in one wave ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var BITS = "101100011101", bn = Lesson.bn;
  Lesson.tabs("levels", ["2", "4", "16"], function (i) {
    var size = [1, 2, 4][i], top = Math.pow(2, size) - 1, count = 12 / size, w = 600 / count, x = 20, d = "", text = "";
    for (var k = 0; k < count; k++) {
      var part = BITS.substr(k * size, size), y = 150 - 105 * parseInt(part, 2) / top;
      d += (k ? "V" : "M" + x + " ") + y + "H" + (x + w);
      text += '<path class="cut" d="M' + x + ' 30V160"/><text x="' + (x + w / 2) + '" y="188">' + part + "</text>";
      x += w;
    }
    $("wave").innerHTML = text + '<path class="cut" d="M620 30V160"/><path class="line" d="' + d + '"/>';
    $("verdict").textContent = "Levels: " + bn(top + 1) + ", bits in one wave: " + bn(size) + ". The 12 bits needed " + bn(count) + " waves. " + ["Bit rate and baud are equal.", "Twice the bits at the same baud.", "Four times the bits at the same baud. But the levels are very close to each other, and a little noise makes a mistake."][i];
  });
})();

/* ---------- the Shannon limit ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function draw() {
    var b = +$("band").value * 1000, db = +$("snr").value, snr = db === 12 ? 3162 : Math.pow(2, db) - 1, bn = Lesson.bn;
    $("limit-text").textContent = "Bandwidth " + bn(b) + " Hz, S/N = " + bn(snr) + ". The most per second is " + bn(Math.round(b * Math.log2(1 + snr))) + " bits." + (snr === 0 ? " Without a signal nothing gets through." : "");
  }
  ["band", "snr"].forEach(function (n) { $(n).addEventListener("input", draw); });
  draw();
})();

/* ---------- three senders on one wire ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // What each sender has to say in each round; "-" is silence.
  var SAY = ["AAAA", "B--B", "CCCC"], at = 0, load;
  var WAYS = [
    ["FDM and WDM", ["f1", "f2", "f3"], SAY, "Time below, frequency at the side", ["Three different frequencies. All three speak at once.", "B is silent, and its frequency lies empty.", "B is still silent.", "B is back. Nobody had to wait. In WDM, light of three colours takes the place of f1, f2 and f3."]],
    ["Synchronous TDM", [""], ["ABCA-CA-CABC"], "Only one wire, time to the side", ["Three slots in each round: A, B, C. The order is fixed.", "B is silent, yet its slot was kept. It went empty.", "Empty again. But nobody has to write whose slot it is.", "B’s words are exactly in its own slot."]],
    ["Statistical TDM", [""], ["ABCACACABC"], "Only one wire, time to the side", ["Whoever has something to say gets the slot. Each slot carries a name too.", "B is silent, so after A and C it goes straight to the next round.", "Not one slot went empty.", "The same words are done in 10 slots, not 12."]]
  ];
  load = Lesson.stepper(2200, function (round) {
    var w = WAYS[at], wide = w[2][0].length, shown = at === 0 ? round : at === 1 ? round * 3 : [0, 3, 5, 7, 10][round], blank = 0;
    $("airtime").innerHTML = w[1].map(function (name, r) {
      return '<p style="--n:' + wide + '"><small>' + name + "</small>" + w[2][r].split("").map(function (c, i) {
        var on = i < shown;
        if (on && c === "-") blank++;
        return '<b class="' + (!on ? "off" : c === "-" ? "blank" : "from" + c) + '">' + (on && c !== "-" ? c : "") + "</b>";
      }).join("") + "</p>";
    }).join("");
    $("axis").textContent = w[3];
    $("status").textContent = round ? w[4][round - 1] : "Press Play. In each step everyone gets one chance.";
    $("opcost").textContent = Lesson.bn(blank) + (blank === 1 ? " slot" : " slots");
  });
  Lesson.tabs("shares", WAYS.map(function (w) { return w[0]; }), function (i) { at = i; load([0, 1, 2, 3, 4]); });
})();

/* ---------- guard bands ---------- */
(function () {
  var CHANNEL = 200, GUARD = 20;
  Lesson.tabs("channels", [2, 3, 4, 5], function (i) {
    var n = i + 2, total = n * CHANNEL + (n - 1) * GUARD, bar = "";
    function box(name, from, size, kind) { return '<span class="' + kind + '" style="left:' + from / total * 100 + "%;width:" + size / total * 100 + '%">' + name + "</span>"; }
    for (var k = 0; k < n; k++) {
      bar += box(k + 1, k * (CHANNEL + GUARD), CHANNEL, "");
      if (k) bar += box("", k * (CHANNEL + GUARD) - GUARD, GUARD, "hole");
    }
    document.getElementById("street").innerHTML = bar;
    document.getElementById("far").textContent = total + " kHz";
    document.getElementById("width").textContent = n + " channels: " + n + " × 200 = " + n * CHANNEL + ". Between them " + (n - 1) + (n === 2 ? " gap: " : " gaps: ") + (n - 1) + " × 20 = " + (n - 1) * GUARD + ". Together " + total + " kHz.";
  });
})();
