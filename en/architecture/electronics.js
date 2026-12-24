/* The visuals of the Diode and DAC lesson: the wall inside a diode, and stairs of voltage. */

/* ---------- the wall inside a diode ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Each step: battery voltage, half the width of the wall, current, text
  var SIDES = [
    ["Forward bias", [[0, 34, "0", "No battery. The wall in the middle holds the electrons back."], [0.3, 24, "≈ 0", "+ on P. The electrons are pushed from behind, and the wall gets thinner."], [0.6, 12, "a little", "A little more."], [0.7, 3, "flowing", "At 0.7 V the wall has almost disappeared. Current begins to flow."], [0.8, 0, "a lot", "After this, a little more voltage makes the current jump. So you need a resistor with it."]]],
    ["Reverse bias", [[0, 34, "0", "Again we start without a battery."], [-2, 50, "≈ 0", "Now − on P. The electrons are pulled by the + and move away from the joint."], [-5, 70, "≈ 0", "More voltage, and the wall is even wider. The current is still almost zero."], [-60, 104, "suddenly strong", "Past the limit the junction breaks down. This is called breakdown. An ordinary diode is destroyed. A Zener diode is made to work right here."]]]
  ], at = 0;
  function draw(f) {
    var v = f[0], half = f[1], flows = /flowing|a lot|strong/.test(f[2]), dots = "";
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
  document.getElementById("verdict").textContent = bn(bits) + " bits give " + bn(steps + 1) + " different values. On a 3.3 V DAC one step is " + (3300 / steps).toFixed(1) + " mV. " + ["A staircase, you can hardly tell it is a wave.", "Still a staircase.", "Now you can recognise it.", "The eye can no longer see the difference."][i];
});
