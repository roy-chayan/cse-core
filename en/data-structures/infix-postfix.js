/* The two visuals of the Infix and Postfix lesson: turning infix into postfix, and working out the value of a postfix. */

/* ---------- infix to postfix ---------- */
(function () {
  var EXAMPLES = ["12/(7-3)+2", "a+(b-c)*d", "8-3-2", "2^3^2", "(a+b)*(c-d)"], STEP_MS = 1100, bn = Lesson.bn, list;
  var POWER = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
  function $(id) { return document.getElementById(id); }

  // Splits the text into numbers, letters and signs. Gives back { tokens } or { wrong: what to fix }.
  function read(text) {
    text = text.replace(/\s+(?=\D|$)/g, "").replace(/(\D)\s+/g, "$1").replace(/×/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-");
    if (!text) return { wrong: "Write a sum, such as 12/(7-3)+2." };
    var odd = text.match(/[^0-9a-zA-Z+\-*\/^()]/);
    if (odd) return { wrong: odd[0] === " " ? "There must be a sign between two numbers." : "“" + odd[0] + "” does not work here. Use numbers, English letters, + - * / ^ and ( )." };
    var tokens = text.match(/\d+|[a-zA-Z]|[+\-*\/^()]/g), open = 0, value = true;   // value: a number or ( must come next
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i], sign = t in POWER;
      if (value && (sign || t === ")")) return { wrong: "“" + t + "” needs a number or letter before it." };
      if (!value && !sign && t !== ")") return { wrong: "“" + t + "” needs a sign before it." };
      if (t === "(") open++;
      else if (t === ")") { if (--open < 0) return { wrong: "There is one ) too many. It has no partner (." }; }
      else value = sign;
    }
    if (value) return { wrong: "There must be a number or letter at the end." };
    return open ? { wrong: "One ( is not closed." } : { tokens: tokens };
  }

  function frames(tokens) {
    var stack = [], answer = [], out = [];
    // moved: how many signs or numbers at the end of the answer are new. fresh: the top of the stack is new.
    function show(at, text, moved, fresh) { out.push({ tokens: tokens, at: at, stack: stack.slice(), answer: answer.slice(), text: text, moved: moved, fresh: fresh }); }
    show(-1, "Reading will begin, from left to right.", 0, false);
    tokens.forEach(function (t, i) {
      if (t === "(") { stack.push(t); return show(i, "An open bracket, so push.", 0, true); }
      if (t === ")") {
        while (stack[stack.length - 1] !== "(") {
          answer.push(stack.pop());
          show(i, "A closing bracket. Keep popping until ( is found. Off comes " + answer[answer.length - 1] + ".", 1, false);
        }
        stack.pop();
        return show(i, "Found the (. Both brackets are dropped, they do not go into the answer.", 0, false);
      }
      if (!(t in POWER)) { answer.push(t); return show(i, t + " is not a sign, so it goes straight into the answer.", 1, false); }
      for (var top = stack[stack.length - 1]; top in POWER && (POWER[top] > POWER[t] || (POWER[top] === POWER[t] && t !== "^")); top = stack[stack.length - 1]) {
        answer.push(stack.pop());
        show(i, t + " has come. On top, " + top + " is " + (POWER[top] > POWER[t] ? "stronger" : "equally strong") + ", so " + top + " goes into the answer first.", 1, false);
      }
      stack.push(t);
      show(i, top === undefined ? "The stack is empty, so " + t + " push."
        : top === "(" ? "An open bracket is on top, and we cannot go below it. So " + t + " push."
        : POWER[top] === POWER[t] ? "^ is on top too, equally strong. But ^ is worked out from the right, so push without popping."
        : "On top, " + top + " is weaker, let it wait. So " + t + " push.", 0, true);
    });
    while (stack.length) { answer.push(stack.pop()); show(tokens.length, "The text is over. From the stack, " + answer[answer.length - 1] + " goes into the answer.", 1, false); }
    show(tokens.length, "Done. Postfix: " + answer.join(" "), 0, false);
    return out;
  }
  function row(id, items, mark) { $(id).innerHTML = items.map(function (t, i) { return '<span class="' + mark(i) + '">' + t + "</span>"; }).join(""); }
  var play = Lesson.stepper(STEP_MS, function (f) {
    row("tokens", f.tokens, function (i) { return i === f.at ? "now" : i < f.at ? "past" : ""; });
    row("signs", f.stack, function (i) { return f.fresh && i === f.stack.length - 1 ? "now" : ""; });
    row("answer", f.answer, function (i) { return i >= f.answer.length - f.moved ? "now" : ""; });
    $("status").textContent = f.text;
    $("opcost").textContent = bn(Math.min(f.at + 1, f.tokens.length)) + " / " + bn(f.tokens.length);
  });
  function load() {
    var text = $("infix").value, r = read(text);
    document.querySelectorAll("#presets button").forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === text); });
    if (r.wrong) {
      if (list) play(list);                  // stops it if it was running
      ["go", "back", "next", "reset"].forEach(function (id) { $(id).disabled = true; });
      $("status").textContent = r.wrong;
      return;
    }
    $("go").disabled = $("reset").disabled = false;
    list = frames(r.tokens);
    play(list);
  }
  $("presets").innerHTML = EXAMPLES.map(function (e) { return '<button type="button">' + e + "</button>"; }).join("");
  $("presets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { $("infix").value = b.textContent; load(); }
  });
  $("infix").addEventListener("input", load);
  load();
})();

