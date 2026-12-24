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
    '<text class="say" x="440" y="52">Pop order</text><g id="popped"></g><g id="items"></g>' +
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
    if (v === null || v < 0) return draw("Give a number from 0 to 99 as the value.");
    if (items.length === ROOM) return draw("The stack is full, no room left. This is called stack overflow. Pop one first.");
    add(v).classList.add("found");
    idea = (idea + 1) % IDEAS.length;
    $("value").value = IDEAS[idea];          // a fresh number, so Push can be pressed again and again
    draw(v + " is now on top. Nobody below was touched.", "O(1)");
  });
  $("pop").addEventListener("click", function () {
    unmark();
    if (!items.length) return draw("The stack is empty, nothing to take. This is called stack underflow.");
    var out = items.pop();
    out.classList.add("found", "gone");
    move(out, 14);
    setTimeout(function () { out.remove(); }, 450);
    popped.push(out.value);
    draw(out.value + " came out. " + (items.length ? "Now the top is " + items[items.length - 1].value + "." : "The stack is empty now."), "O(1)");
  });
  $("peek").addEventListener("click", function () {
    unmark();
    if (!items.length) return draw("The stack is empty, nothing to look at.");
    var top = items[items.length - 1];
    top.classList.add("found");
    draw("On top is " + top.value + ". We only looked. Items still on the stack: " + bn(items.length) + ".", "O(1)");
  });
  function reset() {
    items.forEach(function (g) { g.remove(); });
    items = []; popped = []; idea = 0;
    $("value").value = IDEAS[0];
    START.forEach(add);
    draw("Press Push, Pop or Peek.");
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
    $("pile").innerHTML = "<em>Stack</em>" + (stack.length ? stack.map(function (ch) { return "<span>" + ch + "</span>"; }).join("") : "empty");
    $("verdict").textContent = message;
    $("next").textContent = done ? "Watch again" : at < 0 ? "Start" : "Next";
  }
  function start(example) {
    text = example; at = -1; stack = []; done = false;
    [].forEach.call($("picks").children, function (b) { b.setAttribute("aria-pressed", b.textContent === text); });
    draw("The right end of the stack is the top.");
  }
  function step() {
    if (done) return start(text);
    do at++; while (at < text.length && OPEN.indexOf(text[at]) < 0 && !PAIR[text[at]]);   // skips letters and signs
    if (at === text.length) {
      done = true;
      return draw(stack.length ? "The text is over, but " + stack.join(" ") + " is still on the stack. It was never closed, so this is wrong."
        : "The text is over and the stack is empty. All the brackets match.");
    }
    var ch = text[at];
    if (!PAIR[ch]) { stack.push(ch); return draw(ch + " is an open bracket, so push."); }
    if (!stack.length) { done = true; return draw(ch + " closes, but the stack is empty. It has no partner, so this is wrong."); }
    var top = stack.pop();
    if (top === PAIR[ch]) return draw(ch + " is a closing bracket, so pop. Off comes " + top + ", and the pair matches.");
    done = true;
    draw(ch + " is a closing bracket, so pop. But off comes " + top + ", and the pair does not match, so this is wrong.");
  }
  $("picks").innerHTML = EXAMPLES.map(function (e) { return '<button type="button">' + e + "</button>"; }).join("");
  $("picks").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) start(b.textContent);
  });
  $("next").addEventListener("click", step);
  start(EXAMPLES[0]);
})();
