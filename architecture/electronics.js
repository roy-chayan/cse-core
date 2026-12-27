/* The visuals of the Diode and DAC lesson: the wall inside a diode, and stairs of voltage. */

/* ---------- the wall inside a diode ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Each step: battery voltage, half the width of the wall, current, text
  var SIDES = [
    ["Forward bias", [[0, 34, "0", "Battery নেই। মাঝের দেয়াল electron-দের আটকে রেখেছে।"], [0.3, 24, "≈ 0", "P-তে +। Electron-দের পেছন থেকে ঠেলা, দেয়াল সরু হচ্ছে।"], [0.6, 12, "সামান্য", "আর একটু।"], [0.7, 3, "চলছে", "0.7 V-এ দেয়াল প্রায় মিলিয়ে গেল। Current বইতে শুরু করল।"], [0.8, 0, "অনেক", "এর পরে voltage একটু বাড়লেই current লাফিয়ে বাড়ে। তাই সঙ্গে resistor লাগে।"]]],
    ["Reverse bias", [[0, 34, "0", "আবার battery ছাড়া শুরু।"], [-2, 50, "≈ 0", "এবার P-তে −। Electron-রা + এর টানে জোড়া থেকে দূরে সরে গেল।"], [-5, 70, "≈ 0", "Voltage বাড়ল, দেয়াল আরও চওড়া। Current প্রায় শূন্যই।"], [-60, 104, "হঠাৎ প্রবল", "সীমা ছাড়ালে junction ভেঙে পড়ে, নাম breakdown। সাধারণ diode নষ্ট হয়। Zener diode এখানেই চলার জন্য বানানো।"]]]
  ], at = 0;
  function draw(f) {
    var v = f[0], half = f[1], flows = /চলছে|অনেক|প্রবল/.test(f[2]), dots = "";
    for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) {
      var x = 26 + c * 36, y = 32 + r * 32;
      dots += '<circle class="hole' + (x > 230 - half ? " gone" : "") + '" cx="' + x + '" cy="' + y + '" r="8"/><circle class="electron' + (460 - x < 230 + half ? " gone" : "") + '" cx="' + (460 - x) + '" cy="' + y + '" r="8"/>';
    }
    $("junction").innerHTML = '<rect class="p" x="1" y="10" width="229" height="130"/><rect class="n" x="230" y="10" width="229" height="130"/>' + (half ? '<rect class="wall-zone" x="' + (230 - half) + '" y="10" width="' + 2 * half + '" height="130"/>' : "") + dots +
      '<path class="lead-wire' + (flows ? " now" : "") + '" d="M60 140V186H170M290 186H400V140"/><text x="60" y="130" class="kind">P</text><text x="400" y="130" class="kind">N</text>' +
      '<text x="230" y="192">' + (v ? (v > 0 ? "+ " : "− ") + Math.abs(v) + " V" + (v > 0 ? " −" : " +") : "0 V") + "</text>";
    $("status").textContent = f[3];
    $("opcost").textContent = f[2];
  }
  var load = Lesson.stepper(2300, draw);
  Lesson.tabs("bias", SIDES.map(function (s) { return s[0]; }), function (i) { at = i; load(SIDES[i][1]); });
})();

/* ---------- stairs of voltage ---------- */
Lesson.tabs("widths", ["2 bit", "3 bit", "4 bit", "8 bit"], function (i) {
  var bits = [2, 3, 4, 8][i], steps = Math.pow(2, bits) - 1, curve = "", stairs = "", N = 120, last = null, bn = Lesson.bn;
  for (var k = 0; k <= N; k++) {
    var x = 20 + 600 * k / N, v = 0.5 + 0.45 * Math.sin(k / N * 4 * Math.PI), q = Math.round(v * steps) / steps, y = function (u) { return (200 - 180 * u).toFixed(1); };
    curve += (k ? "L" : "M") + x + " " + y(v);
    if (q !== last) stairs += (k ? "H" + x + "V" : "M" + x + " ") + y(q);
    last = q;
  }
  document.getElementById("stairs").innerHTML = '<path class="true" d="' + curve + '"/><path class="made" d="' + stairs + 'H620"/>';
  document.getElementById("verdict").textContent = bn(bits) + " bit-এ মান " + bn(steps + 1) + " রকম। 3.3 V-এর DAC হলে এক ধাপ " + (3300 / steps).toFixed(1) + " mV। " + ["সিঁড়ি, ঢেউ চেনাই দায়।", "এখনও সিঁড়ি।", "চেনা যাচ্ছে।", "চোখে আর তফাত ধরা পড়ে না।"][i];
});
