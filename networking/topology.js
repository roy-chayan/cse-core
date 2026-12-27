/* The visuals of the Network Types and Topology lesson: cutting cables in five designs, and the road from a phone to the internet. */

/* ---------- cutting cables in five designs ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var PC = { A: [70, 66], B: [240, 34], C: [410, 66], D: [350, 235], E: [130, 235] };
  function spots(list) { return list.map(function (p) { return p.concat([60, 44]); }); }
  // Each design: where the parts stand, the cables, and what each cut does: [cable, parts lost, text].
  var DESIGNS = [
    ["Bus", { A: [60, 50], B: [150, 230], C: [240, 50], D: [330, 230], E: [420, 50] }, {},
      ["M20 140H460", "M60 72V140", "M150 140V208", "M240 72V140", "M330 140V208", "M420 72V140"], "এক লম্বা তার, সবাই তাতে ঝুলে আছে।",
      [[1, "A", "A-র শাখা ছিঁড়ল। বাকিরা চলছে।"], [0, "ABCDE", "মূল তার ছিঁড়ল। Signal কাটা মাথায় ধাক্কা খেয়ে ফেরে, পুরো network অচল।"]]],
    ["Ring", PC, {}, ["M100 56L210 42", "M270 42L380 56", "M402 82L362 213", "M320 235H160", "M122 213L78 82"], "গোল হয়ে জোড়া। বার্তা এক দিকেই ঘোরে।",
      [[1, "ABCDE", "একটি তার গেল, চক্র ভাঙল। একমুখী ring তাই পুরোটাই থামে। দুই দিকের দুটি ring রাখলে বাঁচা যেত।"]]],
    ["Star", PC, { Switch: [240, 145] }, ["M98 76L205 128", "M240 62V123", "M382 76L275 128", "M335 213L262 167", "M145 213L218 167"], "সবাই মাঝের switch-এ।",
      [[0, "A", "শুধু A বিচ্ছিন্ন। বাকি চারজন টেরই পেল না।"], [3, "D", "এবার শুধু D। এক তার, এক ভুক্তভোগী।"], [-1, "ABCDES", "কিন্তু switch নিজে গেলে সবাই শেষ। এই একটি জায়গাই star-এর দুর্বলতা।"]]],
    ["Tree", { A: [50, 235], B: [145, 235], C: [255, 235], D: [340, 235], E: [425, 235] }, { S1: [240, 40], S2: [98, 135], S3: [340, 135] },
      ["M212 50L126 115", "M268 50L314 115", "M88 157L58 213", "M108 157L136 213", "M322 157L272 213", "M340 157V213", "M358 157L408 213"], "Switch-এর নিচে switch।",
      [[2, "A", "নিচের তার গেলে একজনই।"], [1, "CDE3", "ওপরের তার গেলে পুরো ডাল: C, D, E নিজেদের মধ্যে কথা বলতে পারে, তবে A আর B-র সঙ্গে নয়।"]]],
    ["Mesh", PC, {}, ["M100 56L210 42", "M270 42L380 56", "M402 82L362 213", "M320 235H160", "M122 213L78 82", "M100 72H380", "M94 82L326 213", "M230 62L142 213", "M250 62L338 213", "M386 82L154 213"], "সবাই সবার সঙ্গে সরাসরি। পাঁচজনেই ১০টি তার।",
      [[0, "", "A আর B-র সরাসরি তার গেল। তবু C, D বা E ঘুরে পৌঁছানো যায়।"], [6, "", "আরও একটি গেল। এখনও কেউ বিচ্ছিন্ন নয়।"]]]
  ], at = 0;
  var load = Lesson.stepper(2800, function (f) {
    var d = DESIGNS[at], boxes = Object.keys(d[1]).map(function (n) { return d[1][n].concat([60, 44, n, f.lost.indexOf(n) >= 0 ? "lost" : "seen"]); });
    Object.keys(d[2]).forEach(function (n) { boxes.push(d[2][n].concat([n.length > 2 ? 92 : 60, 44, n, f.lost.indexOf(n[n.length > 2 ? 0 : 1]) >= 0 ? "lost" : ""])); });
    Lesson.sketch($("design"), boxes, d[3].map(function (p, i) { return [p, f.cut.indexOf(i) >= 0 ? "now dash" : ""]; }));
    $("status").textContent = f.text;
    $("opcost").textContent = Lesson.bn(f.lost.replace(/[^A-E]/g, "").length) + " জন";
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
Lesson.sketch(document.getElementById("lte"), [[55, 40, 86, 54, "UE", "seen", "phone"], [205, 40, 110, 54, "eNodeB", "", "tower"], [205, 145, 110, 50, "SGW"], [205, 250, 110, 54, "PGW", "now", "দরজা"], [372, 250, 116, 54, "Internet"], [372, 40, 84, 50, "MME"], [372, 145, 84, 50, "HSS"]],
  [["M98 40H146", "to"], ["M205 67V118", "to"], ["M205 170V221", "to"], ["M260 250H311", "to"], ["M260 40H330", "dash"], ["M338 65L260 125", "dash"], ["M372 65V120", "dash"]]);
