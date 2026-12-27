/* The two visuals of the Firewall and Proxy lesson: a packet against the rules, and who sees whom through a proxy. */

/* ---------- firewall ---------- */
(function () {
  var WEB = "10.0.0.5", OFFICE = /^10\.0\.0\./;
  // Each packet: where from, where to, and what to call it.
  var PACKETS = [
    { name: "Customer", from: ["192.0.2.10", 52000], to: [WEB, 443], what: "A customer is opening the website." },
    { name: "Known attacker", from: ["203.0.113.9", 40500], to: [WEB, 443], what: "An address that has attacked before is coming to the website." },
    { name: "Stranger, SSH", from: ["192.0.2.44", 41200], to: [WEB, 22], what: "A stranger wants to control the server through port 22." },
    { name: "Admin, SSH", from: ["198.51.100.7", 50100], to: [WEB, 22], what: "The admin is coming to port 22 from a known address." },
    { name: "Employee goes out", from: ["10.0.0.20", 51000], to: ["198.51.100.80", 443], what: "An employee inside is opening a site outside." },
    { name: "The answer to that", from: ["198.51.100.80", 443], to: ["10.0.0.20", 51000], what: "The answer from that site is coming to the employee.", reply: true },
    { name: "False answer", from: ["192.0.2.66", 443], to: ["10.0.0.20", 3389], what: "An attacker uses port 443 to pretend to be an answer.", fake: true }
  ];
  var KNOWN = { from: "running connection", to: "if in the book", pass: true, known: true, fits: function (p) { return has(p); } };
  var BAD = { from: "203.0.113.9", to: "any", pass: false, fits: function (p) { return p.from[0] === "203.0.113.9"; } };
  var SITE = { from: "any", to: WEB + ":443", pass: true, fits: function (p) { return p.to[0] === WEB && p.to[1] === 443; } };
  var ADMIN = { from: "198.51.100.7", to: WEB + ":22", pass: true, fits: function (p) { return p.from[0] === "198.51.100.7" && p.to[0] === WEB && p.to[1] === 22; } };
  var OUT = { from: "10.0.0.x", to: "any", pass: true, fits: function (p) { return OFFICE.test(p.from[0]); } };
  var REPLY = { from: "any:443", to: "10.0.0.x", pass: true, fits: function (p) { return p.from[1] === 443 && OFFICE.test(p.to[0]); } };
  var REST = { from: "all the rest", to: "", pass: false, fits: function () { return true; } };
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
  function label(list, i) { return list[i].known ? "the book" : list[i] === REST ? "the last rule" : "rule " + (stateful ? i : i + 1); }
  function big(s) { return s[0].toUpperCase() + s.slice(1); }
  function message() {
    var p = PACKETS[at], rule = shown.list[shown.hit], name = label(shown.list, shown.hit);
    if (rule.known) return p.what + (p.reply ? " The book says that the employee called it." : " This connection was already running, so the rules did not have to be read.");
    if (p.fake) return p.what + (rule.pass ? " A packet filter looks only at the port, so " + name + " let it in." : " There is no such connection in the book, and no rule matches either.");
    if (p.reply && !rule.pass) return p.what + " But the book says nothing about it, nobody called it before. Send “Employee goes out” first and try again.";
    if (p.reply) return p.what + " This firewall remembers nothing, so to let answers in it had to keep " + name + " specially.";
    if (rule === REST) return p.what + " No rule matched, so the last rule stopped it.";
    if (at === 1 && rule === SITE) return p.what + " " + big(name) + " matched first, so the rule that blocks was never even reached.";
    return p.what + " " + big(name) + " matched" + (stateful && rule.pass ? ", and it was written in the book." : ".");
  }
  function draw() {
    var p = PACKETS[at], pass = shown.list[shown.hit].pass;
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", (i === 1) === stateful); });
    [].forEach.call($("packets").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("swap").setAttribute("aria-pressed", swapped);
    $("wire").textContent = end(p.from) + " → " + end(p.to);
    $("guard").innerHTML = shown.list.map(function (r, i) {
      var number = r.known ? "book" : r === REST ? "last" : stateful ? i : i + 1;
      return '<li class="' + (i < shown.hit ? "past" : i === shown.hit ? "now" : "") + '"><b>' + number + "</b><span>" + r.from + "</span><span>" + (r.to && !r.known ? "→ " : "") + r.to + "</span><em>" + (r.pass ? "Pass" : "Drop") + "</em></li>";
    }).join("");
    $("known").textContent = stateful ? "The book: " + (known.length ? known.map(function (k) { return k.join(" ↔ "); }).join(", ") : "empty") : "This firewall remembers nothing.";
    $("status").textContent = message();
    $("opcost").textContent = pass ? "passed" : "dropped";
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
    { name: "Direct", asks: ["News site"] },
    { name: "Forward proxy", asks: ["News site", "Game site"] },
    { name: "Reverse proxy", asks: ["My account", "Picture"] }
  ];
  var mode = 0, ask = 0, turn = 0, cached = false;
  function $(id) { return document.getElementById(id); }
  function box(cls, title, line, small) { return '<li class="' + cls + '"><h4>' + title + "</h4><p>" + line + "</p><small>" + small + "</small></li>"; }

  function send() {
    var boxes, say;
    if (mode === 0) {
      boxes = [box("now", "Rina", RINA, "Sees: " + REVERSE), box("rest", "Nobody in between", "—", "only routers"), box("now", "News server", REVERSE, "Sees: " + RINA)];
      say = "The two talk directly, so each knows the other’s address.";
    } else if (mode === 1) {
      var ok = ask === 0;
      boxes = [box("now", "Rina", RINA, "Talks to the proxy"), box("now", "Forward proxy", FORWARD, ok ? "The rules allow it, pass" : "Not in the rules, it ends here"), box(ok ? "now" : "rest", ok ? "News server" : "Game server", ok ? REVERSE : "—", ok ? "Sees: " + FORWARD : "Does not know anyone asked")];
      say = ok ? "The server knows only the proxy’s address. It does not know who Rina is, unless the proxy itself says so." : "The proxy itself said “no”. The request never even left the office.";
    } else {
      var hit = ask === 1 && cached, n = turn % 3 + 1;
      boxes = [box("now", "Rina", RINA, "Sees: " + REVERSE), box("now", "Reverse proxy", REVERSE, hit ? "Gave it from its own cache" : "Sent to server " + n + ""), box(hit ? "rest" : "now", hit ? "Server 1, 2, 3" : "Server " + n, hit ? "—" : "10.0.0." + (10 + n), hit ? "Had nothing to do" : "Sees only the proxy")];
      say = hit ? "The picture was fetched once before, and it is the same for everyone. So the server did not have to be woken again."
        : ask === 1 ? "The first time, so it had to come from the server. The proxy kept a copy. Ask again and see."
        : "Each person’s account is different, so it is not cached. Each time one of the servers does the work, in turn. Rina does not even know how many servers there are.";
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
