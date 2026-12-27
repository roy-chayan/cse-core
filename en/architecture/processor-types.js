/* The visuals of the Processor Types lesson: where an instruction finds its data. */

(function () {
  function $(id) { return document.getElementById(id); }
  var REG = [["AX", "0"], ["BX", "0102"], ["SI", "0002"]], MEM = [["0100", "11"], ["0102", "55"], ["0104", "77"]];
  // Each step: [marked registers, marked memory cells, AX, trips to memory, text]
  var MODES = [
    ["Immediate", "MOV AX, 1234H", [["", "", "0", 0, "The value is written on the instruction itself: 1234H."], ["A", "", "1234", 0, "It goes straight into AX. Nothing had to be looked up."]]],
    ["Register", "MOV AX, BX", [["B", "", "0", 0, "The value is in BX."], ["AB", "", "0102", 0, "It came from inside the CPU, the fastest way."]]],
    ["Direct", "MOV AX, [0102H]", [["", "", "0", 0, "The bracket says that 0102H is an address."], ["", "1", "0", 1, "It went to box 0102H of memory. There it finds 55."], ["A", "1", "55", 1, "55 comes and sits in AX."]]],
    ["Indirect", "MOV AX, [BX]", [["B", "", "0", 0, "The address is not in the instruction, it is in BX: 0102H."], ["B", "1", "0", 1, "It went to that box and got 55."], ["A", "1", "55", 1, "Change BX by one and you have the next box. So it is useful in loops."]]],
    ["Based indexed", "MOV AX, [BX+SI]", [["BS", "", "0", 0, "BX + SI = 0102 + 0002 = 0104."], ["BS", "2", "0", 1, "Box 0104H holds 77."], ["A", "2", "77", 1, "BX is the start of the array, SI is the number of the box."]]]
  ], at = 0;
  var load = Lesson.stepper(2300, function (f) {
    $("command").textContent = MODES[at][1];
    $("registers").innerHTML = Lesson.squares(REG.map(function (r, i) { return [i ? r[1] : f[2], f[0].indexOf(r[0][0]) >= 0 ? "now" : "", r[0]]; }));
    $("memory").innerHTML = Lesson.squares(MEM.map(function (m, i) { return [m[1], f[1] === String(i) ? "now" : "", m[0]]; }));
    $("status").textContent = f[4];
    $("opcost").textContent = Lesson.bn(f[3]) + (f[3] === 1 ? " time" : " times");
  });
  Lesson.tabs("modelist", MODES.map(function (m) { return m[0]; }), function (i) { at = i; load(MODES[i][2]); });
})();
