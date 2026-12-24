/* The two visuals of the Web Security lesson: when typed text turns into a command, and who may do what.
   Nothing typed or shown here is ever run; every piece is escaped before it is put on the page. */

/* ---------- text or command ---------- */
(function () {
  // before and after are the program's own words; the user's text goes between them
  var PLACES = [
    { name: "Comment (HTML)", before: "<p>", after: "</p>", good: "Great article!", evil: "<script>steal()</script>",
      made: function (t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); },
      say: ["The browser showed the comment.", "The browser took this for the page’s own code. Now the thief’s script runs in the browser of everyone who opens the page.", "The browser showed the comment.", "The browser showed the signs and did not run them. Readers see a strange comment, and that is all."] },
    { name: "Search (SQL)", before: "SELECT title FROM notes WHERE owner = '", after: "'", good: "Rina", evil: "' OR '1'='1",
      split: "SELECT title FROM notes WHERE owner = ?",
      say: ["One of Rina’s notes came.", "The quote ended the text, and the rest became SQL. The condition is true for everyone, so the notes of all three came.", "One of Rina’s notes came.", "The database looked for somebody with this strange name. There is nobody, so nothing came."] },
    { name: "File (path)", before: "/site/files/", after: "", good: "cv.pdf", evil: "../../etc/passwd",
      refuse: true,
      say: ["Just the right file went.", "Each .. means one folder up. It reached /etc/passwd, a file of the server itself.", "It is inside the folder, so it went.", "Working it out shows that the address is outside /site/files. No, before the file is even opened."] }
  ];
  var at = 0, evil = true, careful = false;
  function $(id) { return document.getElementById(id); }
  function safe(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function draw() {
    var p = PLACES[at], text = evil ? p.evil : p.good, danger = evil && !careful, part = '<b class="' + (danger ? "now" : "") + '">';
    $("typedtext").textContent = text;
    $("built").innerHTML = careful && p.split ? safe(p.split) + "<br>? = " + part + safe(text) + "</b>" :
      careful && p.refuse && evil ? "return: this address cannot be given" :
      safe(p.before) + part + safe(careful && p.made ? p.made(text) : text) + "</b>" + safe(p.after);
    $("status").textContent = p.say[(careful ? 2 : 0) + (evil ? 1 : 0)];
    $("opcost").textContent = danger ? "danger" : "safe";
    [["ops", at], ["inputs", evil ? 1 : 0], ["cares", careful ? 1 : 0]].forEach(function (g) {
      document.querySelectorAll("#" + g[0] + " button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === g[1]); });
    });
  }
  function buttons(id, list, pick) {
    $(id).innerHTML = list.map(function (x, i) { return '<button type="button" data-op="' + i + '">' + x + "</button>"; }).join("");
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { pick(Number(b.dataset.op)); draw(); }
    });
  }
  buttons("ops", PLACES.map(function (p) { return p.name; }), function (i) { at = i; });
  buttons("inputs", ["Ordinary user", "Thief"], function (i) { evil = i === 1; });
  buttons("cares", ["Joined directly", "With care"], function (i) { careful = i === 1; });
  draw();
})();

/* ---------- who may do what ---------- */
(function () {
  var USERS = ["No login", "Rina", "Karim", "Admin"], OWNER = { 7: "Rina", 8: "Karim" };
  var ASKS = [["GET", 7], ["GET", 8], ["DELETE", 7], ["GET", 99]], CHECKS = ["Checks only login", "Checks permission too"];
  var user = 2, ask = 0, check = 0;
  function $(id) { return document.getElementById(id); }
  function of(name) { return name + (name === "Rina" ? "’s" : "’s"); }
  function answer() {
    var name = USERS[user], verb = ASKS[ask][0], id = ASKS[ask][1], owner = OWNER[id];
    if (!user) return [401, "It is not even known who you are. First log in."];
    if (!owner) return [404, "There is no such order."];
    if (name === "Admin") return [200, "Admin is allowed to do this."];
    if (verb === "DELETE") return check ? [403, "We know who you are, but only Admin may delete an order."] : [200, "Disaster! Anybody who logs in can delete orders."];
    if (name === owner) return [200, "Looking at their own order, that is fine."];
    return check ? [403, "This order is " + of(owner) + ". " + name + " may not see it."] :
      [200, "Disaster! " + name + " only changed the number in the address and saw " + of(owner) + " order."];
  }
  function draw() {
    var a = answer(), leak = a[1].indexOf("Disaster") === 0;
    $("code-number").textContent = a[0];
    $("code-number").className = leak ? "now" : "";
    $("verdict").textContent = a[1];
    [["users", user], ["asks", ask], ["checks", check]].forEach(function (g) {
      document.querySelectorAll("#" + g[0] + " button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === g[1]); });
    });
  }
  function buttons(id, list, pick) {
    $(id).innerHTML = list.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + x + "</button>"; }).join("");
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { pick(Number(b.dataset.i)); draw(); }
    });
  }
  buttons("users", USERS, function (i) { user = i; });
  buttons("asks", ASKS.map(function (a) { return a[0] + " /orders/" + a[1]; }), function (i) { ask = i; });
  buttons("checks", CHECKS, function (i) { check = i; });
  draw();
})();
