/* The two visuals of the Stack lesson: a stack you can push to and pop from, and the bracket checker. */

/* ---------- push, pop, peek ---------- */
(function () {
  var START = [42, 17, 68], IDEAS = [25, 33, 51, 8, 74, 19], ROOM = 6;
  var bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), items = [], popped = [], idea = 0;

  svg.innerHTML =
    '<path class="box" d="M34 36V304H206V36"/>' +
    '<g class="label" id="topmark"><path class="link" d="M262 0H222" marker-end="url(#tip)"/><text x="288" y="7">top</text></g>' +
    '<text class="say" x="440" y="52">Pop-এর ক্রম</text><g id="popped"></g><g id="items"></g>' +
    '<defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8z"/></marker></defs>';

  function y(i) { return 278 - i * 44; }
  function move(el, py) { el.style.transform = "translate(120px," + py + "px)"; }
  function add(value) {
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "item gone");
    g.innerHTML = '<rect x="-76" y="-20" width="152" height="40"/><text y="8">' + value + "</text>";
    g.value = value;
    move(g, 14);
    $("items").appendChild(g);
    g.getBoundingClientRect();               // lets the browser draw it above first, so it drops in
    g.classList.remove("gone");
    move(g, y(items.length));
    items.push(g);
    return g;
  }
  function draw(text, price) {
    var mark = $("topmark");
    mark.classList.toggle("off", !items.length);
    if (items.length) mark.style.transform = "translate(0," + y(items.length - 1) + "px)";
    $("popped").innerHTML = popped.slice(-6).map(function (v, i) { return '<text x="440" y="' + (90 + i * 34) + '">' + v + "</text>"; }).join("");
    $("status").textContent = text;
    $("opcost").textContent = price || "–";
  }
  function unmark() { items.forEach(function (g) { g.classList.remove("found"); }); }

  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    unmark();
    var v = Lesson.number("value");
    if (v === null || v < 0) return draw("Value হিসেবে 0 থেকে 99-এর একটি সংখ্যা দিন।");
    if (items.length === ROOM) return draw("Stack ভরে গেছে, আর জায়গা নেই। একে বলে stack overflow। আগে একটি pop করুন।");
    add(v).classList.add("found");
    idea = (idea + 1) % IDEAS.length;
    $("value").value = IDEAS[idea];          // a fresh number, so Push can be pressed again and again
    draw(v + " এখন top-এ। নিচের কাউকে ছুঁতে হয়নি।", "O(1)");
  });
  $("pop").addEventListener("click", function () {
    unmark();
    if (!items.length) return draw("Stack ফাঁকা, তোলার কিছু নেই। একে বলে stack underflow।");
    var out = items.pop();
    out.classList.add("found", "gone");
    move(out, 14);
    setTimeout(function () { out.remove(); }, 450);
    popped.push(out.value);
    draw(out.value + " বের হলো। " + (items.length ? "এখন top-এ " + items[items.length - 1].value + "।" : "Stack এখন ফাঁকা।"), "O(1)");
  });
  $("peek").addEventListener("click", function () {
    unmark();
    if (!items.length) return draw("Stack ফাঁকা, দেখার কিছু নেই।");
    var top = items[items.length - 1];
    top.classList.add("found");
    draw("Top-এ আছে " + top.value + "। শুধু দেখা হলো, stack-এ আগের মতোই " + bn(items.length) + "টি item।", "O(1)");
  });
  function reset() {
    items.forEach(function (g) { g.remove(); });
    items = []; popped = []; idea = 0;
    $("value").value = IDEAS[0];
    START.forEach(add);
    draw("Push, Pop বা Peek চাপুন।");
  }
  $("reset").addEventListener("click", reset);
  reset();
})();

/* ---------- matching brackets ---------- */
(function () {
  var EXAMPLES = ["{[(x)]}", "(a+b)*[c]", "(a+b]", "((x)", "x)"];
  var PAIR = { ")": "(", "]": "[", "}": "{" }, OPEN = "([{";
  function $(id) { return document.getElementById(id); }
  var text, at, stack, done;

  function draw(message) {
    $("chars").innerHTML = text.split("").map(function (ch, i) {
      return '<span class="' + (i === at ? "now" : i < at ? "seen" : "") + '">' + ch + "</span>";
    }).join("");
    $("pile").innerHTML = "<em>Stack</em>" + (stack.length ? stack.map(function (ch) { return "<span>" + ch + "</span>"; }).join("") : "ফাঁকা");
    $("verdict").textContent = message;
    $("next").textContent = done ? "আবার দেখুন" : at < 0 ? "শুরু করুন" : "পরের ধাপ";
  }
  function start(example) {
    text = example; at = -1; stack = []; done = false;
    [].forEach.call($("picks").children, function (b) { b.setAttribute("aria-pressed", b.textContent === text); });
    draw("Stack-এর ডান দিকটি top।");
  }
  function step() {
    if (done) return start(text);
    do at++; while (at < text.length && OPEN.indexOf(text[at]) < 0 && !PAIR[text[at]]);   // skips letters and signs
    if (at === text.length) {
      done = true;
      return draw(stack.length ? "লেখা শেষ, কিন্তু stack-এ " + stack.join(" ") + " রয়ে গেছে। মানে এটি বন্ধ হয়নি, তাই ভুল।"
        : "লেখা শেষ, stack-ও ফাঁকা। সব bracket ঠিকঠাক মিলেছে।");
    }
    var ch = text[at];
    if (!PAIR[ch]) { stack.push(ch); return draw(ch + " খোলা bracket, তাই push।"); }
    if (!stack.length) { done = true; return draw(ch + " বন্ধ হচ্ছে, কিন্তু stack ফাঁকা। এর কোনো জোড়া নেই, তাই ভুল।"); }
    var top = stack.pop();
    if (top === PAIR[ch]) return draw(ch + " বন্ধ bracket, তাই pop। উঠে এল " + top + ", জোড়া মিলেছে।");
    done = true;
    draw(ch + " বন্ধ bracket, তাই pop। কিন্তু উঠে এল " + top + ", জোড়া মেলেনি, তাই ভুল।");
  }
  $("picks").innerHTML = EXAMPLES.map(function (e) { return '<button type="button">' + e + "</button>"; }).join("");
  $("picks").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) start(b.textContent);
  });
  $("next").addEventListener("click", step);
  start(EXAMPLES[0]);
})();
