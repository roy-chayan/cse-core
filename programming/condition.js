/* The two visuals of the Condition lesson: a ladder of conditions, and which values count as true. */

/* ---------- a ladder of conditions ---------- */
(function () {
  var ORDERS = [
    { name: "ঠিক ক্রম", steps: [[80, "A+"], [70, "A"], [60, "A-"], [40, "C"]] },
    { name: "উল্টো ক্রম", steps: [[40, "C"], [60, "A-"], [70, "A"], [80, "A+"]] }
  ];
  var at = 0;
  function $(id) { return document.getElementById(id); }
  function right(mark) { return ORDERS[0].steps.concat([[0, "F"]]).find(function (s) { return mark >= s[0]; })[1]; }
  function draw() {
    var mark = Number($("mark").value), steps = ORDERS[at].steps, html = "", grade = "", asked = 0;
    steps.forEach(function (s, i) {
      var state = grade ? "দেখাই হয়নি" : mark >= s[0] ? "সত্য" : "মিথ্যা", hit = state === "সত্য";
      if (!grade) asked++;
      if (hit) grade = s[1];
      html += '<p class="' + (hit ? "now" : state === "মিথ্যা" ? "past" : "") + '"><code>' + (i ? "elif" : "if") + " mark &gt;= " + s[0] + ":</code><span>" + state + "</span></p>" +
        '<p class="' + (hit ? "now" : "") + '"><code>    grade = "' + s[1] + '"</code><span></span></p>';
    });
    var other = !grade;
    if (other) grade = "F";
    html += '<p class="' + (other ? "now" : "") + '"><code>else:</code><span>' + (other ? "কেউ মেলেনি" : "দেখাই হয়নি") + '</span></p><p class="' + (other ? "now" : "") + '"><code>    grade = "F"</code><span></span></p>';
    $("ladder").innerHTML = html;
    $("markout").textContent = "mark = " + mark;
    $("status").textContent = other ? "একটিও সত্য নয়, তাই else।" : grade !== right(mark) ?
      mark + " পেয়েও " + grade + "! Python ভুল করেনি, প্রথম যে শর্তটি সত্য সেখানেই ঢুকেছে। ভুলটি শর্তের ক্রমে।" :
      asked + " নম্বর শর্তে সত্য পেয়ে ঢুকল, তারপর বাকিগুলো না দেখেই বেরিয়ে গেল।";
    $("opcost").textContent = grade;
    document.querySelectorAll("#ops button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === at); });
  }
  $("ops").innerHTML = ORDERS.map(function (o, i) { return '<button type="button" data-op="' + i + '">' + o.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); draw(); }
  });
  $("mark").addEventListener("input", draw);
  draw();
})();

/* ---------- what counts as true ---------- */
(function () {
  var LIST = [
    ["0", false, "সংখ্যার মধ্যে শুধু শূন্যই মিথ্যা।"],
    ["-1", true, "শূন্য নয়, তাই সত্য। ঋণাত্মক হলেও।"],
    ['""', false, "ফাঁকা লেখা, একটি অক্ষরও নেই।"],
    ['"0"', true, "এটি সংখ্যা 0 নয়, একটি অক্ষরওয়ালা লেখা। ফাঁকা নয়, তাই সত্য।"],
    ['" "', true, "একটি ফাঁকা ঘরও একটি অক্ষর। চোখে দেখা যায় না, তাই এই ভুলটি ধরা কঠিন।"],
    ["[]", false, "ফাঁকা list।"],
    ["[0]", true, "ভেতরে 0 আছে, কিন্তু list-টি ফাঁকা নয়।"],
    ["None", false, "None মানে কিছুই নেই।"]
  ];
  function $(id) { return document.getElementById(id); }
  function draw(i) {
    var x = LIST[i];
    $("branch").innerHTML = '<div class="code"><pre class="py"><code>if ' + x[0] + ':\n    print("ঢুকলাম")\nelse:\n    print("ঢুকলাম না")</code></pre><pre class="out">' + (x[1] ? "ঢুকলাম" : "ঢুকলাম না") + "</pre></div>";
    Lesson.color($("branch").querySelector(".py code"));
    $("verdict").textContent = x[2];
    document.querySelectorAll("#values button").forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
  }
  $("values").innerHTML = LIST.map(function (x, i) { return '<button type="button" data-v="' + i + '">' + x[0] + "</button>"; }).join("");
  $("values").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(3);
})();
