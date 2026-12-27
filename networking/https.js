/* The two visuals of the HTTPS lesson: agreeing on a key in the open, and checking a certificate. */

/* ---------- a shared key, made in the open ---------- */
(function () {
  var P = 23, G = 5;
  function $(id) { return document.getElementById(id); }
  function power(base, times) {
    for (var r = 1; times > 0; times--) r = r * base % P;
    return r;
  }
  function side(name, letter, secret, sent, got, key) {
    return "<div><h4>" + name + "</h4><p>" + letter + " = " + secret + '</p><p class="sent">' + G + "^" + secret + " % " + P + " = " + sent + "</p><p>" + got + "^" + secret + " % " + P + '</p><p class="now">key = ' + key + "</p></div>";
  }
  function draw(tried) {
    var a = Number($("a").value), b = Number($("b").value), A = power(G, a), B = power(G, b), key = power(B, a);
    $("mine").textContent = "আপনার a = " + a;
    $("theirs").textContent = "Server-এর b = " + b;
    $("sides").innerHTML = side("আপনি", "a", a, A, B, key) + side("Server", "b", b, B, A, power(A, b));
    $("seen").innerHTML = "<h4>পথের লোক যা দেখে</h4><p>সবার জানা<span>" + G + ", " + P + "</span></p><p>আপনি পাঠালেন<span>" + A + "</span></p><p>Server পাঠাল<span>" + B + "</span></p>" +
      '<p class="' + (tried ? "now" : "") + '">a, b আর key<span>' + (tried ? "a = " + a + ", key = " + key : "জানে না") + "</span></p>";
    $("status").textContent = tried
      ? "1 থেকে শুরু করে " + a + " বারেই a বেরিয়ে গেল, কারণ সংখ্যা মাত্র " + P + "। আসল TLS-এ এভাবে চেষ্টা করে শেষ করা অসম্ভব।"
      : "আপনি পাঠালেন " + A + ", server পাঠাল " + B + "। দুজনেই আলাদা হিসাব করে পেল " + key + "।";
    $("opcost").textContent = key;
  }
  $("a").addEventListener("input", function () { draw(false); });
  $("b").addEventListener("input", function () { draw(false); });
  $("crack").addEventListener("click", function () { draw(true); });
  draw(false);
})();

/* ---------- checking a certificate ---------- */
(function () {
  var SITE = "example.com";
  var CARDS = [
    { label: "ঠিক আছে", name: SITE, left: 78, by: "চেনা CA" },
    { label: "অন্য নামের", name: "examp1e.com", left: 60, by: "চেনা CA", say: "এটি অন্য কারও পরিচয়পত্র। হয়তো কেউ মাঝখানে বসে আছে, বা server ভুলভাবে সাজানো।" },
    { label: "মেয়াদ শেষ", name: SITE, left: -12, by: "চেনা CA", say: "হয়তো মালিক নতুন করতে ভুলে গেছেন। কিন্তু browser তা জানে না, তাই থামে।" },
    { label: "নিজের স্বাক্ষর", name: SITE, left: 300, by: "নিজেই", say: "নিজের পরিচয়পত্রে নিজেই স্বাক্ষর! যে কেউ এমন বানাতে পারে।" }
  ];
  function $(id) { return document.getElementById(id); }
  $("cards").innerHTML = CARDS.map(function (c, i) { return '<button type="button" data-v="' + i + '">' + c.label + "</button>"; }).join("");
  function draw(i) {
    var c = CARDS[i], checks = [
      ["নাম মেলে?", c.name, c.name === SITE],
      ["মেয়াদ আছে?", c.left > 0 ? "আরও " + c.left + " দিন" : -c.left + " দিন আগে শেষ", c.left > 0],
      ["স্বাক্ষর কার?", c.by, c.by === "চেনা CA"]
    ];
    var good = checks.every(function (k) { return k[2]; });
    $("proof").innerHTML = checks.map(function (k) {
      return '<p class="' + (k[2] ? "yes" : "now") + '"><span>' + k[0] + "</span><b>" + k[1] + "</b><span>" + (k[2] ? "ঠিক" : "ভুল") + "</span></p>";
    }).join("");
    document.querySelectorAll("#cards button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === i); });
    $("verdict").textContent = good ? "তিনটিই ঠিক। Browser এগোবে, আপনি " + SITE + "-এর সঙ্গেই কথা বলছেন।" : "Browser বড় করে সাবধান করবে। " + c.say;
  }
  $("cards").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(0);
})();
