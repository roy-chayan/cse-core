/* The two visuals of the Condition lesson: a ladder of conditions, and which values count as true. */

/* ---------- a ladder of conditions ---------- */
(function () {
  var ORDERS = [
    { name: "Right order", steps: [[80, "A+"], [70, "A"], [60, "A-"], [40, "C"]] },
    { name: "Reverse order", steps: [[40, "C"], [60, "A-"], [70, "A"], [80, "A+"]] }
  ];
  var at = 0;
  function $(id) { return document.getElementById(id); }
  function right(mark) { return ORDERS[0].steps.concat([[0, "F"]]).find(function (s) { return mark >= s[0]; })[1]; }
  function draw() {
    var mark = Number($("mark").value), steps = ORDERS[at].steps, html = "", grade = "", asked = 0;
    steps.forEach(function (s, i) {
      var state = grade ? "not even checked" : mark >= s[0] ? "true" : "false", hit = state === "true";
      if (!grade) asked++;
      if (hit) grade = s[1];
      html += '<p class="' + (hit ? "now" : state === "false" ? "past" : "") + '"><code>' + (i ? "elif" : "if") + " mark &gt;= " + s[0] + ":</code><span>" + state + "</span></p>" +
        '<p class="' + (hit ? "now" : "") + '"><code>    grade = "' + s[1] + '"</code><span></span></p>';
    });
    var other = !grade;
    if (other) grade = "F";
    html += '<p class="' + (other ? "now" : "") + '"><code>else:</code><span>' + (other ? "nobody matched" : "not even checked") + '</span></p><p class="' + (other ? "now" : "") + '"><code>    grade = "F"</code><span></span></p>';
    $("ladder").innerHTML = html;
    $("markout").textContent = "mark = " + mark;
    $("status").textContent = other ? "Not one of them is true, so else." : grade !== right(mark) ?
      mark + " marks, and still " + grade + "! Python made no mistake. It entered at the first true condition. The mistake is in the order." :
      asked + " condition(s) checked. The last one was true, so it went in there, then left without looking at the rest.";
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
    ["0", false, "Among numbers, only zero is false."],
    ["-1", true, "Not zero, so true. Even though it is negative."],
    ['""', false, "Empty text, not a single letter."],
    ['"0"', true, "This is not the number 0. It is text with one character. Not empty, so true."],
    ['" "', true, "A space is a character too. You cannot see it, so this mistake is hard to catch."],
    ["[]", false, "An empty list."],
    ["[0]", true, "There is a 0 inside, but the list is not empty."],
    ["None", false, "None means nothing at all."]
  ];
  function $(id) { return document.getElementById(id); }
  function draw(i) {
    var x = LIST[i];
    $("branch").innerHTML = '<div class="code"><pre class="py"><code>if ' + x[0] + ':\n    print("I went in")\nelse:\n    print("I did not go in")</code></pre><pre class="out">' + (x[1] ? "I went in" : "I did not go in") + "</pre></div>";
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
