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
      return "<p><strong>" + g[0] + "</strong><span>came with it <b>" + a + "</b></span><span>worked out here <b>" + b + "</b></span><em>" + (same ? "Match" : "No match, mistake caught") + "</em></p>";
    }).join("");
    $("verdict").textContent = !flips ? "The message is fine, and all three have checked it and are satisfied. Now flip a bit." : bn(flips) + (flips === 1 ? " bit is" : " bits are") + " damaged. " + (fooled.length ? fooled.join(" and ") + ": fooled, thinking all is well!" : "All three caught it.") + (flips === 1 ? " Now flip another one." : "");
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
    ["All correct", [
      [0, "Data 0", true, "The first packet goes, number 0. The sender now stands and waits."], [1, "ACK 1", true, "I got it, now give me 1. So the ACK says 1."],
      [0, "Data 1", true, "The ACK came, so the next one."], [1, "ACK 0", true, "The number goes back to 0. Two numbers are enough."]]],
    ["Data lost", [
      [0, "Data 0", false, "It was lost midway. The receiver does not even know that something was coming."], [0, "Data 0", true, "Time is up and no ACK came. So the same packet again."],
      [1, "ACK 1", true, "This time it arrived."], [0, "Data 1", true, "Back to normal."]]],
    ["ACK lost", [
      [0, "Data 0", true, "The packet arrived."], [1, "ACK 1", false, "But the words “I got it” were lost."],
      [0, "Data 0", true, "The sender thought the data was lost and sent it again. The receiver saw from the number that it was old, and threw it away."], [1, "ACK 1", true, "It still sends the ACK again, or the other side will not stop."]]]
  ], at = 0;
  var load = Lesson.stepper(2600, function (n) {
    var steps = RUNS[at][1], ties = [["M70 58V366", "dim"], ["M370 58V366", "dim"]], words = [], sent = 0;
    steps.slice(0, n).forEach(function (s, i) {
      var y = 80 + 72 * i, from = s[0] ? 370 : 70, to = s[0] ? 78 : 362, mid = 220, last = i === n - 1;
      if (s[1].indexOf(DATA) === 0) sent++;
      ties.push([s[2] ? "M" + from + " " + y + "L" + to + " " + (y + 40) : "M" + from + " " + y + "L" + (from + to) / 2 + " " + (y + 20), "to" + (last ? " now" : "")]);
      words.push([mid, y + (s[2] ? 4 : -2), s[1] + (s[2] ? "" : "  ✗"), "big"]);
    });
    Lesson.sketch($("ladder"), [[70, 34, 130, 44, "Sender", "seen"], [370, 34, 130, 44, "Receiver", "seen"]], ties, words);
    $("status").textContent = n ? steps[n - 1][3] : "Time runs from top to bottom. Press Play.";
    $("opcost").textContent = Lesson.bn(sent) + (sent === 1 ? " packet" : " packets");
  });
  Lesson.tabs("troubles", RUNS.map(function (r) { return r[0]; }), function (i) { at = i; load([0, 1, 2, 3, 4]); });
})();
