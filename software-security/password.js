/* The three visuals of the Password ও Hashing lesson: one letter changes the whole hash,
   what a thief learns from a stolen table, and how long guessing takes. */

/* ---------- one letter, a new hash ---------- */
(function () {
  var turn = 0, before = "mango77";
  function $(id) { return document.getElementById(id); }
  function hash(text) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (b) {
      return Array.from(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    });
  }
  function draw() {
    var now = $("text").value, mine = ++turn;
    Promise.all([hash(before), hash(now)]).then(function (h) {
      if (mine !== turn) return;                       // a newer letter has been typed meanwhile
      var bits = 0, html = "";
      for (var i = 0; i < 64; i++) {
        for (var d = parseInt(h[0][i], 16) ^ parseInt(h[1][i], 16); d; d >>= 1) bits += d & 1;
        html += h[0][i] === h[1][i] ? h[1][i] : "<b>" + h[1][i] + "</b>";
      }
      $("was").textContent = before || "(ফাঁকা)";
      $("washash").textContent = h[0];
      $("now").textContent = now || "(ফাঁকা)";
      $("nowhash").innerHTML = html;
      $("opcost").textContent = bits;
      $("status").textContent = !bits ? "একই লেখা, একই hash। আজ, কাল, পৃথিবীর যেকোনো computer-এ।" :
        "256টি bit-এর " + bits + "টি উল্টে গেছে, প্রায় অর্ধেক। Hash দেখে বোঝার উপায় নেই লেখা দুটি কত কাছাকাছি।";
    });
  }
  $("text").addEventListener("input", draw);
  $("keep").addEventListener("click", function () { before = $("text").value; draw(); });
  if (window.crypto && crypto.subtle) draw();
  else $("status").textContent = "এই browser-এ hash বের করা যাচ্ছে না। Page-টি https ঠিকানায় খুলুন।";
})();

/* ---------- the stolen table ---------- */
(function () {
  var NOW = "সঙ্গে সঙ্গে", SOON = "কয়েক সেকেন্ডে", LATE = "অনেক ধীরে", NEVER = "প্রায় অসম্ভব";
  // First 20 hex digits of the real values. salted: SHA-256 of salt + password. slow: scrypt, n = 16384, r = 8, p = 1.
  var PEOPLE = [
    { name: "Rina", password: "123456", salt: "a1f3", fast: "8d969eef6ecad3c29a3a", salted: "8f27aed7dfd4dcc82b9d", slow: "046901645431a3ab9686" },
    { name: "Karim", password: "mango77", salt: "9c07", fast: "405067e5368ca0b28e5b", salted: "5b0865b970004943c5b5", slow: "447438d2bdf6f5975a4c" },
    { name: "Mita", password: "123456", salt: "5be2", fast: "8d969eef6ecad3c29a3a", salted: "c2264c4c414ffa992935", slow: "070b6105871d7daf7e89" },
    { name: "Arif", password: "t9#Lq2vX!e8R", salt: "e810", fast: "ae7a10e14d5cee33bec1", salted: "43c5231810f1a5b875fb", slow: "6c630877890646279229" }
  ];
  var WAYS = [
    { name: "সরাসরি", cell: function (p) { return p.password; }, found: [NOW, NOW, NOW, NOW], say: "Database হাতে পেলেই সব শেষ। আর মানুষ একই password অনেক জায়গায় দেয়, তাই তাদের email-ও গেল।" },
    { name: "শুধু hash", cell: function (p) { return p.fast + "…"; }, found: [NOW, NOW, NOW, NEVER], say: "Rina আর Mita-র hash হুবহু এক, মানে password-ও এক। আর চেনা password-গুলোর hash আগে থেকেই তালিকা করা আছে, শুধু মিলিয়ে নিলেই হলো।" },
    { name: "salt + hash", cell: function (p) { return p.salt + " : " + p.salted + "…"; }, found: [NOW, SOON, NOW, NEVER], say: "প্রতিজনের আলাদা এলোমেলো salt, তাই একই password-ও দেখতে আলাদা, আর তৈরি তালিকা অকেজো। কিন্তু SHA-256 এত দ্রুত যে চোর নতুন করেই সব চেষ্টা করতে পারে।" },
    { name: "salt + ধীর hash", cell: function (p) { return p.salt + " : " + p.slow + "…"; }, found: [SOON, LATE, SOON, NEVER], say: "এবার প্রতিটি আন্দাজেই সময় লাগে। এটিই ঠিক পথ। তবু 123456 বাঁচে না, কারণ চোর সবার আগে সেটিই চেষ্টা করে।" }
  ];
  var at = 1;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var w = WAYS[at];
    $("leak").innerHTML = PEOPLE.map(function (p, i) {
      return '<div class="' + (w.found[i] === NOW || w.found[i] === SOON ? "now" : "") + '"><b>' + p.name + "</b><code>" + w.cell(p) + "</code><span>" + w.found[i] + "</span></div>";
    }).join("");
    $("verdict").textContent = w.say;
    document.querySelectorAll("#ways button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === at); });
  }
  $("ways").innerHTML = WAYS.map(function (w, i) { return '<button type="button" data-w="' + i + '">' + w.name + "</button>"; }).join("");
  $("ways").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.w); draw(); }
  });
  draw();
})();

/* ---------- how long guessing takes ---------- */
(function () {
  var SETS = [["শুধু সংখ্যা", 10], ["ছোট হাতের অক্ষর", 26], ["অক্ষর, সংখ্যা, চিহ্ন", 94]], set = 1;
  function $(id) { return document.getElementById(id); }
  function words(s) {
    var y = s / 31536000;
    function n(x) { return x < 10 ? Math.round(x * 10) / 10 : Math.round(x); }
    if (s < 1) return "এক সেকেন্ডও নয়";
    if (s < 60) return n(s) + " সেকেন্ড";
    if (s < 3600) return n(s / 60) + " মিনিট";
    if (s < 86400) return n(s / 3600) + " ঘণ্টা";
    if (y < 1) return n(s / 86400) + " দিন";
    if (y < 1e3) return n(y) + " বছর";
    if (y < 1e5) return n(y / 1e3) + " হাজার বছর";
    if (y < 1e7) return n(y / 1e5) + " লাখ বছর";
    if (y < 1.38e10) return n(y / 1e7) + " কোটি বছর";
    return "মহাবিশ্বের বয়সের চেয়ে বেশি";
  }
  function draw() {
    var len = Number($("length").value), half = Math.pow(SETS[set][1], len) / 2;
    $("lengthout").textContent = len + " অক্ষর";
    $("fast").textContent = words(half / 1e10);
    $("slow").textContent = words(half / 1e4);
    document.querySelectorAll("#sets button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === set); });
  }
  $("sets").innerHTML = SETS.map(function (s, i) { return '<button type="button" data-s="' + i + '">' + s[0] + "</button>"; }).join("");
  $("sets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { set = Number(b.dataset.s); draw(); }
  });
  $("length").addEventListener("input", draw);
  draw();
})();
