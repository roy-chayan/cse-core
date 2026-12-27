/* The visual of the Blockchain lesson: changing one page of a chained ledger. */

(function () {
  function $(id) { return document.getElementById(id); }
  // A toy hash of four letters, only to show how the pages hang together.
  function hash(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    return ((h ^ h >>> 16) & 65535).toString(16).padStart(4, "0");
  }
  var DATA = ["Rima → Karim 500", "Karim → Tuli 200", "Tuli → Rima 50"], CHANGED = "Karim → Tuli 9000";
  function chain(data, fix) {
    var honest = "0000", prev = "0000";
    return data.map(function (d, i) {
      honest = i ? hash(DATA[i - 1] + honest) : "0000";
      var b = { data: d, prev: i <= fix ? prev : honest };
      b.own = hash(b.data + b.prev); prev = b.own;
      return b;
    });
  }
  var bad = [DATA[0], CHANGED, DATA[2]], good = chain(DATA, 9), one = chain(bad, 1), all = chain(bad, 9);
  // Each step: [blocks, marked block, broken links, everyone else's copy matches?, text]
  var PLANS = [
    ["Changed only block 2", [[good, -1, "", "The real book. The “previous” field of each block equals the hash of the block before."], [one, 1, "", "The thief changed 200 to 9000. At once block 2’s own hash changed."], [one, 2, "2", "The “previous” field of block 3 still has the old hash. It does not match, so the thief is caught."]]],
    ["Fixed the later ones too", [[one, 2, "2", "Now the thief will change block 3 as well."], [all, 2, "", "Block 3’s “previous” and own hash are worked out again. The chain matches now! But each one needed new mining."], [all, 0, "copy", "But in the copies of a thousand others the last hash is different. The copy of the majority is the true one, so the thief’s is thrown away."]]]
  ];
  var load = Lesson.stepper(2900, function (f) {
    $("blocks").innerHTML = f[0].map(function (b, i) {
      return '<div class="' + (f[1] === i && f[2] !== "copy" ? "now" : "") + (f[2] === String(i) ? " snapped" : "") + '"><h4>Block ' + (i + 1) + "</h4><p>" + b.data + "</p><p><small>previous</small> <b>" + b.prev + "</b></p><p><small>own</small> <b>" + b.own + "</b></p></div>";
    }).join("") + (f[2] === "copy" ? '<p class="others">Last hash in the others’ copies: <b>' + good[2].own + "</b></p>" : "");
    $("status").textContent = f[3];
    $("opcost").textContent = f[2] === "copy" ? "everyone else" : f[2] ? "block 3" : "nothing";
  });
  Lesson.tabs("thief", PLANS.map(function (p) { return p[0]; }), function (i) { load(PLANS[i][1]); });
})();

/* ---------- which road the money takes ---------- */
Lesson.quiz("How much, how many, how fast, and to which country?", "Right.", {
  npsb: ["NPSB", "Think again. A small amount, wanted this very moment."],
  beftn: ["BEFTN", "Think again. There are many payments together, and a few hours do not matter."],
  rtgs: ["BD-RTGS", "Think again. The amount is large and must be settled at once."],
  swift: ["SWIFT", "Think again. The other bank is in another country."]
}, [
  ["Salaries of 4,000 workers, tomorrow morning", "beftn", "All go in one file as a batch, and it costs little."],
  ["50 lakh taka for land, to be paid within the hour", "rtgs", "It is above the limit, and each one is settled alone and at once."],
  ["500 taka to a friend’s account in another bank, now", "npsb", "It arrives in a moment, at any hour."],
  ["Taking money from another bank’s ATM", "npsb", "The switch asks your own bank whether there is enough money."],
  ["Paying a machine maker in Germany", "swift", "A SWIFT message tells the bank there. The money itself moves through accounts the banks keep with each other."]
]);
