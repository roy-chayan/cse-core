/* The visuals of the Security basics lesson: naming what was broken, how a virus and a worm spread, which copy survives what, and reading a fake email.
   Nothing here touches a network. The spreading is only counting. */

/* ---------- which of the three was broken ---------- */
(function () {
  // What happened, the goals that were broken, and why.
  var CASES = [
    ["হাসপাতালের server-এ ঢুকে কেউ রোগীদের report পড়েছে। কিছু মোছেনি, কিছু বদলায়নি।", "c", "সব আগের মতোই আছে, তবু ক্ষতি হয়ে গেছে। যাদের দেখার কথা নয়, তারা দেখেছে।"],
    ["ফল প্রকাশের দিন লাখ লাখ ভুয়া request। Website আর খুলছেই না।", "a", "তথ্য গোপনও আছে, ঠিকও আছে। শুধু দরকারের সময় পাওয়া যাচ্ছে না।"],
    ["একজন কর্মচারী চুপিচুপি নিজের account-এর balance ৫,০০০ থেকে ৫০,০০০ করে দিল।", "i", "অনুমতি ছাড়া তথ্য বদলেছে। চোর বাইরের লোক না হলেও integrity ভাঙে।"],
    ["Server ঘরে বৃষ্টির পানি। দুই দিন সব বন্ধ, তবে কোনো তথ্য হারায়নি।", "a", "এখানে কোনো চোরই নেই। বিপদ শুধু মানুষ থেকে আসে না, আর পাওয়া না গেলে সেটিও security-র ক্ষতি।"],
    ["Download করা একটি program পথে কেউ বদলে দিয়েছে, ভেতরে বাড়তি code।", "i", "যা পাঠানো হয়েছিল আর যা পৌঁছাল, এক নয়। Hash মেলালে ধরা পড়ত।"],
    ["Ransomware সব file তালাবদ্ধ করেছে। তার আগে একটি কপিও নিয়ে গেছে, টাকা না দিলে ফাঁস করবে।", "ac", "দুটি ভেঙেছে: file খোলা যাচ্ছে না, তাই availability, আর কপি চোরের হাতে, তাই confidentiality। Backup প্রথমটি সারায়, দ্বিতীয়টি নয়।"]
  ];
  var HINTS = {
    c: "আবার ভাবুন। এখানে মূল ক্ষতিটি কি বদলানো বা বন্ধ হওয়া, না কেউ দেখে ফেলা?",
    i: "আবার ভাবুন। তথ্যটি আছে, পাওয়াও যাচ্ছে। কিন্তু সেটি কি আগের মতোই আছে?",
    a: "আবার ভাবুন। কেউ কি পড়েছে বা বদলেছে, না শুধু ব্যবহার করা যাচ্ছে না?",
    ac: "File-এর চেহারা বদলেছে ঠিকই, তবে ভুল তথ্য ঢোকানো উদ্দেশ্য নয়। মালিক এখন কী পারছেন না? আর চোরের হাতে কী আছে?"
  };
  var at = 0, picked = null;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CASES[at];
    $("case").textContent = c[0];
    document.querySelectorAll("#kinds button").forEach(function (k) { k.setAttribute("aria-pressed", k.dataset.v === picked); });
    $("answer").textContent = picked === null ? "পড়ে ফেলা, বদলে দেওয়া, না আটকে দেওয়া?"
      : c[1].indexOf(picked) < 0 ? HINTS[c[1]]
      : (c[1].length > 1 ? "ঠিক, তবে একটি নয়। " : "ঠিক। ") + c[2];
  }
  $("kinds").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { picked = b.dataset.v; draw(); }
  });
  $("more").addEventListener("click", function () { at = (at + 1) % CASES.length; picked = null; draw(); });
  draw();
})();