/* ---------- the value of a postfix ---------- */
(function () {
  var EXAMPLES = ["12 7 3 - / 2 +", "8 3 - 2 -", "2 3 2 ^ ^", "5 + 2"];
  var WORK = {
    "+": function (a, b) { return a + b; }, "-": function (a, b) { return a - b; }, "*": function (a, b) { return a * b; },
    "/": function (a, b) { return a / b; }, "^": Math.pow
  };
  function $(id) { return document.getElementById(id); }
  var text, tokens, at, stack, done;

  function draw(message, fresh) {
    $("chars").innerHTML = tokens.map(function (t, i) { return '<span class="' + (i === at ? "now" : i < at ? "seen" : "") + '">' + t + "</span>"; }).join("");
    $("pile").innerHTML = "<em>Stack</em>" + (stack.length ? stack.map(function (n, i) { return '<span class="' + (fresh && i === stack.length - 1 ? "now" : "") + '">' + n + "</span>"; }).join("") : "empty");
    $("verdict").textContent = message;
    $("calc").textContent = done ? "Watch again" : at < 0 ? "Start" : "Next";
  }
  function start(example) {
    text = example; tokens = text.split(" "); at = -1; stack = []; done = false;
    [].forEach.call($("picks").children, function (b) { b.setAttribute("aria-pressed", b.textContent === text); });
    draw("The right end of the stack is the top.");
  }
  function step() {
    if (done) return start(text);
    at++;
    if (at === tokens.length) { done = true; return draw("The text is over and one number is on the stack. The answer is " + stack[0] + ".", true); }
    var t = tokens[at];
    if (!(t in WORK)) { stack.push(Number(t)); return draw(t + " is a number, so push.", true); }
    if (stack.length < 2) { done = true; return draw(t + " needs two numbers, but the stack does not have two. So this is not a proper postfix."); }
    var right = stack.pop(), left = stack.pop(), value = WORK[t](left, right);
    stack.push(value);
    draw("First off: " + right + ", then " + left + ". The sum is " + left + " " + t + " " + right + " = " + value + ", push.", true);
  }
  $("picks").innerHTML = EXAMPLES.map(function (e) { return '<button type="button">' + e + "</button>"; }).join("");
  $("picks").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) start(b.textContent);
  });
  $("calc").addEventListener("click", step);
  start(EXAMPLES[0]);
})();
