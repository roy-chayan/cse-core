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
    $("mine").textContent = "Your a = " + a;
    $("theirs").textContent = "Server’s b = " + b;
    $("sides").innerHTML = side("You", "a", a, A, B, key) + side("Server", "b", b, B, A, power(A, b));
    $("seen").innerHTML = "<h4>What the person on the way sees</h4><p>Known to all<span>" + G + ", " + P + "</span></p><p>You sent<span>" + A + "</span></p><p>Server sent<span>" + B + "</span></p>" +
      '<p class="' + (tried ? "now" : "") + '">a, b and the key<span>' + (tried ? "a = " + a + ", key = " + key : "does not know") + "</span></p>";
    $("status").textContent = tried
      ? "Starting from 1, a was found at try number " + a + ", because there are only " + P + " numbers. In real TLS it is impossible to try them all."
      : "You sent " + A + ", the server sent " + B + ". Each did its own calculation, and both got " + key + ".";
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
    { label: "All fine", name: SITE, left: 78, by: "A known CA" },
    { label: "Another name", name: "examp1e.com", left: 60, by: "A known CA", say: "This is somebody else’s identity card. Perhaps someone is sitting in the middle, or the server is set up wrongly." },
    { label: "Expired", name: SITE, left: -12, by: "A known CA", say: "Perhaps the owner forgot to renew it. But the browser cannot know that, so it stops." },
    { label: "Signed by itself", name: SITE, left: 300, by: "Itself", say: "It signed its own identity card! Anyone can make one of those." }
  ];
  function $(id) { return document.getElementById(id); }
  $("cards").innerHTML = CARDS.map(function (c, i) { return '<button type="button" data-v="' + i + '">' + c.label + "</button>"; }).join("");
  function draw(i) {
    var c = CARDS[i], checks = [
      ["Does the name match?", c.name, c.name === SITE],
      ["Is it still valid?", c.left > 0 ? "" + c.left + " more days" : "ended " + -c.left + " days ago", c.left > 0],
      ["Whose signature?", c.by, c.by === "A known CA"]
    ];
    var good = checks.every(function (k) { return k[2]; });
    $("proof").innerHTML = checks.map(function (k) {
      return '<p class="' + (k[2] ? "yes" : "now") + '"><span>' + k[0] + "</span><b>" + k[1] + "</b><span>" + (k[2] ? "Right" : "Wrong") + "</span></p>";
    }).join("");
    document.querySelectorAll("#cards button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === i); });
    $("verdict").textContent = good ? "All three are right. The browser goes on, and you really are talking to " + SITE + "." : "The browser will give a big warning. " + c.say;
  }
  $("cards").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(0);
})();
