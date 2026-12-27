/* The visuals of the Error Control lesson: three guards over eight bits, and the stop-and-wait ladder. */

/* ---------- three guards over eight bits ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var SENT = [1, 1, 0, 1, 0, 1, 1, 0], got = SENT.slice(), bn = Lesson.bn;
  function parity(b) { return String(b.reduce(function (a, x) { return a ^ x; }, 0)); }
  // Two halves added in 4 bits; the carry comes back round, then every bit is flipped.
  function sum(b) {
    var n = parseInt(b.slice(0, 4).join(""), 2) + parseInt(b.slice(4).join(""), 2);
    if (n > 15) n = n - 16 + 1;
    return (15 - n).toString(2).padStart(4, "0");
  }
  function crc(b) {
    var w = b.concat([0, 0, 0]), g = [1, 0, 1, 1];
    for (var i = 0; i < 8; i++) if (w[i]) g.forEach(function (x, k) { w[i + k] ^= x; });
    return w.slice(8).join("");
  }
  var GUARDS = [["Parity", parity], ["Checksum", sum], ["CRC", crc]];
  function draw() {
    var flips = got.filter(function (b, i) { return b !== SENT[i]; }).length, fooled = [];
    $("bitrow").innerHTML = got.map(function (b, i) { return '<button type="button" class="' + (b !== SENT[i] ? "now" : "") + '" aria-label="bit ' + (i + 1) + ": " + b + '">' + b + "</button>"; }).join("");
    $("guards").innerHTML = GUARDS.map(function (g) {
      var a = g[1](SENT), b = g[1](got), same = a === b;
      if (flips && same) fooled.push(g[0]);
      return "<p><strong>" + g[0] + "</strong><span>সঙ্গে এসেছে <b>" + a + "</b></span><span>নিজে হিসাব করে <b>" + b + "</b></span><em>" + (same ? "মিলেছে" : "মেলেনি, ভুল ধরা পড়ল") + "</em></p>";
    }).join("");
    $("verdict").textContent = !flips ? "বার্তা ঠিক আছে, তিনজনই মিলিয়ে সন্তুষ্ট। এবার একটি bit উল্টান।" : bn(flips) + "টি bit নষ্ট। " + (fooled.length ? fooled.join(" আর ") + " ঠকে গেছে, ভাবছে সব ঠিক!" : "তিনজনই ধরে ফেলেছে।") + (flips === 1 ? " এবার আরেকটি উল্টান।" : "");
  }
  $("bitrow").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var i = [].indexOf.call($("bitrow").children, b);
    got[i] ^= 1; draw(); $("bitrow").children[i].focus();
  });
  draw();
})();

/* ---------- the stop-and-wait ladder ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Each step: [who sends (0 left, 1 right), label, arrives or not, text, is it data?]
  var DATA = "Data ", RUNS = [
    ["সব ঠিক", [
      [0, "Data 0", true, "প্রথম packet গেল, নম্বর 0। পাঠানেওয়ালা এখন দাঁড়িয়ে।"], [1, "ACK 1", true, "পেয়েছি, এবার 1 দাও। তাই ACK-এ লেখা 1।"],
      [0, "Data 1", true, "ACK এল, তাই পরেরটি।"], [1, "ACK 0", true, "নম্বর ঘুরে আবার 0। দুটি নম্বরেই কাজ চলে।"]]],
    ["Data হারাল", [
      [0, "Data 0", false, "মাঝপথে হারিয়ে গেল। প্রাপক জানেই না কিছু আসছিল।"], [0, "Data 0", true, "সময় পেরোল, ACK এল না। তাই একই packet আবার।"],
      [1, "ACK 1", true, "এবার পৌঁছেছে।"], [0, "Data 1", true, "স্বাভাবিক চলা শুরু।"]]],
    ["ACK হারাল", [
      [0, "Data 0", true, "Packet পৌঁছেছে।"], [1, "ACK 1", false, "কিন্তু “পেয়েছি” কথাটিই হারাল।"],
      [0, "Data 0", true, "পাঠানেওয়ালা ভাবল data হারিয়েছে, আবার পাঠাল। প্রাপক নম্বর দেখে বুঝল এটি পুরোনো, ফেলে দিল।"], [1, "ACK 1", true, "তবু ACK আবার দিল, নইলে ওপাশ থামবে না।"]]]
  ], at = 0;
  var load = Lesson.stepper(2600, function (n) {
    var steps = RUNS[at][1], ties = [["M70 58V366", "dim"], ["M370 58V366", "dim"]], words = [], sent = 0;
    steps.slice(0, n).forEach(function (s, i) {
      var y = 80 + 72 * i, from = s[0] ? 370 : 70, to = s[0] ? 78 : 362, mid = 220, last = i === n - 1;
      if (s[1].indexOf(DATA) === 0) sent++;
      ties.push([s[2] ? "M" + from + " " + y + "L" + to + " " + (y + 40) : "M" + from + " " + y + "L" + (from + to) / 2 + " " + (y + 20), "to" + (last ? " now" : "")]);
      words.push([mid, y + (s[2] ? 4 : -2), s[1] + (s[2] ? "" : "  ✗"), "big"]);
    });
    Lesson.sketch($("ladder"), [[70, 34, 130, 44, "পাঠায়", "seen"], [370, 34, 130, 44, "পায়", "seen"]], ties, words);
    $("status").textContent = n ? steps[n - 1][3] : "ওপর থেকে নিচে সময়। চালান।";
    $("opcost").textContent = Lesson.bn(sent) + " packet";
  });
  Lesson.tabs("troubles", RUNS.map(function (r) { return r[0]; }), function (i) { at = i; load([0, 1, 2, 3, 4]); });
})();
