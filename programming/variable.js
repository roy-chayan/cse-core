/* The two visuals of the Variable lesson: names pointing at values, and what operators give for different types. */

/* ---------- names and values ---------- */
(function () {
  // values: every object the program makes, with its type. frames: line, which value each name points at, what happened.
  var PROGRAMS = [
    { name: "নাম দেওয়া", code: ["age = 20", "old = age", "age = age + 1"], values: [["20", "int"], ["21", "int"]], frames: [
      [1, { age: 0 }, "20 তৈরি হলো, আর তার নাম হলো age।"],
      [2, { age: 0, old: 0 }, "নতুন কিছু তৈরি হয়নি। একই 20-এর আরেকটি নাম হলো old।"],
      [3, { age: 1, old: 0 }, "আগে ডান দিক, 20 + 1 = 21, নতুন একটি মান। তারপর age নামটি সেখানে সরল। old যেখানে ছিল সেখানেই।"]] },
    { name: "ভুল অদলবদল", code: ["a = 5", "b = 7", "a = b", "b = a"], values: [["5", "int"], ["7", "int"]], frames: [
      [1, { a: 0 }, "a এখন 5-এর নাম।"], [2, { a: 0, b: 1 }, "b এখন 7-এর নাম।"],
      [3, { a: 1, b: 1 }, "a সরে গেল 7-এ। 5-এর আর কোনো নাম নেই, তাকে আর পাওয়ার উপায় নেই।"],
      [4, { a: 1, b: 1 }, "b যাবে a যেখানে, মানে সেই 7-এই। অদলবদল হলো না।"]] },
    { name: "ঠিক অদলবদল", code: ["a = 5", "b = 7", "a, b = b, a"], values: [["5", "int"], ["7", "int"]], frames: [
      [1, { a: 0 }, "a এখন 5-এর নাম।"], [2, { a: 0, b: 1 }, "b এখন 7-এর নাম।"],
      [3, { a: 1, b: 0 }, "আগে ডান দিকের দুটিই দেখে নেওয়া হলো, তারপর দুটি নাম একসঙ্গে সরল।"]] },
    { name: "ধরন বদল", code: ["x = 7", 'x = "সাত"', "x = x * 2"], values: [["7", "int"], ["সাত", "str"], ["সাতসাত", "str"]], frames: [
      [1, { x: 0 }, "x এখন একটি পূর্ণ সংখ্যার নাম।"], [2, { x: 1 }, "একই নাম এবার একটি লেখার। ধরনটি মানের, নামের নয়।"],
      [3, { x: 2 }, "লেখাকে 2 দিয়ে গুণ মানে দুবার পাশাপাশি।"]] }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function build() {
    return [[0, {}, "এখনো কিছুই নেই। একটি একটি করে লাইন চালান।"]].concat(PROGRAMS[at].frames).map(function (f, i, all) {
      return { line: f[0], names: f[1], before: i ? all[i - 1][1] : {}, text: f[2], seen: all.slice(0, i + 1).reduce(function (list, g) { return list.concat(Object.keys(g[1]).map(function (n) { return g[1][n]; })); }, []) };
    });
  }
  function draw(f) {
    var p = PROGRAMS[at], names = Object.keys(f.names);
    $("code").innerHTML = Lesson.lines(p.code, f.line);
    Lesson.arrows($("names"), names.map(function (n) { return [n, f.names[n], f.names[n] !== f.before[n] ? "now" : ""]; }),
      p.values.map(function (v, i) {
        return f.seen.indexOf(i) < 0 ? null : { row: i, cells: [v[0]], type: v[1], cls: names.some(function (n) { return f.names[n] === i; }) ? "" : "lost" };
      }));
    $("status").textContent = f.text;
    $("opcost").textContent = names.length;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    load(build());
  }
  load = Lesson.stepper(2000, draw);
  $("ops").innerHTML = PROGRAMS.map(function (p, i) { return '<button type="button" data-op="' + i + '">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- operators and types ---------- */
(function () {
  // what you write, what Python gives, its type (or the error), why
  var LIST = [
    ["7 + 2", "9", "int", "দুটি সংখ্যা, তাই যোগ।"],
    ['"7" + "2"', "'72'", "str", "দুটি লেখা, তাই পাশাপাশি জোড়া। Quote থাকলে সেটি লেখা, দেখতে সংখ্যার মতো হলেও।"],
    ['"7" + 2', "", "TypeError", "একটি লেখা, একটি সংখ্যা। Python আন্দাজ করে না, থেমে যায়।"],
    ['int("7") + 2', "9", "int", "int() লেখাটিকে সংখ্যা বানিয়ে দিল।"],
    ["7 / 2", "3.5", "float", "এক দাগের ভাগ সবসময় float দেয়, 6 / 2 দিলেও 3.0।"],
    ["7 // 2", "3", "int", "দুই দাগে শুধু পুরো ভাগটুকু, ভগ্নাংশ বাদ।"],
    ["7 % 2", "1", "int", "ভাগশেষ। জোড় না বিজোড়, তা এভাবেই দেখা হয়।"],
    ["7 ** 2", "49", "int", "ঘাত, 7-এর বর্গ।"],
    ["7 == 7.0", "True", "bool", "তুলনার ফল সত্য বা মিথ্যা। মান সমান, ধরন আলাদা হলেও।"]
  ];
  function $(id) { return document.getElementById(id); }
  function draw(i) {
    var x = LIST[i], bad = /Error/.test(x[2]);
    $("answer").innerHTML = "<p><span>ফল</span><b>" + (bad ? "নেই" : x[1]) + "</b></p><p><span>" + (bad ? "Error" : "ধরন") + "</span><b>" + x[2] + "</b></p>";
    $("verdict").textContent = x[3];
    document.querySelectorAll("#tries button").forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
  }
  $("tries").innerHTML = LIST.map(function (x, i) { return '<button type="button" data-v="' + i + '">' + x[0] + "</button>"; }).join("");
  $("tries").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(1);
})();
