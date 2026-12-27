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
    "প্রথমে সীমানা। আমাদের software-এর নাম ওপরে, বাকি সব এর ভেতরে বা বাইরে।",
    "এবার বাইরের সবাই। প্রধান actor বাঁয়ে। Payment gateway মানুষ নয়, তবু actor, কারণ সেটি আমাদের system-এর বাইরে।",
    "Customer কী কী করতে চায়? চারটি লক্ষ্য, প্রতিটির নামে একটি ক্রিয়া।",
    "Customer-এর সঙ্গে তার কাজগুলো জুড়ে দিন। শুধু দাগ, তির নয়।",
    "Order দিতে login আর payment প্রতিবারই লাগে, তাই include। তির Place order থেকে তাদের দিকে।",
    "Coupon কখনো থাকে, কখনো থাকে না, তাই extend। তির উল্টো দিকে, coupon থেকে Place order-এ।",
    "শেষে ডানের দুজন। Payment gateway টাকা নেয়, আর কর্মী পণ্য পাঠায়।",
    "শেষ। প্রতিটি actor-এর কাজ আছে, আর প্রতিটি কাজে কেউ না কেউ পৌঁছায়।"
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
    ["ATM থেকে টাকা তুলতে গেলে প্রতিবার PIN দিতে হয়।", ["টাকা তোলা"], ["PIN যাচাই"], "include", "PIN ছাড়া টাকা তোলা শেষই হয় না। তির টাকা তোলা থেকে PIN যাচাইয়ের দিকে।"],
    ["ATM থেকে টাকা তোলার পর কেউ চাইলে রসিদ ছাপাতে পারে।", ["টাকা তোলা"], ["রসিদ ছাপানো"], "extend", "রসিদ না নিলেও টাকা তোলা শেষ। তাই এটি বাড়তি, তির রসিদ থেকে টাকা তোলার দিকে।"],
    ["Library-র সদস্যরা বই ধার নেয়, আবার নতুন বইয়ের অনুরোধও পাঠায়।", ["বই ধার নেওয়া"], ["বইয়ের অনুরোধ"], "none", "দুটি আলাদা লক্ষ্য, কোনোটি অন্যটির অংশ নয়। সদস্যের সঙ্গে দুটিরই আলাদা দাগ হবে।"],
    ["বই ধার দেওয়ার আগে সদস্যপদের মেয়াদ দেখতেই হয়।", ["বই ধার নেওয়া"], ["মেয়াদ যাচাই"], "include", "মেয়াদ না দেখে বই দেওয়া হয় না, প্রতিবারই লাগে। তির মেয়াদ যাচাইয়ের দিকে।"],
    ["বই দেরিতে ফেরত দিলে জরিমানা দিতে হয়।", ["বই ফেরত"], ["জরিমানা দেওয়া"], "extend", "সময়মতো ফেরত দিলে জরিমানা নেই। শর্ত মিললে তবেই হয়, তাই extend। তির বই ফেরতের দিকে।"],
    ["Train-এর টিকিট কাটার পর কেউ খাবারও order করতে পারে।", ["টিকিট কাটা"], ["খাবার order"], "extend", "খাবার ছাড়াও টিকিট কাটা শেষ। তির খাবার থেকে টিকিট কাটার দিকে।"]
  ];
  var at = 0, picked = null;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CASES[at], right = picked === c[3], a = { x: 92, y: 48, rx: 86, ry: 34, name: c[1] }, b = { x: 388, y: 48, rx: 86, ry: 34, name: c[2] };
    $("case").textContent = c[0];
    $("pair").innerHTML = UML.heads("pair-tip") + UML.oval(a) + UML.oval(b) +
      (right && c[3] === "include" ? UML.arrow(a, b, "include", "pair-tip") : right && c[3] === "extend" ? UML.arrow(b, a, "extend", "pair-tip") : "");
    document.querySelectorAll("#kinds button").forEach(function (k) { k.setAttribute("aria-pressed", k.dataset.v === picked); });
    $("verdict").textContent = picked === null ? "দ্বিতীয়টি বাদ দিলে প্রথমটি কি শেষ হয়?"
      : right ? "ঠিক। " + c[4]
      : c[3] === "include" ? "আবার ভাবুন। দ্বিতীয়টি ছাড়া প্রথম কাজটি কি একবারও শেষ করা যায়?"
      : c[3] === "extend" ? "আবার ভাবুন। দ্বিতীয়টি কি প্রতিবার হয়, নাকি শুধু কখনো কখনো?"
      : "আবার ভাবুন। একটি করতে গিয়ে কি অন্যটির কথা আসেই?";
  }
  $("kinds").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { picked = b.dataset.v; draw(); }
  });
  $("more").addEventListener("click", function () { at = (at + 1) % CASES.length; picked = null; draw(); });
  draw();
})();
