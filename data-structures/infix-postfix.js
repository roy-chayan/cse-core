/* The two visuals of the Infix and Postfix lesson: turning infix into postfix, and working out the value of a postfix. */

/* ---------- infix to postfix ---------- */
(function () {
  var EXAMPLES = ["12/(7-3)+2", "a+(b-c)*d", "8-3-2", "2^3^2", "(a+b)*(c-d)"], STEP_MS = 1100, bn = Lesson.bn, list;
  var POWER = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
  function $(id) { return document.getElementById(id); }

  // Splits the text into numbers, letters and signs. Gives back { tokens } or { wrong: what to fix }.
  function read(text) {
    text = text.replace(/\s+(?=\D|$)/g, "").replace(/(\D)\s+/g, "$1").replace(/×/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-");
    if (!text) return { wrong: "একটি হিসাব লিখুন, যেমন 12/(7-3)+2।" };
    var odd = text.match(/[^0-9a-zA-Z+\-*\/^()]/);
    if (odd) return { wrong: odd[0] === " " ? "দুটি সংখ্যার মাঝে একটি চিহ্ন লাগবে।" : "“" + odd[0] + "” এখানে চলে না। সংখ্যা, ইংরেজি অক্ষর, + - * / ^ আর ( ) লিখুন।" };
    var tokens = text.match(/\d+|[a-zA-Z]|[+\-*\/^()]/g), open = 0, value = true;   // value: a number or ( must come next
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i], sign = t in POWER;
      if (value && (sign || t === ")")) return { wrong: "“" + t + "”-এর আগে একটি সংখ্যা বা অক্ষর লাগবে।" };
      if (!value && !sign && t !== ")") return { wrong: "“" + t + "”-এর আগে একটি চিহ্ন লাগবে।" };
      if (t === "(") open++;
      else if (t === ")") { if (--open < 0) return { wrong: "একটি ) বেশি আছে, এর জোড়া ( নেই।" }; }
      else value = sign;
    }
    if (value) return { wrong: "শেষে একটি সংখ্যা বা অক্ষর লাগবে।" };
    return open ? { wrong: "একটি ( বন্ধ হয়নি।" } : { tokens: tokens };
  }

  function frames(tokens) {
    var stack = [], answer = [], out = [];
    // moved: how many signs or numbers at the end of the answer are new. fresh: the top of the stack is new.
    function show(at, text, moved, fresh) { out.push({ tokens: tokens, at: at, stack: stack.slice(), answer: answer.slice(), text: text, moved: moved, fresh: fresh }); }
    show(-1, "বাঁ থেকে ডানে পড়া শুরু হবে।", 0, false);
    tokens.forEach(function (t, i) {
      if (t === "(") { stack.push(t); return show(i, "খোলা bracket, তাই push।", 0, true); }
      if (t === ")") {
        while (stack[stack.length - 1] !== "(") {
          answer.push(stack.pop());
          show(i, "বন্ধ bracket। ( না পাওয়া পর্যন্ত তুলতে হবে, উঠল " + answer[answer.length - 1] + "।", 1, false);
        }
        stack.pop();
        return show(i, "( পাওয়া গেল। Bracket দুটিই বাদ, উত্তরে যায় না।", 0, false);
      }
      if (!(t in POWER)) { answer.push(t); return show(i, t + " চিহ্ন নয়, তাই সরাসরি উত্তরে।", 1, false); }
      for (var top = stack[stack.length - 1]; top in POWER && (POWER[top] > POWER[t] || (POWER[top] === POWER[t] && t !== "^")); top = stack[stack.length - 1]) {
        answer.push(stack.pop());
        show(i, t + " এসেছে। Top-এর " + top + "-এর জোর " + (POWER[top] > POWER[t] ? "বেশি" : "সমান") + ", তাই " + top + " আগে উত্তরে গেল।", 1, false);
      }
      stack.push(t);
      show(i, top === undefined ? "Stack ফাঁকা, তাই " + t + " push।"
        : top === "(" ? "Top-এ খোলা bracket, তার নিচে নামা যাবে না। " + t + " push।"
        : POWER[top] === POWER[t] ? "Top-এও ^, জোর সমান। কিন্তু ^ ডান দিক থেকে হিসাব হয়, তাই না তুলেই push।"
        : "Top-এর " + top + "-এর জোর কম, সে অপেক্ষা করুক। " + t + " push।", 0, true);
    });
    while (stack.length) { answer.push(stack.pop()); show(tokens.length, "লেখা শেষ। Stack-এর " + answer[answer.length - 1] + " উত্তরে গেল।", 1, false); }
    show(tokens.length, "শেষ। Postfix: " + answer.join(" "), 0, false);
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
    $("pile").innerHTML = "<em>Stack</em>" + (stack.length ? stack.map(function (n, i) { return '<span class="' + (fresh && i === stack.length - 1 ? "now" : "") + '">' + n + "</span>"; }).join("") : "ফাঁকা");
    $("verdict").textContent = message;
    $("calc").textContent = done ? "আবার দেখুন" : at < 0 ? "শুরু করুন" : "পরের ধাপ";
  }
  function start(example) {
    text = example; tokens = text.split(" "); at = -1; stack = []; done = false;
    [].forEach.call($("picks").children, function (b) { b.setAttribute("aria-pressed", b.textContent === text); });
    draw("Stack-এর ডান দিকটি top।");
  }
  function step() {
    if (done) return start(text);
    at++;
    if (at === tokens.length) { done = true; return draw("লেখা শেষ, stack-এ একটিই সংখ্যা। উত্তর " + stack[0] + "।", true); }
    var t = tokens[at];
    if (!(t in WORK)) { stack.push(Number(t)); return draw(t + " সংখ্যা, তাই push।", true); }
    if (stack.length < 2) { done = true; return draw(t + "-এর জন্য দুটি সংখ্যা লাগে, stack-এ আছে একটি। তাই এটি ঠিক postfix নয়।"); }
    var right = stack.pop(), left = stack.pop(), value = WORK[t](left, right);
    stack.push(value);
    draw("আগে উঠল " + right + ", পরে " + left + "। হিসাব " + left + " " + t + " " + right + " = " + value + ", push।", true);
  }
  $("picks").innerHTML = EXAMPLES.map(function (e) { return '<button type="button">' + e + "</button>"; }).join("");
  $("picks").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) start(b.textContent);
  });
  $("calc").addEventListener("click", step);
  start(EXAMPLES[0]);
})();
