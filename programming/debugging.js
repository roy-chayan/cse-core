/* The two visuals of the Error ও Debugging lesson: the way through try, and how to read a traceback. */

/* ---------- the way through try ---------- */
(function () {
  var REST = ["try:", "    n = int(text)", "    share = 100 / n", "except ValueError:", '    print("সংখ্যা দিন")', "except ZeroDivisionError:", '    print("0 চলবে না")', "else:", "    print(share)", "finally:", '    print("ধন্যবাদ")'];
  // steps: line, variables, what happened, the error in the air, text printed
  var TEXTS = [
    { text: '"8"', steps: [
      [2, {}, "try মানে, এখানে গোলমাল হতে পারে, খেয়াল রাখো।"],
      [3, { n: "8" }, "লেখা থেকে সংখ্যা, কোনো ঝামেলা নেই।"],
      [4, { n: "8", share: "12.5" }, "ভাগও হলো।"],
      [10, { n: "8", share: "12.5" }, "কোনো error হয়নি, তাই except টপকে else-এ।", "", "12.5"],
      [12, { n: "8", share: "12.5" }, "finally সবসময় চলে।", "", "ধন্যবাদ"]] },
    { text: '"abc"', steps: [
      [2, {}, "try শুরু।"],
      [3, {}, "\"abc\" কোনো সংখ্যা নয়। error উঠল, try-এর বাকি লাইন আর চলবে না।", "ValueError"],
      [5, {}, "এই except-টি কি ValueError-এর জন্য? হ্যাঁ, ধরা পড়ল।", "ValueError"],
      [6, {}, "ব্যবস্থা নেওয়া হলো, program বেঁচে গেল।", "", "সংখ্যা দিন"],
      [12, {}, "finally সবসময় চলে।", "", "ধন্যবাদ"]] },
    { text: '"0"', steps: [
      [2, {}, "try শুরু।"],
      [3, { n: "0" }, "0 একটি ঠিকঠাক সংখ্যা, তাই এখানে সমস্যা নেই।"],
      [4, { n: "0" }, "কিন্তু 0 দিয়ে ভাগ? error উঠল।", "ZeroDivisionError"],
      [5, { n: "0" }, "এটি ValueError-এর জন্য, মিলল না। পরেরটি দেখা যাক।", "ZeroDivisionError"],
      [7, { n: "0" }, "এবার মিলেছে।", "ZeroDivisionError"],
      [8, { n: "0" }, "প্রতিটি সমস্যার আলাদা ব্যবস্থা।", "", "0 চলবে না"],
      [12, { n: "0" }, "finally সবসময় চলে।", "", "ধন্যবাদ"]] },
    { text: "None", steps: [
      [2, {}, "try শুরু।"],
      [3, {}, "int(None) হয় না, উঠল TypeError।", "TypeError"],
      [5, {}, "ValueError নয়।", "TypeError"],
      [7, {}, "ZeroDivisionError-ও নয়। কেউই ধরল না।", "TypeError"],
      [12, {}, "finally তবু চলল। তারপর program থামবে, পর্দায় আসবে TypeError। এই অবস্থার কথা তো ভাবাই হয়নি, তাই জানা দরকার।", "TypeError", "ধন্যবাদ"]] }
  ];
  var at = 1, load;
  function $(id) { return document.getElementById(id); }
  function draw(f) {
    $("code").innerHTML = Lesson.lines(f.code, f.line);
    $("vars").innerHTML = ["text", "n", "share"].map(function (n) {
      return '<p class="' + (f.vars[n] !== f.before[n] ? "now" : "") + '"><span>' + n + "</span><b>" + (n in f.vars ? f.vars[n] : "নেই") + "</b></p>";
    }).join("");
    $("air").textContent = f.error || "নেই";
    $("air").className = "air" + (f.error ? " now" : "");
    $("printed").textContent = f.out.join("\n");
    $("status").textContent = f.text;
    $("opcost").textContent = f.count;
  }
  function start() {
    var t = TEXTS[at], code = ["text = " + t.text].concat(REST);
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    var frames = [{ code: code, line: 0, vars: {}, before: {}, out: [], count: 0, text: "একটি একটি করে লাইন চালান।" }];
    [[1, {}, "user যা লিখেছে তা এলো।"]].concat(t.steps).forEach(function (s) {
      var old = frames[frames.length - 1];
      frames.push({ code: code, line: s[0], vars: Object.assign({ text: t.text }, s[1]), before: old.vars, text: s[2], error: s[3], out: s[4] ? old.out.concat(s[4]) : old.out, count: old.count + 1 });
    });
    load(frames);
  }
  load = Lesson.stepper(2200, draw);
  $("ops").innerHTML = TEXTS.map(function (t, i) { return '<button type="button" data-op="' + i + '">' + t.text + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- reading a traceback ---------- */
(function () {
  var CODE = ["def average(marks):", "    return sum(marks) / len(marks)", "", "def report(name, marks):", "    print(name, average(marks))", "", 'report("Rina", [80, 90])', 'report("Karim", [])'];
  // text exactly as Python prints it, the line of the file it speaks of, what it means
  var PARTS = [
    [["Traceback (most recent call last):"], 0, "শিরোনাম। “most recent call last” মানে সবচেয়ে শেষের ডাকটি আছে সবার নিচে। তাই পড়া শুরু নিচ থেকে।"],
    [['  File "marks.py", line 8, in <module>', '    report("Karim", [])'], 8, "সবকিছুর শুরু এখানে, function-এর বাইরে। Rina-র বেলায় কাজ হয়েছে, Karim-এর list ফাঁকা। আসল গোলমাল এখানেই!"],
    [['  File "marks.py", line 5, in report', "    print(name, average(marks))"], 5, "report ডেকেছিল average-কে। এই লাইনে দোষ নেই, এটি শুধু পথের একটি ধাপ।"],
    [['  File "marks.py", line 2, in average', "    return sum(marks) / len(marks)"], 2, "error উঠেছে ঠিক এই লাইনে। ভাগ আছে, আর len(marks) হয়েছে 0। কিন্তু list-টি ফাঁকা কেন? জানতে এক ধাপ করে ওপরে উঠুন।"],
    [["ZeroDivisionError: division by zero"], 0, "এখান থেকে শুরু করুন। বাঁয়ে error-এর ধরন, ডানে কারণ: শূন্য দিয়ে ভাগ।"]
  ];
  function $(id) { return document.getElementById(id); }
  function safe(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function draw(i) {
    $("source").innerHTML = Lesson.lines(CODE, PARTS[i][1]);
    $("verdict").textContent = PARTS[i][2];
    document.querySelectorAll("#trace button").forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
  }
  $("trace").innerHTML = PARTS.map(function (p, i) { return '<button type="button" data-t="' + i + '">' + p[0].map(safe).join("\n") + "</button>"; }).join("");
  $("trace").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.t));
  });
  draw(4);
})();
