/* The two visuals of the Web Security lesson: when typed text turns into a command, and who may do what.
   Nothing typed or shown here is ever run; every piece is escaped before it is put on the page. */

/* ---------- text or command ---------- */
(function () {
  // before and after are the program's own words; the user's text goes between them
  var PLACES = [
    { name: "মন্তব্য (HTML)", before: "<p>", after: "</p>", good: "দারুণ লেখা!", evil: "<script>steal()</script>",
      made: function (t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); },
      say: ["Browser মন্তব্যটি দেখাল।", "Browser এটিকে page-এরই code ভাবল। এখন যে-ই page-টি খুলবে, তার browser-এ চোরের script চলবে।", "Browser মন্তব্যটি দেখাল।", "Browser চিহ্নগুলো দেখাল, চালাল না। পাঠক দেখবে অদ্ভুত একটি মন্তব্য, ব্যস।"] },
    { name: "খোঁজা (SQL)", before: "SELECT title FROM notes WHERE owner = '", after: "'", good: "Rina", evil: "' OR '1'='1",
      split: "SELECT title FROM notes WHERE owner = ?",
      say: ["Rina-র একটি note এলো।", "Quote-টি লেখা শেষ করে দিল, বাকিটা হয়ে গেল SQL। শর্ত সবার জন্য সত্য, তাই তিনজনের note-ই এলো।", "Rina-র একটি note এলো।", "Database খুঁজল এই অদ্ভুত নামের কাউকে। কেউ নেই, তাই কিছুই এলো না।"] },
    { name: "File (path)", before: "/site/files/", after: "", good: "cv.pdf", evil: "../../etc/passwd",
      refuse: true,
      say: ["ঠিক file-টিই গেল।", "প্রতিটি .. মানে এক folder ওপরে। পৌঁছাল /etc/passwd-এ, server-এর নিজের file-এ।", "Folder-এর ভেতরেই আছে, তাই গেল।", "হিসাব করে দেখা গেল ঠিকানাটি /site/files-এর বাইরে। File খোলার আগেই না।"] }
  ];
  var at = 0, evil = true, careful = false;
  function $(id) { return document.getElementById(id); }
  function safe(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function draw() {
    var p = PLACES[at], text = evil ? p.evil : p.good, danger = evil && !careful, part = '<b class="' + (danger ? "now" : "") + '">';
    $("typedtext").textContent = text;
    $("built").innerHTML = careful && p.split ? safe(p.split) + "<br>? = " + part + safe(text) + "</b>" :
      careful && p.refuse && evil ? "ফেরত: এই ঠিকানা দেওয়া যাবে না" :
      safe(p.before) + part + safe(careful && p.made ? p.made(text) : text) + "</b>" + safe(p.after);
    $("status").textContent = p.say[(careful ? 2 : 0) + (evil ? 1 : 0)];
    $("opcost").textContent = danger ? "বিপদ" : "নিরাপদ";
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
  buttons("inputs", ["সাধারণ user", "চোর"], function (i) { evil = i === 1; });
  buttons("cares", ["সরাসরি জোড়া", "সাবধানে"], function (i) { careful = i === 1; });
  draw();
})();

/* ---------- who may do what ---------- */
(function () {
  var USERS = ["login ছাড়া", "Rina", "Karim", "Admin"], OWNER = { 7: "Rina", 8: "Karim" };
  var ASKS = [["GET", 7], ["GET", 8], ["DELETE", 7], ["GET", 99]], CHECKS = ["শুধু login দেখে", "অনুমতিও দেখে"];
  var user = 2, ask = 0, check = 0;
  function $(id) { return document.getElementById(id); }
  function of(name) { return name + (name === "Rina" ? "-র" : "-এর"); }
  function answer() {
    var name = USERS[user], verb = ASKS[ask][0], id = ASKS[ask][1], owner = OWNER[id];
    if (!user) return [401, "আপনি কে, সেটিই জানা নেই। আগে login।"];
    if (!owner) return [404, "এমন order নেই।"];
    if (name === "Admin") return [200, "Admin-এর এই কাজের অনুমতি আছে।"];
    if (verb === "DELETE") return check ? [403, "আপনি কে তা জানি, কিন্তু order মোছার অনুমতি শুধু Admin-এর।"] : [200, "সর্বনাশ! যে কেউ login করেই order মুছে ফেলতে পারছে।"];
    if (name === owner) return [200, "নিজের order নিজে দেখছে, ঠিক আছে।"];
    return check ? [403, "এই order " + of(owner) + "। " + name + "-কে দেখানো যাবে না।"] :
      [200, "সর্বনাশ! " + name + " শুধু ঠিকানার সংখ্যাটি বদলে " + of(owner) + " order দেখে ফেলল।"];
  }
  function draw() {
    var a = answer(), leak = a[1].indexOf("সর্বনাশ") === 0;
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
