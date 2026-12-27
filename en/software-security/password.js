/* The three visuals of the Passwords and Hashing lesson: one letter changes the whole hash,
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
      $("was").textContent = before || "(empty)";
      $("washash").textContent = h[0];
      $("now").textContent = now || "(empty)";
      $("nowhash").innerHTML = html;
      $("opcost").textContent = bits;
      $("status").textContent = !bits ? "The same text, the same hash. Today, tomorrow, on any computer in the world." :
        "Of the 256 bits, " + bits + " have flipped, about half. From the hashes you cannot tell how close the two texts are.";
    });
  }
  $("text").addEventListener("input", draw);
  $("keep").addEventListener("click", function () { before = $("text").value; draw(); });
  if (window.crypto && crypto.subtle) draw();
  else $("status").textContent = "A hash cannot be made in this browser. Open the page at an https address.";
})();

/* ---------- the stolen table ---------- */
(function () {
  var NOW = "At once", SOON = "In a few seconds", LATE = "Much more slowly", NEVER = "Nearly impossible";
  // First 20 hex digits of the real values. salted: SHA-256 of salt + password. slow: scrypt, n = 16384, r = 8, p = 1.
  var PEOPLE = [
    { name: "Rina", password: "123456", salt: "a1f3", fast: "8d969eef6ecad3c29a3a", salted: "8f27aed7dfd4dcc82b9d", slow: "046901645431a3ab9686" },
    { name: "Karim", password: "mango77", salt: "9c07", fast: "405067e5368ca0b28e5b", salted: "5b0865b970004943c5b5", slow: "447438d2bdf6f5975a4c" },
    { name: "Mita", password: "123456", salt: "5be2", fast: "8d969eef6ecad3c29a3a", salted: "c2264c4c414ffa992935", slow: "070b6105871d7daf7e89" },
    { name: "Arif", password: "t9#Lq2vX!e8R", salt: "e810", fast: "ae7a10e14d5cee33bec1", salted: "43c5231810f1a5b875fb", slow: "6c630877890646279229" }
  ];
  var WAYS = [
    { name: "As it is", cell: function (p) { return p.password; }, found: [NOW, NOW, NOW, NOW], say: "With the database in hand, it is all over. And people use the same password in many places, so their email is gone too." },
    { name: "Hash only", cell: function (p) { return p.fast + "…"; }, found: [NOW, NOW, NOW, NEVER], say: "Rina’s and Mita’s hashes are exactly the same, so their passwords are the same too. And the hashes of well-known passwords are already listed, so the thief only has to look them up." },
    { name: "salt + hash", cell: function (p) { return p.salt + " : " + p.salted + "…"; }, found: [NOW, SOON, NOW, NEVER], say: "Each person has a different random salt, so even the same password looks different, and a ready list is useless. But SHA-256 is so fast that the thief can simply try everything again." },
    { name: "salt + slow hash", cell: function (p) { return p.salt + " : " + p.slow + "…"; }, found: [SOON, LATE, SOON, NEVER], say: "Now every guess takes time. This is the right way. Even so 123456 is not saved, because it is the first thing a thief tries." }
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
  var SETS = [["Digits only", 10], ["Small letters", 26], ["Letters, digits, symbols", 94]], set = 1;
  function $(id) { return document.getElementById(id); }
  function words(s) {
    var y = s / 31536000;
    function n(x) { return x < 10 ? Math.round(x * 10) / 10 : Math.round(x); }
    if (s < 1) return "less than a second";
    if (s < 60) return n(s) + " seconds";
    if (s < 3600) return n(s / 60) + " minutes";
    if (s < 86400) return n(s / 3600) + " hours";
    if (y < 1) return n(s / 86400) + " days";
    if (y < 1e3) return n(y) + " years";
    if (y < 1e6) return n(y / 1e3) + " thousand years";
    if (y < 1e9) return n(y / 1e6) + " million years";
    if (y < 1.38e10) return n(y / 1e9) + " billion years";
    return "more than the age of the universe";
  }
  function draw() {
    var len = Number($("length").value), half = Math.pow(SETS[set][1], len) / 2;
    $("lengthout").textContent = len + " characters";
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