/* ---------- how a virus and a worm spread ---------- */
(function () {
  var bn = Lesson.bn, ALL = 16, ROOM = 8, at = 0;
  var PATCHED = [2, 3, 5, 6, 8, 9, 10, 12, 13, 15, 16];
  function $(id) { return document.getElementById(id); }
  // Every infected computer tries one new computer an hour, in order. The same rule as spread() in the Python part.
  function worm(reach, patched, tell) {
    var sick = [1], waiting = [], frames = [];
    for (var c = 2; c <= reach; c++) waiting.push(c);
    frames.push({ sick: [1], fresh: [], safe: patched, text: tell(0, [], [], 1) });
    for (var hour = 1; waiting.length; hour++) {
      var tried = waiting.splice(0, sick.length), fresh = tried.filter(function (c) { return patched.indexOf(c) < 0; });
      sick = sick.concat(fresh);
      frames.push({ sick: sick, fresh: fresh, safe: patched, text: tell(hour, tried, fresh, sick.length) });
    }
    return frames;
  }
  function virus() {
    var opened = { 2: 6, 5: 11, 7: 3 }, sick = [1], frames = [{ sick: [1], fresh: [], safe: [], text: "১ নম্বরের একটি file-এ virus। সেটি email-এ সবার কাছে গেছে।" }];
    for (var hour = 1; hour <= 8; hour++) {
      var who = opened[hour];
      if (who) sick = sick.concat(who);
      frames.push({ sick: sick, fresh: who ? [who] : [], safe: [], text: "ঘণ্টা " + bn(hour) + ": " + (who ? bn(who) + " নম্বরে একজন file-টি খুললেন। Virus জেগে উঠল।"
        : hour === 8 ? "বাকিরা file-টি খোলেননি, তাই তাঁদের computer এখনো সুস্থ।" : "কেউ file-টি খোলেনি। Virus নিজে থেকে চলতে পারে না।") });
    }
    return frames;
  }
  function hours(hour) { return "ঘণ্টা " + bn(hour) + ": "; }
  var walled = worm(ROOM, [], function (hour, tried, fresh, n) {
    return hour ? hours(hour) + "আরও " + bn(fresh.length) + "টি আক্রান্ত, সব একই ঘরে।" : "দুই ঘরের মাঝখানে firewall। Worm আছে প্রথম ঘরের ১ নম্বরে।";
  });
  walled.push({ sick: walled[walled.length - 1].sick, fresh: [], safe: [], text: "ঘণ্টা ৪: প্রথম ঘর পুরো শেষ, কিন্তু firewall পার হওয়ার পথ নেই। দ্বিতীয় ঘরে কাজ চলছে।" });
  var RUNS = [
    { name: "Virus", frames: virus() },
    { name: "Worm", frames: worm(ALL, [], function (hour, tried, fresh, n) {
      return hour ? hours(hour) + "আরও " + bn(fresh.length) + "টি। " + (n === ALL ? "পুরো অফিস শেষ, কেউ একটি click-ও করেনি।" : "প্রতিটি আক্রান্ত computer এখন নিজেই আক্রমণকারী।") : "১ নম্বরে worm। সব computer-এ একই ফুটো, patch নেই কোথাও।";
    }) },
    { name: "Worm, patch আছে", frames: worm(ALL, PATCHED, function (hour, tried, fresh, n) {
      return !hour ? bn(PATCHED.length) + "টিতে patch দেওয়া, " + bn(ALL - PATCHED.length) + "টিতে নয়। Worm আছে ১ নম্বরে।"
        : hours(hour) + (fresh.length ? bn(fresh[0]) + " নম্বরে patch ছিল না, ঢুকে পড়ল।" : tried[0] === ALL ? "শেষ চেষ্টাটিও ব্যর্থ। গেছে শুধু patch না দেওয়াগুলো।" : tried.map(function (c) { return bn(c); }).join(" আর ") + " নম্বরে চেষ্টা করে ফিরে এল, patch দেওয়া।");
    }) },
    { name: "Worm, ভাগ করা network", frames: walled, split: true }
  ];
  function draw(frame) {
    var run = RUNS[at], html = "";
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    for (var room = 0; room < 2; room++) {
      html += "<div>";
      for (var c = room * ROOM + 1; c <= (room + 1) * ROOM; c++) {
        var sick = frame.sick.indexOf(c) >= 0, safe = frame.safe.indexOf(c) >= 0;
        html += '<i class="' + (frame.fresh.indexOf(c) >= 0 ? "now" : sick ? "sick" : safe ? "safe" : "") + '"><b>' + bn(c) + "</b>" + (sick ? "আক্রান্ত" : safe ? "patch" : "সুস্থ") + "</i>";
      }
      html += "</div>";
    }
    $("office").className = "pcs" + (run.split ? " halves" : "");
    $("office").innerHTML = html;
    $("status").textContent = frame.text;
    $("opcost").textContent = bn(frame.sick.length) + " / " + bn(ALL);
  }
  $("ops").innerHTML = RUNS.map(function (r) { return '<button type="button">' + r.name + "</button>"; }).join("");
  var load = Lesson.stepper(1300, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(RUNS[at].frames); }
  });
  load(RUNS[at].frames);
})();

