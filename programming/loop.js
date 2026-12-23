/* The two visuals of the Loop lesson: a program going round line by line, and the numbers range() makes. */

/* ---------- going round ---------- */
(function () {
  // Each program is played in JavaScript. step(line, variables after it, what happened, text it printed)
  var PROGRAMS = [
    { name: "for দিয়ে যোগ", names: ["n", "total"], body: 3, code: ["total = 0", "for n in [4, 7, 2]:", "    total = total + n", "print(total)"], play: function (step) {
      var total = 0, list = [4, 7, 2];
      step(1, { total: 0 }, "যোগফল শুরু হয় 0 থেকে, loop-এর বাইরে।");
      list.forEach(function (n, i) {
        step(2, { total: total, n: n }, (i ? "পরের" : "প্রথম") + " জিনিসটি নেওয়া হলো, n এখন " + n + "।");
        total += n;
        step(3, { total: total, n: n }, "যোগফলে " + n + " যোগ হলো। আবার ওপরে ফেরা।");
      });
      step(2, { total: total, n: 2 }, "list-এ আর কিছু নেই, তাই loop শেষ।");
      step(4, { total: total, n: 2 }, "ভেতরে সরানো নয়, তাই এটি একবারই চলে।", String(total));
    } },
    { name: "while", names: ["n"], body: 3, code: ["n = 20", "while n > 4:", "    n = n // 2", "print(n)"], play: function (step) {
      var n = 20;
      step(1, { n: n }, "n শুরু হলো 20 থেকে।");
      while (n > 4) {
        step(2, { n: n }, n + " > 4 সত্য, তাই ভেতরে।");
        step(3, { n: Math.floor(n / 2) }, n + "-এর অর্ধেক " + Math.floor(n / 2) + "। আবার ওপরে গিয়ে শর্ত দেখা।");
        n = Math.floor(n / 2);
      }
      step(2, { n: n }, n + " > 4 মিথ্যা, loop শেষ।");
      step(4, { n: n }, "কতবার ঘুরবে তা আগে বলা ছিল না, শর্তই থামিয়েছে।", String(n));
    } },
    { name: "break", names: ["n"], body: 2, code: ["for n in [3, 8, 5]:", "    if n % 2 == 0:", "        print(n)", "        break", 'print("শেষ")'], play: function (step) {
      step(1, { n: 3 }, "প্রথম জিনিস, n এখন 3।");
      step(2, { n: 3 }, "3 জোড় নয়, তাই ভেতরে ঢোকা হলো না।");
      step(1, { n: 8 }, "পরের জিনিস, n এখন 8।");
      step(2, { n: 8 }, "8 জোড়, পাওয়া গেছে।");
      step(3, { n: 8 }, "দেখানো হলো।", "8");
      step(4, { n: 8 }, "break, মানে এখনই loop থেকে বের হও।");
      step(5, { n: 8 }, "5 আর দেখাই হলো না। খোঁজা শেষ হলে বাকিটা দেখা সময় নষ্ট।", "শেষ");
    } },
    { name: "loop-এর ভেতরে loop", names: ["i", "j"], body: 3, code: ["for i in [1, 2]:", "    for j in [1, 2]:", "        print(i, j)"], play: function (step) {
      var last = {};
      [1, 2].forEach(function (i) {
        last = last.j ? { i: i, j: last.j } : { i: i };
        step(1, last, "বাইরের loop, i এখন " + i + "।");
        [1, 2].forEach(function (j) {
          last = { i: i, j: j };
          step(2, last, j === 1 ? "ভেতরের loop একেবারে গোড়া থেকে শুরু, j এখন 1।" : "ভেতরেরটিই এগোয়, i নড়ে না। j এখন 2।");
          step(3, last, "এই জোড়াটি দেখানো হলো।", i + " " + j);
        });
        step(2, last, "ভেতরের loop শেষ। এবার বাইরেরটি এক ধাপ এগোবে।");
      });
      step(1, last, "বাইরেরটিও শেষ। 2 বার 2 পাক, মোট 4 বার।");
    } }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function build(p) {
    var frames = [{ line: 0, vars: {}, out: [], turns: 0, text: "এখনো কিছুই চলেনি। একটি একটি করে লাইন চালান।", hot: [] }];
    p.play(function (line, vars, text, printed) {
      var old = frames[frames.length - 1];
      frames.push({ line: line, vars: vars, text: text, out: printed ? old.out.concat(printed) : old.out, turns: old.turns + (line === p.body ? 1 : 0),
        hot: Object.keys(vars).filter(function (n) { return vars[n] !== old.vars[n]; }) });
    });
    return frames;
  }
  function draw(f) {
    var p = PROGRAMS[at];
    $("code").innerHTML = Lesson.lines(p.code, f.line);
    $("vars").innerHTML = p.names.map(function (n) {
      return '<p class="' + (f.hot.indexOf(n) >= 0 ? "now" : "") + '"><span>' + n + "</span><b>" + (n in f.vars ? f.vars[n] : "নেই") + "</b></p>";
    }).join("");
    $("printed").textContent = f.out.join("\n");
    $("status").textContent = f.text;
    $("opcost").textContent = f.turns;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    load(build(PROGRAMS[at]));
  }
  load = Lesson.stepper(1500, draw);
  $("ops").innerHTML = PROGRAMS.map(function (p, i) { return '<button type="button" data-op="' + i + '">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- range ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function draw() {
    var a = Number($("from").value), b = Number($("to").value), s = Number($("step").value), got = [], html = "", why;
    if (s) for (var n = a; s > 0 ? n < b : n > b; n += s) got.push(n);
    $("fromout").textContent = "start " + a;
    $("toout").textContent = "stop " + b;
    $("stepout").textContent = "step " + s;
    for (var i = 0; i <= 10; i++) html += '<span class="' + (got.indexOf(i) >= 0 ? "in" : "") + (i === b ? " stop" : "") + '">' + i + "</span>";
    $("line").innerHTML = html;
    $("asked").textContent = "list(range(" + a + ", " + b + ", " + s + "))";
    $("made").textContent = s ? "[" + got.join(", ") + "]" : "ValueError";
    why = !s ? "এক পা-ও না এগোলে কোনোদিন পৌঁছানো যাবে না, তাই step 0 দেওয়াই মানা।" :
      !got.length ? (a === b ? "শুরুতেই শেষ, তাই ফাঁকা।" : "হাঁটা হচ্ছে উল্টো দিকে, তাই ফাঁকা। ভুলের কোনো বার্তা নেই, loop শুধু একবারও চলবে না।") :
      "ঘুরবে " + got.length + " বার। " + b + " নিজে কখনো থাকে না।";
    $("verdict").textContent = why;
  }
  ["from", "to", "step"].forEach(function (id) { $(id).addEventListener("input", draw); });
  draw();
})();
