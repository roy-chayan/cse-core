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
    document.getElementById("verdict").textContent = "যোগফল " + bn(s) + " হয় " + bn(n) + " ভাবে। সম্ভাবনা " + bn(n) + "/৩৬, প্রায় " + bn(Math.round(n / 36 * 100)) + "%।";
  });
  go(5);
})();

/* ---------- a thousand requests ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Each square stands for 4 requests: 150 for X (3 late), 100 for Y (4 late).
  var STEPS = [[0, "–", "১০০০টি request। প্রতিটি ঘর ৪টি।"], [1, "60%", "৬০০টি গেল X-এ, ৪০০টি Y-এ। এখন চোখ বুজে একটি তুললে X হওয়ার সম্ভাবনা 60%।"], [2, "60%", "X-এর ২% দেরি, মানে ১২টি। Y-এর ৪%, মানে ১৬টি। হলুদগুলো দেরি করা।"], [3, "12/28 ≈ 43%", "খবর এল, request-টি দেরি করেছে। তাহলে বাকিরা আর হিসাবেই নেই। আছে শুধু ২৮টি, তার ১২টি X-এর।"]];
  var load = Lesson.stepper(2800, function (f) {
    var n = f[0];
    function group(name, count, late) {
      var s = "";
      for (var i = 0; i < count; i++) s += '<i class="' + (n > 1 && i < late ? "now" : n === 3 ? "off" : "") + '"></i>';
      return "<div><h4>" + (n ? name : " ") + "</h4><p>" + s + "</p></div>";
    }
    $("thousand").innerHTML = group("Server X: " + (n > 1 ? "600 · দেরি 12" : "600"), 150, 3) + group("Server Y: " + (n > 1 ? "400 · দেরি 16" : "400"), 100, 4);
    $("status").textContent = f[2];
    $("opcost").textContent = f[1];
  });
  load(STEPS);
})();