/* ---------- which copy survives what ---------- */
(function () {
  var DANGERS = ["Disk নষ্ট হলো", "ভুল করে মুছলেন", "Ransomware", "ঘরে আগুন"], WORDS = { y: "ফেরানো যাবে", n: "সব শেষ", m: "পুরোনো version থাকলে" };
  // One letter for each danger: y survives, n does not, m only when old versions are kept.
  var COPIES = [
    ["একই disk-এর অন্য folder", "nynn", "এটি প্রায় কপিই নয়। দুটি একই জিনিসের ওপর দাঁড়িয়ে, তাই একসঙ্গেই যায়।"],
    ["সব সময় লাগানো USB disk", "yynn", "Disk নষ্ট হলে বাঁচায়। কিন্তু computer যেখানে লিখতে পারে, ransomware-ও পারে।"],
    ["Cloud sync", "ymmy", "Sync মানে দুই দিক এক রাখা। এখানে file নষ্ট হলে সেখানেও সেটিই পৌঁছায়। বাঁচায় শুধু পুরোনো version জমা রাখার ব্যবস্থা।"],
    ["অন্য জায়গায়, খুলে রাখা disk", "yyyy", "তার লাগানো নেই, তাই malware পৌঁছাতে পারে না। দাম একটিই: শেষ backup-এর পরের কাজটুকু হারাবে। তাই নিয়মিত নিতে হয়।"]
  ];
  var at = 1;
  function $(id) { return document.getElementById(id); }
  function draw() {
    [].forEach.call($("copies").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("dangers").innerHTML = DANGERS.map(function (d, i) {
      var how = COPIES[at][1][i];
      return '<li class="' + (how === "n" ? "dead" : "") + '"><b>' + d + "</b><span>" + WORDS[how] + "</span></li>";
    }).join("");
    $("verdict").textContent = COPIES[at][2];
  }
  $("copies").innerHTML = COPIES.map(function (c) { return '<button type="button">' + c[0] + "</button>"; }).join("");
  $("copies").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("copies").children, b); draw(); }
  });
  draw();
})();

/* ---------- reading a fake email ---------- */
(function () {
  // Pieces of the email. A piece with a reason can be pressed; "ok" marks the one that proves nothing either way.
  var LINES = [
    ["কে", ["নদী Bank Support &lt;", ["help@nodibank-verify.example", "নামটি যে কেউ লিখতে পারে, দেখতে হয় ঠিকানা। আসলটি nodibank.example, এটি nodibank-verify.example। মাঝখানের দাগ দিয়ে সম্পূর্ণ আলাদা ঠিকানা।"], "&gt;"]],
    ["বিষয়", [["জরুরি: ২ ঘণ্টার মধ্যে account বন্ধ হবে", "ভয় আর তাড়া একসঙ্গে। উদ্দেশ্য, যেন কাউকে জিজ্ঞেস করার সময় না পান।"]]],
    ["", [["প্রিয় গ্রাহক,", "আপনার bank আপনার নাম জানে। হাজার জনকে একই email পাঠালে নাম লেখা যায় না। তবে নাম থাকলেই আসল নয়, spear phishing-এ নামও থাকে।"]]],
    ["", ["আপনার account-এ সন্দেহজনক লেনদেন পাওয়া গেছে। চালু রাখতে এখনই এখানে ঢুকুন: ", ["nodibank.example/login", "লেখা এক, গন্তব্য আরেক। চাপলে যেত nodibank.example.check-login.example-এ। শেষ দিকটি পড়ুন, মালিক check-login। Computer-এ link-এর ওপর mouse রাখলেই আসল গন্তব্য দেখা যায়।"]]],
    ["", [["ফোনে আসা OTP-টি এই email-এর উত্তরে পাঠিয়ে দিন।", "সবচেয়ে বড় চিহ্ন এটিই। OTP আপনার দ্বিতীয় তালা, কোনো bank email-এ বা ফোনে সেটি চায় না। যে চায়, ধরে নিন সে চোর।"]]],
    ["", ["বিস্তারিত: ", ["statement.pdf.exe", "শেষের অংশটিই আসল পরিচয়। এটি PDF নয়, একটি program। খুললেই চলতে শুরু করবে। Trojan ঠিক এভাবেই আসে।"]]],
    ["", [["নদী Bank, প্রধান কার্যালয়, ঢাকা", "এটি সন্দেহের নয়, ভরসারও নয়। Logo, ঠিকানা, নিচের লেখা copy করতে এক মিনিট লাগে। এগুলো দেখে কিছুই প্রমাণ হয় না।", "ok"]]]
  ];
  var found = [], total = 0, bits = [], last = null;
  function $(id) { return document.getElementById(id); }
  $("letter").innerHTML = LINES.map(function (line) {
    return "<p>" + (line[0] ? "<small>" + line[0] + "</small> " : "") + line[1].map(function (piece) {
      if (typeof piece === "string") return piece;
      bits.push(piece);
      if (!piece[2]) total++;
      return '<button type="button" aria-pressed="false">' + piece[0] + "</button>";
    }).join("") + "</p>";
  }).join("");
  var buttons = [].slice.call($("letter").querySelectorAll("button"));
  function draw() {
    var hits = found.filter(function (i) { return !bits[i][2]; }).length;
    buttons.forEach(function (b, i) {
      b.setAttribute("aria-pressed", found.indexOf(i) >= 0);
      b.className = (found.indexOf(i) < 0 ? "" : bits[i][2] ? "plain" : "found") + (i === last ? " last" : "");
    });
    $("clue").textContent = "ধরা পড়েছে " + Lesson.bn(hits) + " / " + Lesson.bn(total) + "। " +
      (last === null ? "একটি অংশে চাপুন।" : bits[last][1]);
  }
  $("letter").addEventListener("click", function (e) {
    var i = buttons.indexOf(e.target.closest("button"));
    if (i < 0) return;
    if (found.indexOf(i) < 0) found.push(i);
    last = i;
    draw();
  });
  draw();
})();
