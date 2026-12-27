/* The two visuals of the Encryption lesson: a cipher that is easy to break, and small numbers for a public and a private key. */

/* ---------- caesar cipher ---------- */
(function () {
  // how often each letter appears in English text, a to z, in percent
  var OFTEN = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.15, 0.77, 4, 2.4, 6.7, 7.5, 1.9, 0.095, 6, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2, 0.074];
  var broken = false;
  function $(id) { return document.getElementById(id); }
  function shift(text, by) {
    return text.toLowerCase().replace(/[a-z]/g, function (c) { return String.fromCharCode((c.charCodeAt(0) - 97 + by + 26) % 26 + 97); });
  }
  function likely(text) {
    return (text.match(/[a-z]/g) || []).reduce(function (sum, c) { return sum + Math.log(OFTEN[c.charCodeAt(0) - 97]); }, 0);
  }
  function safe(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function draw() {
    var key = Number($("key").value), secret = shift($("text").value, key), best = 0, html = "";
    for (var k = 1; k < 26; k++) if (likely(shift(secret, -k)) > likely(shift(secret, -best))) best = k;
    $("keyout").textContent = "key " + key;
    $("secret").textContent = secret || "(empty)";
    for (k = 1; broken && k < 26; k++) html += '<p class="' + (k === best ? "now" : "") + '"><small>' + k + "</small>" + safe(shift(secret, -k)) + "</p>";
    $("tries").innerHTML = html;
    $("tries").hidden = !broken;
    $("break").textContent = broken ? "Remove the list" : "Break it without the key";
    $("status").textContent = !broken ? "a has moved to " + shift("a", key) + ", b to " + shift("b", key) + ". The receiver knows how many places, so they move back and read it." :
      best === key && key ? "Trying every key took less than a blink. The yellow one looks most like English." :
      key ? "If the text is very short, the computer may guess wrong. Read them and see for yourself." : "Key 0 means nothing changed, an open letter.";
    $("opcost").textContent = 25;
  }
  $("text").addEventListener("input", draw);
  $("key").addEventListener("input", draw);
  $("break").addEventListener("click", function () { broken = !broken; draw(); });
  draw();
})();

/* ---------- public and private key ---------- */
(function () {
  // Real RSA with tiny primes 5 and 11. In practice n has more than 600 digits.
  var N = 55, E = 7, D = 23, sign = false, changed = false;
  function $(id) { return document.getElementById(id); }
  function power(base, times) {
    for (var r = 1; times > 0; times--) r = r * base % N;
    return r;
  }
  function letter(n) { return n >= 1 && n <= 26 ? String.fromCharCode(64 + n) : "?"; }
  function draw() {
    var m = Number($("letter").value), sent = power(m, sign ? D : E), shown = sign && changed ? m % 26 + 1 : m, back = power(sent, sign ? E : D);
    $("letterout").textContent = letter(m) + " = " + m;
    $("road").innerHTML = (sign ? [
      ["Karim signs", m + "<sup>" + D + "</sup> mod " + N + " = " + sent, "with Karim’s own private key, which nobody else has"],
      ["On the way, in front of everyone", letter(shown) + " = " + shown + ", signature " + sent, changed ? "The thief has changed the letter!" : "anyone can read it, this is not secret"],
      ["Rina checks", sent + "<sup>" + E + "</sup> mod " + N + " = " + back, back === shown ? shown + " matches. Karim sent it, and it was not changed" : shown + " does not match! Throw this letter away"]
    ] : [
      ["Rina locks", m + "<sup>" + E + "</sup> mod " + N + " = " + sent, "with Karim’s public key, which everyone knows"],
      ["On the way, in front of everyone", String(sent), "The thief knows " + N + ", " + E + " and " + sent + ". And is still stuck"],
      ["Karim opens", sent + "<sup>" + D + "</sup> mod " + N + " = " + back, "with the private key. The letter is " + letter(back)]
    ]).map(function (x, i) { return '<li class="' + (i === 1 ? "now" : "") + '"><h4>' + x[0] + "</h4><p>" + x[1] + "</p><small>" + x[2] + "</small></li>"; }).join("");
    $("alter").hidden = !sign;
    $("alter").setAttribute("aria-pressed", changed);
    document.querySelectorAll("#uses button").forEach(function (b, i) { b.setAttribute("aria-pressed", (i === 1) === sign); });
  }
  $("uses").innerHTML = ["Secret letter", "Signed letter"].map(function (t, i) { return '<button type="button" data-u="' + i + '">' + t + "</button>"; }).join("");
  $("uses").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { sign = b.dataset.u === "1"; changed = false; draw(); }
  });
  $("alter").addEventListener("click", function () { changed = !changed; draw(); });
  $("letter").addEventListener("input", draw);
  draw();
})();
