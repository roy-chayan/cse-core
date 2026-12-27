/* The visuals of the Network Types and Topology lesson: cutting cables in five designs, and the road from a phone to the internet. */

/* ---------- cutting cables in five designs ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var PC = { A: [70, 66], B: [240, 34], C: [410, 66], D: [350, 235], E: [130, 235] };
  function spots(list) { return list.map(function (p) { return p.concat([60, 44]); }); }
  // Each design: where the parts stand, the cables, and what each cut does: [cable, parts lost, text].
  var DESIGNS = [
    ["Bus", { A: [60, 50], B: [150, 230], C: [240, 50], D: [330, 230], E: [420, 50] }, {},
      ["M20 140H460", "M60 72V140", "M150 140V208", "M240 72V140", "M330 140V208", "M420 72V140"], "One long wire, and everyone hangs from it.",
      [[1, "A", "A’s branch broke. The others go on."], [0, "ABCDE", "The main wire broke. The signal hits the cut end and bounces back, and the whole network is dead."]]],
    ["Ring", PC, {}, ["M100 56L210 42", "M270 42L380 56", "M402 82L362 213", "M320 235H160", "M122 213L78 82"], "Joined in a circle. Messages go round in one direction only.",
      [[1, "ABCDE", "One wire is gone and the ring is broken. A one-way ring therefore stops completely. Two rings in two directions would have saved it."]]],
    ["Star", PC, { Switch: [240, 145] }, ["M98 76L205 128", "M240 62V123", "M382 76L275 128", "M335 213L262 167", "M145 213L218 167"], "Everyone is joined to the switch in the middle.",
      [[0, "A", "Only A is cut off. The other four did not even notice."], [3, "D", "This time only D. One wire, one victim."], [-1, "ABCDES", "But if the switch itself fails, all are finished. This one place is the weakness of a star."]]],
    ["Tree", { A: [50, 235], B: [145, 235], C: [255, 235], D: [340, 235], E: [425, 235] }, { S1: [240, 40], S2: [98, 135], S3: [340, 135] },
      ["M212 50L126 115", "M268 50L314 115", "M88 157L58 213", "M108 157L136 213", "M322 157L272 213", "M340 157V213", "M358 157L408 213"], "Switches below a switch.",
      [[2, "A", "If a lower wire fails, it is only one."], [1, "CDE3", "If an upper wire fails, it is a whole branch: C, D and E can talk among themselves, but not with A and B."]]],
    ["Mesh", PC, {}, ["M100 56L210 42", "M270 42L380 56", "M402 82L362 213", "M320 235H160", "M122 213L78 82", "M100 72H380", "M94 82L326 213", "M230 62L142 213", "M250 62L338 213", "M386 82L154 213"], "Everyone is joined to everyone directly. Five devices already need 10 wires.",
      [[0, "", "The direct wire between A and B is gone. You can still get there through C, D or E."], [6, "", "One more is gone. Still nobody is cut off."]]]
  ], at = 0;
  var load = Lesson.stepper(2800, function (f) {
    var d = DESIGNS[at], boxes = Object.keys(d[1]).map(function (n) { return d[1][n].concat([60, 44, n, f.lost.indexOf(n) >= 0 ? "lost" : "seen"]); });
    Object.keys(d[2]).forEach(function (n) { boxes.push(d[2][n].concat([n.length > 2 ? 92 : 60, 44, n, f.lost.indexOf(n[n.length > 2 ? 0 : 1]) >= 0 ? "lost" : ""])); });
    Lesson.sketch($("design"), boxes, d[3].map(function (p, i) { return [p, f.cut.indexOf(i) >= 0 ? "now dash" : ""]; }));
    $("status").textContent = f.text;
    $("opcost").textContent = Lesson.bn(f.lost.replace(/[^A-E]/g, "").length) + " of 5";
  });
  Lesson.tabs("designs", DESIGNS.map(function (d) { return d[0]; }), function (i) {
    at = i;
    var mesh = i === 4, cuts = [];
    load([{ cut: [], lost: "", text: DESIGNS[i][4] }].concat(DESIGNS[i][5].map(function (c) {
      cuts = mesh ? cuts.concat(c[0]) : [c[0]];
      return { cut: cuts, lost: c[1], text: c[2] };
    })));
  });
})();

/* ---------- from a phone to the internet ---------- */
Lesson.sketch(document.getElementById("lte"), [[55, 40, 86, 54, "UE", "seen", "phone"], [205, 40, 110, 54, "eNodeB", "", "tower"], [205, 145, 110, 50, "SGW"], [205, 250, 110, 54, "PGW", "now", "door"], [372, 250, 116, 54, "Internet"], [372, 40, 84, 50, "MME"], [372, 145, 84, 50, "HSS"]],
  [["M98 40H146", "to"], ["M205 67V118", "to"], ["M205 170V221", "to"], ["M260 250H311", "to"], ["M260 40H330", "dash"], ["M338 65L260 125", "dash"], ["M372 65V120", "dash"]]);
