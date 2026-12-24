/* The visuals of the Probability lesson: 36 rolls of two dice, and a thousand requests through two servers. */

/* ---------- 36 rolls ---------- */
(function () {
  var SUMS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], bn = Lesson.bn;
  var go = Lesson.tabs("sums", SUMS, function (i) {
    var s = SUMS[i], n = 0, html = "<span></span>";
    for (var c = 1; c < 7; c++) html += "<small>" + c + "</small>";
    for (var a = 1; a < 7; a++) {
      html += "<small>" + a + "</small>";
      for (var b = 1; b < 7; b++) { if (a + b === s) n++; html += '<b class="' + (a + b === s ? "now" : "") + '">' + (a + b) + "</b>"; }
    }
    document.getElementById("dice").innerHTML = html;
    document.getElementById("verdict").textContent = "The sum " + bn(s) + " comes in " + bn(n) + (n === 1 ? " way" : " ways") + ". The probability is " + bn(n) + "/36, about " + bn(Math.round(n / 36 * 100)) + "%.";
  });
  go(5);
})();

/* ---------- a thousand requests ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Each square stands for 4 requests: 150 for X (3 late), 100 for Y (4 late).
  var STEPS = [[0, "–", "1000 requests. Each box is 4 of them."], [1, "60%", "600 went to X, 400 to Y. If you pick one now with closed eyes, the probability of X is 60%."], [2, "60%", "2% of X are late, that is, 12. 4% of Y, that is, 16. The yellow ones are late."], [3, "12/28 ≈ 43%", "The news comes: the request was late. Now the others do not count at all. Only 28 remain, and 12 of them are X’s."]];
  var load = Lesson.stepper(2800, function (f) {
    var n = f[0];
    function group(name, count, late) {
      var s = "";
      for (var i = 0; i < count; i++) s += '<i class="' + (n > 1 && i < late ? "now" : n === 3 ? "off" : "") + '"></i>';
      return "<div><h4>" + (n ? name : " ") + "</h4><p>" + s + "</p></div>";
    }
    $("thousand").innerHTML = group("Server X: " + (n > 1 ? "600 · 12 late" : "600"), 150, 3) + group("Server Y: " + (n > 1 ? "400 · 16 late" : "400"), 100, 4);
    $("status").textContent = f[2];
    $("opcost").textContent = f[1];
  });
  load(STEPS);
})();
