/* MCQ pages, both languages: press an option to see if it is right and why, with a score for each exam,
   or show every answer of the exam at once.
   Each question is <li data-a="B">, or data-a="BCD" when several are right, or data-a="" when none is.
   What was picked is kept in this browser, so a reload does not lose it. Both languages share it.
   Questions without options keep their answer in <details>.
   topics.js hides some questions; only the ones on the page count in the score. */
(function () {
  var bn = document.documentElement.lang === "bn";
  function num(n) { return bn ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : n; }
  function all(node, what) { return [].slice.call(node.querySelectorAll(what)); }
  var voice = document.createElement("p");
  voice.className = "skip"; voice.setAttribute("aria-live", "polite");
  document.body.appendChild(voice);

  var store = "csecore-quiz-" + location.pathname.replace(/\.html$/, "").split("/").pop(), kept = {};
  try { kept = JSON.parse(localStorage.getItem(store)) || {}; } catch (e) {}

  document.querySelectorAll(".prose section").forEach(function (exam) {
    var bar = exam.querySelector(".score");
    if (!bar) return;
    var questions = all(exam, "li[data-a]"), folds = all(exam, "details"), shown = false;
    var line = bar.querySelector("span"), restart = bar.querySelector(".restart"), show = bar.querySelector(".show");
    function onPage(q) { return !q.closest("li[hidden]"); }

    /* Draw one question from its state: what was picked, and whether all the answers are showing. */
    function draw(q) {
      var pick = q.dataset.pick, key = q.dataset.a, open = !!pick || shown, list = key.split("").join(", "), why = q.querySelector(".why");
      all(q, ".opts button").forEach(function (o, k) {
        var letter = "ABCDE"[k];
        o.className = !open ? "" : key.indexOf(letter) >= 0 ? "right" : letter === pick ? "wrong" : "";
        if (open) o.setAttribute("aria-disabled", "true"); else o.removeAttribute("aria-disabled");
      });
      why.querySelector("strong").textContent = !key ? (bn ? "কোনো option ঠিক নয়।" : "No option is right.")
        : !pick ? (bn ? "উত্তর " + list + "।" : "Answer: " + list + ".")
        : key.indexOf(pick) >= 0 ? (bn ? "ঠিক।" : "Right.")
        : (bn ? "ভুল। ঠিক উত্তর " + list + "।" : "Wrong. The right answer is " + list + ".");
      why.hidden = !open;
    }
    function score() {
      var counted = questions.filter(function (q) { return q.dataset.a && onPage(q); }), n = folds.filter(onPage).length;
      var done = counted.filter(function (q) { return q.dataset.pick; });
      var right = done.filter(function (q) { return q.dataset.a.indexOf(q.dataset.pick) >= 0; }).length;
      line.textContent = !counted.length ? (bn ? num(n) + "টি প্রশ্ন" : n + (n === 1 ? " question" : " questions"))
        : bn ? "উত্তর " + num(done.length) + "/" + num(counted.length) + ", ঠিক " + num(right)
        : "Answered " + done.length + "/" + counted.length + ", right " + right;
      restart.hidden = !questions.some(function (q) { return q.dataset.pick && onPage(q); });
      show.textContent = shown ? (bn ? "উত্তর লুকান" : "Hide answers") : (bn ? "সব উত্তর দেখুন" : "Show all answers");
    }
    function keep() {
      kept[exam.id] = questions.map(function (q) { return q.dataset.pick || "-"; }).join("");
      try { localStorage.setItem(store, JSON.stringify(kept)); } catch (e) {}
    }
    var before = String(kept[exam.id] || "");
    if (before.length === questions.length) questions.forEach(function (q, i) {
      var k = "ABCDE".indexOf(before[i]);
      if (k >= 0 && k < all(q, ".opts button").length) { q.dataset.pick = before[i]; draw(q); }
    });
    questions.forEach(function (q) {
      all(q, ".opts button").forEach(function (b, i) {
        b.addEventListener("click", function () {
          if (q.dataset.pick || shown) return;
          q.dataset.pick = "ABCDE"[i];
          draw(q); score(); keep();
          voice.textContent = q.querySelector(".why").textContent;
        });
      });
    });
    show.addEventListener("click", function () {
      /* Keep the question being read in the same place while the answers open above it. */
      var items = all(exam, ".qs > li"), edge = bar.getBoundingClientRect().bottom;
      var here = items.filter(function (q) { return q.getBoundingClientRect().bottom > edge; })[0], before = here && here.getBoundingClientRect().top;
      shown = !shown;
      questions.forEach(draw);
      folds.forEach(function (d) { d.open = shown; });
      score();
      if (here) window.scrollBy({ top: here.getBoundingClientRect().top - before, behavior: "instant" });
    });
    restart.addEventListener("click", function () {
      shown = false;
      questions.forEach(function (q) { if (onPage(q)) delete q.dataset.pick; draw(q); });
      folds.forEach(function (d) { d.open = false; });
      score(); keep(); exam.scrollIntoView();
    });
    bar.hidden = false;
    score();
    document.addEventListener("csecore-sift", score);
  });

  /* A link to one question, such as a search result. The text gets shorter when its font arrives, and the question would slide away,
     so aim again then, unless the reader has already begun to scroll. */
  var aim = /-q\d+$/.test(location.hash) && document.getElementById(location.hash.slice(1)), moved = false;
  function land() { if (aim && !moved) aim.scrollIntoView({ behavior: "instant", block: "start" }); }
  if (aim) {
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (e) { addEventListener(e, function () { moved = true; }, { once: true, passive: true }); });
    land();
    if (document.fonts) document.fonts.ready.then(land);
    addEventListener("load", land);
  }
})();
