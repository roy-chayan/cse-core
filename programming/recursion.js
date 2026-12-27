/* The two visuals of the Recursion lesson: calls piling up and coming back, and the Tower of Hanoi. */

/* ---------- calls piling up ---------- */
(function () {
  // Each program is played in JavaScript. step(line, calls from the bottom up, what happened, { out, back })
  // A call is { name, vars, waits } or, when it is about to leave, { name, vars, gives }.
  function chain(name, param, list, stop, wait) {
    // factorial and list sum have the same shape: down to the base case, then back up with answers
    return function (step) {
      var open = [], answer;
      list.forEach(function (x, i) {
        var last = i === list.length - 1, me = { name: name + "(" + x.show + ")", vars: param + " = " + x.show };
        open = open.concat(me);
        step(2, open, last ? stop : "থামার শর্ত মেলেনি, তাই এগোনো।");
        if (last) return;
        open = open.slice(0, -1).concat({ name: me.name, vars: me.vars, waits: wait(x, "?") });
        step(4, open, "উত্তর দিতে আগে চাই " + name + "(" + list[i + 1].show + ")। এই ঘরটি খোলা রেখেই আরেক ডাক।");
      });
      answer = list[list.length - 1].value;
      open = open.slice(0, -1).concat({ name: open[open.length - 1].name, vars: open[open.length - 1].vars, gives: answer });
      step(3, open, "এর উত্তর জানা, আর কাউকে ডাকতে হলো না। এবার ফেরার পালা।");
      for (var i = list.length - 2; i >= 0; i--) {
        var was = answer;
        answer = list[i].join(was);
        open = open.slice(0, i).concat({ name: open[i].name, vars: open[i].vars, gives: answer });
        step(4, open, was + " ফিরে এল। " + wait(list[i], was) + " = " + answer + "।", { back: true });
      }
      return answer;
    };
  }
  var fact = chain("fact", "n", [4, 3, 2, 1].map(function (n) { return { show: n, n: n, value: 1, join: function (x) { return n * x; } }; }), "n == 1, থামার শর্ত মিলেছে।", function (x, r) { return x.n + " × " + r; });
  var total = chain("total", "a", [[5, 2, 8], [2, 8], [8], []].map(function (l) { return { show: "[" + l.join(", ") + "]", n: l[0], value: 0, join: function (x) { return l[0] + x; } }; }), "list ফাঁকা, থামার শর্ত মিলেছে।", function (x, r) { return x.n + " + " + r; });
  function whole(line, call, play) {
    return function (step) {
      step(1, [], "নামটি চিনে রাখা হলো।");
      step(line, [], "প্রথম ডাক, " + call + "।");
      step(line, [], "সব ঘর খালি। শেষ উত্তর হাতে।", { back: true, out: String(play(step)) });
    };
  }
  var PROGRAMS = [
    { name: "factorial", code: ["def fact(n):", "    if n == 1:", "        return 1", "    return n * fact(n - 1)", "", "print(fact(4))"], play: whole(6, "fact(4)", fact) },
    { name: "list-এর যোগফল", code: ["def total(a):", "    if not a:", "        return 0", "    return a[0] + total(a[1:])", "", "print(total([5, 2, 8]))"], play: whole(6, "total([5, 2, 8])", total) },
    { name: "নামা আর ওঠা", code: ["def show(n):", "    if n == 0:", "        return", '    print(n, end=" ")', "    show(n - 1)", '    print(n, end=" ")', "", "show(3)"], play: function (step) {
      var out = "";
      step(1, [], "নামটি চিনে রাখা হলো।");
      step(8, [], "প্রথম ডাক, show(3)।");
      (function show(n, below) {
        function me(waits) { return below.concat({ name: "show(" + n + ")", vars: "n = " + n, waits: waits }); }
        step(2, me(), n ? "n এখনো 0 নয়।" : "n == 0, থামার শর্ত মিলেছে।", { out: out });
        if (!n) return step(3, me("ফিরছে"), "কিছু না দেখিয়েই ফেরা।", { out: out });
        out += n + " ";
        step(4, me(), "নামার পথে " + n + "।", { out: out });
        step(5, me("আরও একটি লাইন বাকি"), "পরের ডাক। এই ঘরের ছয় নম্বর লাইনটি এখনো বাকি রইল।", { out: out });
        show(n - 1, me("আরও একটি লাইন বাকি"));
        out += n + " ";
        step(6, me(), "ভেতরের ডাক শেষ, এবার বাকি লাইনটি। ওঠার পথে " + n + "।", { out: out });
      })(3, []);
    } }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function draw(f) {
    $("code").innerHTML = Lesson.lines(PROGRAMS[at].code, f.line);
    $("frames").innerHTML = [{ name: "মূল program", vars: "" }].concat(f.calls).map(function (c, i, all) {
      return '<div class="' + (i === all.length - 1 ? "top" : "") + '" data-vars="' + c.vars + '"><h5>' + c.name + ("gives" in c ? "<b>return " + c.gives + "</b>" : c.waits ? "<span>" + c.waits + "</span>" : "") + "</h5></div>";
    }).reverse().join("");
    $("frames").dataset.back = f.back ? 1 : 0;
    $("printed").textContent = f.out;
    $("status").textContent = f.text;
    $("opcost").textContent = f.calls.length;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    var frames = [{ line: 0, calls: [], text: "একটি একটি করে লাইন চালান।", out: "" }];
    PROGRAMS[at].play(function (line, calls, text, more) {
      more = more || {};
      frames.push({ line: line, calls: calls, text: text, out: more.out || "", back: more.back });
    });
    load(frames);
  }
  load = Lesson.stepper(1700, draw);
  $("ops").innerHTML = PROGRAMS.map(function (p, i) { return '<button type="button" data-op="' + i + '">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- tower of hanoi ---------- */
(function () {
  var PEGS = "ABC", n = 3, at = 0, moves = [];
  function $(id) { return document.getElementById(id); }
  function plan(k, from, to, spare, stage) {
    if (!k) return [];
    return plan(k - 1, from, spare, to, stage || 1).concat([[k, from, to, stage || 2]], plan(k - 1, spare, to, from, stage || 3));
  }
  function draw() {
    var pegs = [[], [], []], html = "", m = moves[at - 1], stage = m ? m[3] : 0;
    for (var d = n; d; d--) pegs[0].push(d);
    moves.slice(0, at).forEach(function (x) { pegs[x[2]].push(pegs[x[1]].pop()); });
    pegs.forEach(function (list, p) {
      var x = 58 + 112 * p;
      html += '<path class="peg" d="M' + x + " 20V128M" + (x - 50) + " 128H" + (x + 50) + '"/>';
      list.forEach(function (disk, i) {
        var w = 24 + 14 * disk;
        html += '<rect data-disk="' + disk + '" x="' + (x - w / 2) + '" y="' + (110 - 19 * i) + '" width="' + w + '" height="17" rx="5"' + (m && m[0] === disk ? ' class="now"' : "") + "/>";
      });
      html += '<text x="' + x + '" y="149">' + PEGS[p] + "</text>";
    });
    $("tower").innerHTML = html;
    $("disks").value = n;
    $("diskout").textContent = "চাকতি " + n + "টি";
    $("stages").innerHTML = ["ওপরের " + (n - 1) + "টি A থেকে B-তে", "বড়টি A থেকে C-তে", "সেই " + (n - 1) + "টি B থেকে C-তে"].map(function (t, i) { return '<li class="' + (stage === i + 1 ? "now" : "") + '">' + t + "</li>"; }).join("");
    $("verdict").textContent = at === 0 ? "মোট চাল লাগবে " + moves.length + "টি।" :
      at + " নম্বর চাল: " + PEGS[m[1]] + " থেকে " + PEGS[m[2]] + (at === moves.length ? "। শেষ, একটিও বাড়তি চাল নেই।" : "। বাকি " + (moves.length - at) + "টি।");
    $("undo").disabled = at === 0;
    $("move").disabled = at === moves.length;
  }
  function start() { n = Number($("disks").value); moves = plan(n, 0, 2, 1); at = 0; draw(); }
  $("disks").addEventListener("input", start);
  $("move").addEventListener("click", function () { at++; draw(); });
  $("undo").addEventListener("click", function () { at--; draw(); });
  start();
})();
