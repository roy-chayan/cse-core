/* The two visuals of the Use-case Diagram lesson: an online shop drawn step by step, and choosing between include and extend. */

/* ---------- the shapes both visuals use ---------- */
var UML = (function () {
  // Two arrow heads for one drawing: the usual colour and the marked one.
  function heads(id) {
    return "<defs>" + ["", "-now"].map(function (kind) {
      return '<marker id="' + id + kind + '" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto"><path class="head' + kind + '" d="M1 1l9 5-9 5"/></marker>';
    }).join("") + "</defs>";
  }
  // The point where a line towards (x, y) leaves the oval.
  function edge(o, x, y) {
    var dx = x - o.x, dy = y - o.y, k = 1 / Math.hypot(dx / o.rx, dy / o.ry);
    return [Math.round(o.x + dx * k), Math.round(o.y + dy * k)];
  }
  function text(x, y, lines, cls) {
    return lines.map(function (l, i) { return '<text class="' + (cls || "") + '" x="' + x + '" y="' + (y + 6 + (i - (lines.length - 1) / 2) * 21) + '">' + l + "</text>"; }).join("");
  }
  return {
    heads: heads, text: text, edge: edge,
    oval: function (o) { return '<ellipse cx="' + o.x + '" cy="' + o.y + '" rx="' + o.rx + '" ry="' + o.ry + '"/>' + text(o.x, o.y, o.name); },
    person: function (x, y, name) {
      return '<circle cx="' + x + '" cy="' + (y - 38) + '" r="10"/><path d="M' + x + " " + (y - 28) + "v26M" + (x - 16) + " " + (y - 18) + "h32M" + x + " " + (y - 2) + "l-13 20M" + x + " " + (y - 2) + 'l13 20"/>' + text(x, y + 28 + 10.5 * name.length, name, "who");
    },
    // A dashed arrow with its word in the middle.
    arrow: function (a, b, word, id) {
      var p = edge(a, b.x, b.y), q = edge(b, a.x, a.y), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
      return '<path class="dash" marker-end="url(#' + id + ')" d="M' + p.join(" ") + "L" + q.join(" ") + '"/><rect class="under" x="' + (x - 33) + '" y="' + (y - 24) + '" width="66" height="19"/><text class="word" x="' + x + '" y="' + (y - 9) + '">«' + word + "»</text>";
    }
  };
})();

/* ---------- the online shop, step by step ---------- */
(function () {
  var STEP_MS = 2600, bn = Lesson.bn, svg = document.getElementById("uml");
  function $(id) { return document.getElementById(id); }
  function oval(x, y, name) { return { x: x, y: y, rx: 54, ry: 31, name: name }; }
  var search = oval(148, 88, ["Search", "product"]), cart = oval(148, 170, ["Add to", "cart"]), order = oval(148, 278, ["Place", "order"]), track = oval(148, 440, ["Track", "order"]),
    login = oval(340, 170, ["Log in"]), pay = oval(340, 278, ["Make", "payment"]), coupon = oval(340, 372, ["Apply", "coupon"]), ship = oval(340, 448, ["Ship", "order"]);
  // Lines end at the near tip of the oval, so they never run through another oval.
  function line(x, y, o) { return '<path d="M' + x + " " + y + "L" + (x < o.x ? o.x - o.rx : o.x + o.rx) + " " + o.y + '"/>'; }

  // [step it appears in, its shapes]
  var PARTS = [
    [0, '<rect class="border" x="82" y="10" width="318" height="482"/>' + UML.text(241, 32, ["Online shop"], "name")],
    [1, UML.person(34, 270, ["Customer"])], [1, UML.person(440, 278, ["Payment", "gateway"])], [1, UML.person(440, 424, ["Shop", "staff"])],
    [2, [search, cart, order, track].map(UML.oval).join("")],
    [3, [search, cart, order, track].map(function (o) { return line(66, 256, o); }).join("")],
    [4, [login, pay].map(UML.oval).join("") + UML.arrow(order, login, "include", "uml-tip") + UML.arrow(order, pay, "include", "uml-tip")],
    [5, UML.oval(coupon) + UML.arrow(coupon, order, "extend", "uml-tip")],
    [6, line(420, 262, pay) + UML.oval(ship) + line(420, 418, ship)]
  ];
  var TEXTS = [
    "First the boundary. The name of our software at the top, everything else is inside or outside it.",
    "Now everyone outside. The main actors on the left. The payment gateway is not a person, but still an actor, because it is outside our system.",
    "What does the Customer want to do? Four goals, each named with a verb.",
    "Join the Customer to these jobs. Only lines, not arrows.",
    "Placing an order needs login and payment every time, so include. The arrows go from Place order to them.",
    "Sometimes there is a coupon and sometimes not, so extend. The arrow goes the other way, from the coupon to Place order.",
    "Last, the two on the right. The payment gateway takes the money, and the staff ship the product.",
    "Done. Every actor has work, and every job is reached by somebody."
  ];
  svg.innerHTML = UML.heads("uml-tip") + PARTS.map(function (p) { return "<g>" + p[1] + "</g>"; }).join("");
  var groups = [].slice.call(svg.children).slice(1);
  Lesson.stepper(STEP_MS, function (at) {
    groups.forEach(function (g, i) {
      var now = PARTS[i][0] === at;
      g.setAttribute("class", now ? "now" : PARTS[i][0] > at ? "later" : "");
      g.querySelectorAll(".dash").forEach(function (d) { d.setAttribute("marker-end", "url(#uml-tip" + (now ? "-now" : "") + ")"); });
    });
    $("status").textContent = TEXTS[at];
    $("opcost").textContent = bn(at + 1) + " / " + bn(TEXTS.length);
  })(TEXTS.map(function (t, i) { return i; }));
})();

