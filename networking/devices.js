/* The visuals of the Hub, Switch and Router lesson: four messages through a hub and a switch, how far a voice carries, and choosing a device. */

/* ---------- the same four messages through a hub and a switch ---------- */
(function () {
  var bn = Lesson.bn, PCS = ["A", "B", "C", "D"], SPOT = [[62, 44], [378, 44], [62, 246], [378, 246]], EVERYONE = -1;
  var MESSAGES = [[0, 2], [2, 0], [1, 2], [3, EVERYONE]], at = 0;
  function $(id) { return document.getElementById(id); }
  function others(from) { return [0, 1, 2, 3].filter(function (p) { return p !== from; }); }

  // Two frames for each message: it reaches the device, then it leaves.
  function build(smart) {
    var table = {}, wasted = 0, frames = [{ out: [], table: {}, wasted: 0, text: smart ? "Switch এইমাত্র চালু হলো। MAC table ফাঁকা, কাউকে চেনে না।" : "Hub-এর কোনো table নেই। সে MAC address পড়তেই জানে না।" }];
    MESSAGES.forEach(function (m) {
      var from = m[0], to = m[1], name = PCS[from] + (to === EVERYONE ? " থেকে সবাইকে" : " থেকে " + PCS[to] + "-কে"), fresh = smart && !(from in table), known = smart && to in table;
      if (smart) table[from] = true;
      frames.push({ from: from, to: to, out: [], table: Object.assign({}, table), fresh: fresh ? from : null, wasted: wasted, text: name + "। " + (!smart ? "Hub শুধু একটি signal পেল।" : fresh ? "Switch পাঠানেওয়ালাকে দেখে লিখে রাখল: " + PCS[from] + " আছে port " + (from + 1) + "-এ।" : PCS[from] + "-কে আগে থেকেই চেনে।") });
      var out = known ? [to] : others(from);
      if (to !== EVERYONE) wasted += out.length - 1;
      frames.push({ from: from, to: to, out: out, table: Object.assign({}, table), found: known ? to : null, wasted: wasted, text: to === EVERYONE ? "সবাইকে ডাকা হয়েছে, তাই " + (smart ? "switch-ও" : "hub-ও") + " সবাইকে দিল। এটিই broadcast।"
        : known ? PCS[to] + " আছে port " + (to + 1) + "-এ, table-এ লেখা। শুধু সেখানেই গেল।"
        : smart ? PCS[to] + " কোথায়, switch জানে না। তাই আপাতত সবাইকে।" : "Hub সবাইকে দিল। " + others(from).filter(function (p) { return p !== to; }).map(function (p) { return PCS[p]; }).join(" আর ") + " খুলে দেখে ফেলে দিল।" });
    });
    return frames;
  }
  function draw(f) {
    var smart = at === 1;
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("lan").innerHTML = SPOT.map(function (s, i) {
      var used = i === f.from || f.out.indexOf(i) >= 0;
      return '<path class="' + (used ? "now" : "") + '" d="M' + s.join(" ") + 'L220 145"/>';
    }).join("") + SPOT.map(function (s, i) {
      var got = f.out.indexOf(i) >= 0, sends = i === f.from, wanted = got && (f.to === i || f.to === EVERYONE);
      return '<g class="' + (sends ? "now" : wanted ? "took" : got ? "lost" : "") + '"><rect x="' + (s[0] - 52) + '" y="' + (s[1] - 30) + '" width="104" height="60" rx="9"/><text x="' + s[0] + '" y="' + (s[1] - (sends || got ? 3 : -7)) + '">' + PCS[i] + "</text>" +
        (sends || got ? '<text class="note" x="' + s[0] + '" y="' + (s[1] + 19) + '">' + (sends ? "পাঠাল" : wanted ? "নিল" : "ফেলে দিল") + "</text>" : "") + "</g>" +
        '<text class="port" x="' + (s[0] < 220 ? 148 : 292) + '" y="' + (s[1] < 145 ? 118 : 179) + '">' + (i + 1) + "</text>";
    }).join("") + '<rect class="box" x="164" y="120" width="112" height="50" rx="8"/><text class="boxname" x="220" y="152">' + (smart ? "Switch" : "Hub") + "</text>";
    $("macs").innerHTML = PCS.map(function (n, i) {
      var has = f.table[i];
      return '<p class="' + (f.fresh === i || f.found === i ? "now" : has ? "has" : "") + '"><span>port ' + (i + 1) + "</span><b>" + (!smart ? "–" : has ? "MAC " + n : "?") + "</b></p>";
    }).join("");
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.wasted) + " বার";
  }
  $("ops").innerHTML = ["Hub", "Switch"].map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
  var load = Lesson.stepper(2200, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(build(at === 1)); }
  });
  load(build(false));
})();

