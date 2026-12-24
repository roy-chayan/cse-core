/* The visuals of the Processor Types lesson: where an instruction finds its data. */

(function () {
  function $(id) { return document.getElementById(id); }
  var REG = [["AX", "0"], ["BX", "0102"], ["SI", "0002"]], MEM = [["0100", "11"], ["0102", "55"], ["0104", "77"]];
  // Each step: [marked registers, marked memory cells, AX, trips to memory, text]
  var MODES = [
    ["Immediate", "MOV AX, 1234H", [["", "", "0", 0, "মানটি নির্দেশের গায়েই লেখা: 1234H।"], ["A", "", "1234", 0, "সোজা AX-এ বসল। কোথাও খুঁজতে হয়নি।"]]],
    ["Register", "MOV AX, BX", [["B", "", "0", 0, "মান আছে BX-এ।"], ["AB", "", "0102", 0, "CPU-র ভেতর থেকেই এল, সবচেয়ে দ্রুত।"]]],
    ["Direct", "MOV AX, [0102H]", [["", "", "0", 0, "Bracket মানে 0102H একটি ঠিকানা।"], ["", "1", "0", 1, "Memory-র 0102H ঘরে গেল। সেখানে আছে 55।"], ["A", "1", "55", 1, "55 এসে বসল AX-এ।"]]],
    ["Indirect", "MOV AX, [BX]", [["B", "", "0", 0, "ঠিকানাটি নির্দেশে নেই, আছে BX-এ: 0102H।"], ["B", "1", "0", 1, "সেই ঘরে গেল, পেল 55।"], ["A", "1", "55", 1, "BX এক বদলালেই পরের ঘর। তাই loop-এ কাজে লাগে।"]]],
    ["Based indexed", "MOV AX, [BX+SI]", [["BS", "", "0", 0, "BX + SI = 0102 + 0002 = 0104।"], ["BS", "2", "0", 1, "0104H ঘরে আছে 77।"], ["A", "2", "77", 1, "BX array-র শুরু, SI কত নম্বর ঘর।"]]]
  ], at = 0;
  var load = Lesson.stepper(2300, function (f) {
    $("command").textContent = MODES[at][1];
    $("registers").innerHTML = Lesson.squares(REG.map(function (r, i) { return [i ? r[1] : f[2], f[0].indexOf(r[0][0]) >= 0 ? "now" : "", r[0]]; }));
    $("memory").innerHTML = Lesson.squares(MEM.map(function (m, i) { return [m[1], f[1] === String(i) ? "now" : "", m[0]]; }));
    $("status").textContent = f[4];
    $("opcost").textContent = Lesson.bn(f[3]) + " বার";
  });
  Lesson.tabs("modelist", MODES.map(function (m) { return m[0]; }), function (i) { at = i; load(MODES[i][2]); });
})();
