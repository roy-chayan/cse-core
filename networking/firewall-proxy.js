/* The two visuals of the Firewall and Proxy lesson: a packet against the rules, and who sees whom through a proxy. */

/* ---------- firewall ---------- */
(function () {
  var WEB = "10.0.0.5", OFFICE = /^10\.0\.0\./;
  // Each packet: where from, where to, and what to call it.
  var PACKETS = [
    { name: "গ্রাহক", from: ["192.0.2.10", 52000], to: [WEB, 443], what: "একজন গ্রাহক website খুলছেন।" },
    { name: "চেনা আক্রমণকারী", from: ["203.0.113.9", 40500], to: [WEB, 443], what: "আগে আক্রমণ করেছে, এমন একটি address website-এ আসছে।" },
    { name: "অচেনা কেউ, SSH", from: ["192.0.2.44", 41200], to: [WEB, 22], what: "অচেনা কেউ port 22 দিয়ে server চালাতে চায়।" },
    { name: "Admin, SSH", from: ["198.51.100.7", 50100], to: [WEB, 22], what: "Admin নিজের চেনা address থেকে port 22-এ আসছেন।" },
    { name: "কর্মী বাইরে যায়", from: ["10.0.0.20", 51000], to: ["198.51.100.80", 443], what: "ভেতরের কর্মী বাইরের একটি site খুলছেন।" },
    { name: "তার উত্তর", from: ["198.51.100.80", 443], to: ["10.0.0.20", 51000], what: "সেই site থেকে কর্মীর কাছে উত্তর আসছে।", reply: true },
    { name: "উত্তরের ছদ্মবেশ", from: ["192.0.2.66", 443], to: ["10.0.0.20", 3389], what: "আক্রমণকারী নিজের port 443 রেখে উত্তর সেজেছে।", fake: true }
  ];
  var KNOWN = { from: "চলমান connection", to: "খাতায় থাকলে", pass: true, known: true, fits: function (p) { return has(p); } };
  var BAD = { from: "203.0.113.9", to: "যেকোনো", pass: false, fits: function (p) { return p.from[0] === "203.0.113.9"; } };
  var SITE = { from: "যেকোনো", to: WEB + ":443", pass: true, fits: function (p) { return p.to[0] === WEB && p.to[1] === 443; } };
  var ADMIN = { from: "198.51.100.7", to: WEB + ":22", pass: true, fits: function (p) { return p.from[0] === "198.51.100.7" && p.to[0] === WEB && p.to[1] === 22; } };
  var OUT = { from: "10.0.0.x", to: "যেকোনো", pass: true, fits: function (p) { return OFFICE.test(p.from[0]); } };
  var REPLY = { from: "যেকোনো:443", to: "10.0.0.x", pass: true, fits: function (p) { return p.from[1] === 443 && OFFICE.test(p.to[0]); } };
  var REST = { from: "বাকি সব", to: "", pass: false, fits: function () { return true; } };
  var stateful = false, swapped = false, at = 0, known = [], shown;
  function $(id) { return document.getElementById(id); }
  function end(e) { return e.join(":"); }
  function has(p) { return known.some(function (k) { return (k[0] === end(p.from) && k[1] === end(p.to)) || (k[1] === end(p.from) && k[0] === end(p.to)); }); }
  function rules() { return (stateful ? [KNOWN] : []).concat(swapped ? [SITE, BAD] : [BAD, SITE], [ADMIN, OUT], stateful ? [] : [REPLY], [REST]); }

  // Decide one packet, and remember it if it opened a new connection.
  function send() {
    var p = PACKETS[at], list = rules(), hit = list.findIndex(function (r) { return r.fits(p); });
    shown = { list: list, hit: hit };
    if (stateful && list[hit].pass && !list[hit].known) known.push([end(p.from), end(p.to)]);
    draw();
  }
  function label(list, i) { return list[i].known ? "খাতা" : list[i] === REST ? "শেষ নিয়ম" : "নিয়ম " + (stateful ? i : i + 1); }
  function message() {
    var p = PACKETS[at], rule = shown.list[shown.hit], name = label(shown.list, shown.hit);
    if (rule.known) return p.what + (p.reply ? " খাতায় লেখা আছে, কর্মী নিজেই একে ডেকেছিলেন।" : " এই connection আগে থেকেই চলছে, তাই নিয়ম আর পড়তে হলো না।");
    if (p.fake) return p.what + (rule.pass ? " Packet filter শুধু port দেখে, তাই " + name + " তাকে ঢুকতে দিল।" : " খাতায় এমন কোনো connection নেই, কোনো নিয়মও মেলে না।");
    if (p.reply && !rule.pass) return p.what + " কিন্তু খাতায় এর কথা লেখা নেই, কেউ আগে ডাকেনি। আগে “কর্মী বাইরে যায়” পাঠিয়ে আবার চেষ্টা করুন।";
    if (p.reply) return p.what + " এই firewall কিছু মনে রাখে না, তাই উত্তর ঢোকাতে আলাদা করে " + name + " রাখতে হয়েছে।";
    if (rule === REST) return p.what + " কোনো নিয়মই মেলেনি, তাই শেষ নিয়মে আটকাল।";
    if (at === 1 && rule === SITE) return p.what + " " + name + " আগে মিলে গেল, আটকানোর নিয়মটি পর্যন্ত পৌঁছানোই হলো না।";
    return p.what + " " + name + " মিলল" + (stateful && rule.pass ? ", আর খাতায় লেখা হলো।" : "।");
  }
  function draw() {
    var p = PACKETS[at], pass = shown.list[shown.hit].pass;
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", (i === 1) === stateful); });
    [].forEach.call($("packets").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("swap").setAttribute("aria-pressed", swapped);
    $("wire").textContent = end(p.from) + " → " + end(p.to);
    $("guard").innerHTML = shown.list.map(function (r, i) {
      var number = r.known ? "খাতা" : r === REST ? "শেষ" : stateful ? i : i + 1;
      return '<li class="' + (i < shown.hit ? "past" : i === shown.hit ? "now" : "") + '"><b>' + number + "</b><span>" + r.from + "</span><span>" + (r.to && !r.known ? "→ " : "") + r.to + "</span><em>" + (r.pass ? "যাক" : "ফেলো") + "</em></li>";
    }).join("");
    $("known").textContent = stateful ? "খাতা: " + (known.length ? known.map(function (k) { return k.join(" ↔ "); }).join(", ") : "খালি") : "এই firewall কিছু মনে রাখে না।";
    $("status").textContent = message();
    $("opcost").textContent = pass ? "গেল" : "ফেলা হলো";
  }
  function pick(e, change) {
    var b = e.target.closest("button");
    if (b) change([].indexOf.call(b.parentNode.children, b));
  }
  $("ops").innerHTML = '<button type="button">Packet filter</button><button type="button">Stateful</button>';
  $("packets").innerHTML = PACKETS.map(function (p) { return '<button type="button">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) { pick(e, function (i) { stateful = i === 1; known = []; send(); }); });
  $("packets").addEventListener("click", function (e) { pick(e, function (i) { at = i; send(); }); });
  $("swap").addEventListener("click", function () { swapped = !swapped; known = []; send(); });
  send();
})();

/* ---------- proxy ---------- */
(function () {
  var RINA = "203.0.113.5", FORWARD = "198.51.100.8", REVERSE = "192.0.2.80";
  var MODES = [
    { name: "সরাসরি", asks: ["খবরের site"] },
    { name: "Forward proxy", asks: ["খবরের site", "খেলার site"] },
    { name: "Reverse proxy", asks: ["আমার হিসাব", "ছবি"] }
  ];
  var mode = 0, ask = 0, turn = 0, cached = false;
  function $(id) { return document.getElementById(id); }
  function box(cls, title, line, small) { return '<li class="' + cls + '"><h4>' + title + "</h4><p>" + line + "</p><small>" + small + "</small></li>"; }

  function send() {
    var boxes, say;
    if (mode === 0) {
      boxes = [box("now", "Rina", RINA, "দেখে: " + REVERSE), box("rest", "মাঝখানে কেউ নেই", "—", "শুধু router"), box("now", "খবরের server", REVERSE, "দেখে: " + RINA)];
      say = "দুজন সরাসরি কথা বলছে, তাই দুজনেই দুজনের address জানে।";
    } else if (mode === 1) {
      var ok = ask === 0;
      boxes = [box("now", "Rina", RINA, "কথা বলে proxy-র সঙ্গে"), box("now", "Forward proxy", FORWARD, ok ? "নিয়মে আছে, যাক" : "নিয়মে নেই, এখানেই শেষ"), box(ok ? "now" : "rest", ok ? "খবরের server" : "খেলার server", ok ? REVERSE : "—", ok ? "দেখে: " + FORWARD : "জানেই না কেউ চেয়েছিল")];
      say = ok ? "Server জানে শুধু proxy-র address। Rina কে, সে জানে না, যদি না proxy নিজে বলে দেয়।" : "Proxy নিজেই “না” বলে দিল। Request অফিসের বাইরে যায়ইনি।";
    } else {
      var hit = ask === 1 && cached, n = turn % 3 + 1;
      boxes = [box("now", "Rina", RINA, "দেখে: " + REVERSE), box("now", "Reverse proxy", REVERSE, hit ? "নিজের cache থেকে দিল" : "পাঠাল server " + n + "-এ"), box(hit ? "rest" : "now", hit ? "Server 1, 2, 3" : "Server " + n, hit ? "—" : "10.0.0." + (10 + n), hit ? "কিছু করতে হয়নি" : "দেখে শুধু proxy-কে")];
      say = hit ? "ছবিটি আগেই একবার আনা হয়েছে, আর সবার জন্য একই। তাই server-কে আর জাগাতে হলো না।"
        : ask === 1 ? "প্রথমবার, তাই server থেকে আনতে হলো। Proxy একটি কপি রেখে দিল। আবার চেয়ে দেখুন।"
        : "হিসাব একেকজনের একেক রকম, তাই cache করা হয় না। প্রতিবার পালা করে একটি server কাজ করে। Rina জানেই না server কয়টি।";
      if (!hit) turn++;
      if (ask === 1) cached = true;
    }
    [].forEach.call($("modes").children, function (b, i) { b.setAttribute("aria-pressed", i === mode); });
    [].forEach.call($("asks").children, function (b, i) { b.setAttribute("aria-pressed", i === ask); });
    $("path").innerHTML = boxes.join("");
    $("verdict").textContent = say;
  }
  function buttons(id, names) { $(id).innerHTML = names.map(function (n) { return '<button type="button">' + n + "</button>"; }).join(""); }
  function start() { buttons("asks", MODES[mode].asks); ask = turn = 0; cached = false; send(); }
  buttons("modes", MODES.map(function (m) { return m.name; }));
  $("modes").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { mode = [].indexOf.call($("modes").children, b); start(); } });
  $("asks").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { ask = [].indexOf.call($("asks").children, b); send(); } });
  start();
})();
