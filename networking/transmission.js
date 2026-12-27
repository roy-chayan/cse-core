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
    $("verdict").textContent = "ধাপ " + bn(top + 1) + "টি, তাই এক ঢেউয়ে " + bn(size) + " bit। ১২টি bit গেল " + bn(count) + "টি ঢেউয়ে। " + ["Bit rate আর baud সমান।", "একই baud-এ দ্বিগুণ bit।", "একই baud-এ চার গুণ bit। তবে পাশাপাশি দুই ধাপের তফাত খুব কম, একটু গোলমালেই ভুল।"][i];
  });
})();

/* ---------- the Shannon limit ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function draw() {
    var b = +$("band").value * 1000, db = +$("snr").value, snr = db === 12 ? 3162 : Math.pow(2, db) - 1, bn = Lesson.bn;
    $("limit-text").textContent = "Bandwidth " + bn(b) + " Hz, S/N = " + bn(snr) + "। সেকেন্ডে সবচেয়ে বেশি " + bn(Math.round(b * Math.log2(1 + snr))) + " bit।" + (snr === 0 ? " Signal না থাকলে কিছুই যায় না।" : "");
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
    ["FDM ও WDM", ["f1", "f2", "f3"], SAY, "নিচে সময়, পাশে frequency", ["তিনটি আলাদা frequency। তিনজনই একসঙ্গে বলছে।", "B চুপ, তার frequency-টি ফাঁকা পড়ে আছে।", "B এখনও চুপ।", "B ফিরল। কাউকে অপেক্ষা করতে হয়নি। WDM-এ f1, f2, f3-এর জায়গায় তিন রঙের আলো।"]],
    ["Synchronous TDM", ["তার"], ["ABCA-CA-CABC"], "একটিই তার, পাশে সময়", ["প্রতি চক্রে তিনটি slot: A, B, C। ক্রম বাঁধা।", "B চুপ, তবু তার slot রাখা হলো। ফাঁকা গেল।", "আবারও ফাঁকা। তবে কোন slot কার, লিখতে হয় না।", "B-র কথা ঠিক নিজের slot-এ।"]],
    ["Statistical TDM", ["তার"], ["ABCACACABC"], "একটিই তার, পাশে সময়", ["যার কথা আছে, সে-ই slot পায়। প্রতি slot-এ নামও লেখা থাকে।", "B চুপ, তাই A আর C-র পরে সোজা পরের চক্র।", "একটিও slot ফাঁকা গেল না।", "একই কথা ১২টির জায়গায় ১০টি slot-এ শেষ।"]]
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
    $("status").textContent = round ? w[4][round - 1] : "চালান। প্রতি ধাপে সবার একবার করে সুযোগ।";
    $("opcost").textContent = Lesson.bn(blank) + "টি";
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
    document.getElementById("width").textContent = n + "টি channel: " + n + " × 200 = " + n * CHANNEL + "। মাঝে ফাঁক " + (n - 1) + "টি: " + (n - 1) + " × 20 = " + (n - 1) * GUARD + "। মোট " + total + " kHz।";
  });
})();
