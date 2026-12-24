/* The two visuals of the Errors and Debugging lesson: the way through try, and how to read a traceback. */

/* ---------- the way through try ---------- */
(function () {
  var REST = ["try:", "    n = int(text)", "    share = 100 / n", "except ValueError:", '    print("Give a number")', "except ZeroDivisionError:", '    print("0 will not work")', "else:", "    print(share)", "finally:", '    print("Thank you")'];
  // steps: line, variables, what happened, the error in the air, text printed
  var TEXTS = [
    { text: '"8"', steps: [
      [2, {}, "try means: trouble is possible here, keep an eye on it."],
      [3, { n: "8" }, "Text to number, no trouble."],
      [4, { n: "8", share: "12.5" }, "The division worked too."],
      [10, { n: "8", share: "12.5" }, "No error, so it skips the excepts and goes to else.", "", "12.5"],
      [12, { n: "8", share: "12.5" }, "finally always runs.", "", "Thank you"]] },
    { text: '"abc"', steps: [
      [2, {}, "try begins."],
      [3, {}, "\"abc\" is not a number. An error comes up, and the rest of try will not run.", "ValueError"],
      [5, {}, "Is this except for ValueError? Yes, caught.", "ValueError"],
      [6, {}, "It is dealt with, and the program lives on.", "", "Give a number"],
      [12, {}, "finally always runs.", "", "Thank you"]] },
    { text: '"0"', steps: [
      [2, {}, "try begins."],
      [3, { n: "0" }, "0 is a perfectly good number, so no problem here."],
      [4, { n: "0" }, "But dividing by 0? An error comes up.", "ZeroDivisionError"],
      [5, { n: "0" }, "This one is for ValueError. No match, look at the next.", "ZeroDivisionError"],
      [7, { n: "0" }, "This one matches.", "ZeroDivisionError"],
      [8, { n: "0" }, "A separate answer for each problem.", "", "0 will not work"],
      [12, { n: "0" }, "finally always runs.", "", "Thank you"]] },
    { text: "None", steps: [
      [2, {}, "try begins."],
      [3, {}, "int(None) is impossible, so a TypeError comes up.", "TypeError"],
      [5, {}, "Not a ValueError.", "TypeError"],
      [7, {}, "Not a ZeroDivisionError either. Nobody caught it.", "TypeError"],
      [12, {}, "finally still ran. Then the program will stop with a TypeError on the screen. Nobody had thought of this case, so it is good to know.", "TypeError", "Thank you"]] }
  ];
  var at = 1, load;
  function $(id) { return document.getElementById(id); }
  function draw(f) {
    $("code").innerHTML = Lesson.lines(f.code, f.line);
    $("vars").innerHTML = ["text", "n", "share"].map(function (n) {
      return '<p class="' + (f.vars[n] !== f.before[n] ? "now" : "") + '"><span>' + n + "</span><b>" + (n in f.vars ? f.vars[n] : "none yet") + "</b></p>";
    }).join("");
    $("air").textContent = f.error || "none";
    $("air").className = "air" + (f.error ? " now" : "");
    $("printed").textContent = f.out.join("\n");
    $("status").textContent = f.text;
    $("opcost").textContent = f.count;
  }
  function start() {
    var t = TEXTS[at], code = ["text = " + t.text].concat(REST);
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    var frames = [{ code: code, line: 0, vars: {}, before: {}, out: [], count: 0, text: "Run the lines one by one." }];
    [[1, {}, "What the user typed has arrived."]].concat(t.steps).forEach(function (s) {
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
    [["Traceback (most recent call last):"], 0, "The heading. “most recent call last” means the latest call is at the bottom. So start reading there."],
    [['  File "marks.py", line 8, in <module>', '    report("Karim", [])'], 8, "Everything began here, outside any function. It worked for Rina, but Karim’s list is empty. The real trouble is here!"],
    [['  File "marks.py", line 5, in report', "    print(name, average(marks))"], 5, "report had called average. This line is innocent, it is only a step on the way."],
    [['  File "marks.py", line 2, in average', "    return sum(marks) / len(marks)"], 2, "The error came up on exactly this line. There is a division, and len(marks) was 0. But why is the list empty? Go up one step at a time to find out."],
    [["ZeroDivisionError: division by zero"], 0, "Start here. On the left is the type of the error, on the right the reason: division by zero."]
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