/* ---------- include or extend ---------- */
(function () {
  // The situation, the first job, the second job, the right answer, and why.
  var CASES = [
    ["To take money from an ATM you must give the PIN every time.", ["Take money"], ["Check PIN"], "include", "Without the PIN, taking money never gets finished. The arrow goes from taking money to checking the PIN."],
    ["After taking money from an ATM, a person can print a receipt if they want.", ["Take money"], ["Print receipt"], "extend", "Taking money is finished even without a receipt. So this is extra, and the arrow goes from the receipt to taking money."],
    ["Library members borrow books, and also send requests for new books.", ["Borrow book"], ["Request book"], "none", "Two separate goals, neither is part of the other. Each has its own line to the member."],
    ["Before a book is lent, the membership’s end date must be checked.", ["Borrow book"], ["Check membership"], "include", "No book is given without checking it, so it is needed every time. The arrow goes to checking the membership."],
    ["If a book is returned late, a fine must be paid.", ["Return book"], ["Pay fine"], "extend", "There is no fine if you return it in time. It happens only when the condition is met, so extend. The arrow goes to returning the book."],
    ["After buying a train ticket, a person can also order food.", ["Buy ticket"], ["Order food"], "extend", "Buying the ticket is finished even without food. The arrow goes from the food to buying the ticket."]
  ];
  var at = 0, picked = null;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CASES[at], right = picked === c[3], a = { x: 92, y: 48, rx: 86, ry: 34, name: c[1] }, b = { x: 388, y: 48, rx: 86, ry: 34, name: c[2] };
    $("case").textContent = c[0];
    $("pair").innerHTML = UML.heads("pair-tip") + UML.oval(a) + UML.oval(b) +
      (right && c[3] === "include" ? UML.arrow(a, b, "include", "pair-tip") : right && c[3] === "extend" ? UML.arrow(b, a, "extend", "pair-tip") : "");
    document.querySelectorAll("#kinds button").forEach(function (k) { k.setAttribute("aria-pressed", k.dataset.v === picked); });
    $("verdict").textContent = picked === null ? "Without the second, does the first get finished?"
      : right ? "Right. " + c[4]
      : c[3] === "include" ? "Think again. Can the first job ever be finished without the second?"
      : c[3] === "extend" ? "Think again. Does the second happen every time, or only sometimes?"
      : "Think again. While doing one, does the other come up at all?";
  }
  $("kinds").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { picked = b.dataset.v; draw(); }
  });
  $("more").addEventListener("click", function () { at = (at + 1) % CASES.length; picked = null; draw(); });
  draw();
})();