/* ---------- how far a voice carries ---------- */
(function () {
  // The name, whether both rooms are one area for collisions and for broadcasts, and why.
  var CHOICES = [
    ["Hub", true, true, "Collision domain ১টি, broadcast domain ১টি। সবাই যেন এক ঘরে, একজন বললে বাকিদের চুপ থাকতে হয়।"],
    ["Bridge", false, true, "Collision domain ২টি, broadcast domain ১টি। দুই ঘর এখন একসঙ্গে কথা বলতে পারে। তবে “সবাই শোনো” এখনও ওপারে যায়।"],
    ["Router", false, false, "Collision domain ২টি, broadcast domain ২টি। দুই ঘর এখন দুটি আলাদা network, ডাকাডাকি যার যার ঘরেই থাকে।"],
    ["সবখানে switch", null, true, "Collision domain ৫টি, broadcast domain ১টি। প্রতিটি তার একা, তাই জড়ানোর কেউ নেই। তবে broadcast এখনও সবার কাছে।"]
  ];
  var PCS = [["PC 1", 52, 52], ["PC 2", 52, 168], ["PC 3", 388, 52], ["PC 4", 388, 168]], at = 0;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CHOICES[at], all = c[1] === null, name = all ? "Switch" : "Hub";
    function box(text, x, y, cls) { return '<rect class="' + cls + '" x="' + (x - 33) + '" y="' + (y - 19) + '" width="66" height="38" rx="7"/><text x="' + x + '" y="' + (y + 6) + '">' + text + "</text>"; }
    function zone(cls, x, wide, gap) { return '<rect class="' + cls + '" x="' + (x + gap) + '" y="' + gap + '" width="' + (wide - 2 * gap) + '" height="' + (220 - 2 * gap) + '" rx="16"/>'; }
    var ties = PCS.map(function (p) { return "M" + p[1] + " " + p[2] + "L" + (p[1] < 220 ? 142 : 298) + " 110"; }).concat(all ? ["M142 110H298"] : ["M142 110H220", "M220 110H298"]);
    $("areas").innerHTML = (c[2] ? zone("reach", 0, 440, 3) : zone("reach", 0, 218, 3) + zone("reach", 222, 218, 3)) +
      (all ? "" : c[1] ? zone("clash", 0, 440, 11) : zone("clash", 0, 218, 11) + zone("clash", 222, 218, 11)) +
      ties.map(function (d) { return (all ? '<path class="clash" d="' + d + '"/>' : "") + '<path class="cord" d="' + d + '"/>'; }).join("") +
      PCS.map(function (p) { return box(p[0], p[1], p[2], "pc"); }).join("") + box(name, 142, 110, "dev") + box(name, 298, 110, "dev") + (all ? "" : box(c[0], 220, 110, "mid"));
    [].forEach.call($("joiners").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("verdict").textContent = c[3];
  }
  $("joiners").innerHTML = CHOICES.map(function (c) { return '<button type="button">' + c[0] + "</button>"; }).join("");
  $("joiners").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("joiners").children, b); draw(); }
  });
  draw();
})();

/* ---------- choosing a device ---------- */
(function () {
  // The job, the best device, why, and sometimes a second fair answer with its reason.
  var CASES = [
    ["এক ঘরে ২০টি computer। সবাই একই network-এ, নিজেদের মধ্যে file পাঠাবে।", "switch", "একই network-এর অনেক যন্ত্র, আর প্রত্যেকের কথা শুধু তার প্রাপকের কাছে।"],
    ["অফিসের পুরো network-টিকে internet-এর সঙ্গে জুড়তে হবে।", "router", "Internet আলাদা network। সেখানে যাওয়ার পথ চেনে শুধু router।"],
    ["তারের দৌড় ১০০ মিটার, কিন্তু পাশের দালান ১৫০ মিটার দূরে। Signal দুর্বল হয়ে যাচ্ছে।", "repeater", "মাঝপথে signal নতুন করে বানালেই হলো, আর কোনো বুদ্ধি লাগে না।", "switch", "Switch-ও প্রতিটি port-এ নতুন signal পাঠায়, আর বাস্তবে আজকাল সেটিই বসানো হয়। তবে শুধু এই কাজটির নাম repeater।"],
    ["Meeting room-এ phone আর laptop তার ছাড়াই অফিসের network-এ ঢুকবে।", "ap", "Wi-Fi-র যন্ত্রকে তারের network-এর সঙ্গে জোড়ে access point।"],
    ["হিসাব বিভাগ আর অতিথিদের network আলাদা। তবু নিয়ম মেনে একটি printer দুই দিক থেকেই ব্যবহার করা যাবে।", "router", "দুটি আলাদা network-এর মাঝে কথা মানেই router, বা layer 3 switch। নিয়মও বসে সেখানেই।"],
    ["Switch-এর সব port ভরে গেছে। একই network-এ আরও দশটি computer বসবে।", "switch", "আরেকটি switch এনে প্রথমটির সঙ্গে জুড়ে দিন। Network একটিই থাকল।"]
  ];
  var HINTS = {
    "switch": "আবার ভাবুন। এখানে আলাদা network আছে, না একটিই?",
    router: "আবার ভাবুন। দুই পাশ কি একই network?",
    repeater: "আবার ভাবুন। সমস্যাটি ঠিকানার, না দুর্বল signal-এর?",
    ap: "আবার ভাবুন। এই যন্ত্রগুলোতে কি তার লাগানো যাবে?"
  };
  var at = 0, picked = null;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CASES[at];
    $("case").textContent = c[0];
    document.querySelectorAll("#kinds button").forEach(function (k) { k.setAttribute("aria-pressed", k.dataset.v === picked); });
    $("answer").textContent = picked === null ? "একই network-এর ভেতরে, না দুটির মাঝখানে?" : picked === c[1] ? "ঠিক। " + c[2] : picked === c[3] ? "এটিও চলে। " + c[4] : HINTS[c[1]];
  }
  $("kinds").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { picked = b.dataset.v; draw(); }
  });
  $("more").addEventListener("click", function () { at = (at + 1) % CASES.length; picked = null; draw(); });
  draw();
})();
