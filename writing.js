/* The written practice page, both languages: one question at a time and a clock. The reader writes on paper,
   opens the answer, and ticks what was in their own answer. The end shows what to do again.
   The page holds every question that can be asked, <li data-q="o-2026-07-31-4" data-topic="web" data-post="officer">.
   The practice is kept in this browser, so a reload or the other language goes on with the same one.
   So is how each question went the last time, for the choice "Ones to do again". */
(function () {
  var bn = document.documentElement.lang === "bn", KEY = "csecore-writing", PAST = "csecore-writing-done";
  function say(b, e) { return bn ? b : e; }
  function num(n) { return bn ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(n); }
  function one(what) { return document.querySelector(what); }
  function all(node, what) { return [].slice.call(node.querySelectorAll(what)); }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function write(key, what) { try { localStorage.setItem(key, JSON.stringify(what)); } catch (e) {} }
  var form = one(".sift"), paper = one(".test-paper"), list = one(".test-paper .qs"), outcome = one(".outcome"), bar = one(".test-paper .score");
  var tally = one(".tally"), clock = one(".time-left"), show = one(".show"), finish = one(".finish"), hint = one(".write-note");
  var check = one(".check"), boxes = all(check, "input"), next = one(".next"), only = one(".only-wrong");
  var pool = all(list, "li[data-q]"), test = null, ticking = 0, warned = false;
  var past = read(PAST); /* id: 1 when everything was there the last time, 0 when not */
  if (!past || typeof past !== "object" || Array.isArray(past)) past = {};
  var MISSING = [say("প্রশ্নের কোনো অংশ", "a part of the question"), say("মূল কথা", "a main point"), say("ছবি, টেবিল, code বা হিসাব", "the drawing, table, code or working")];
  var voice = document.createElement("p");
  voice.className = "skip"; voice.setAttribute("aria-live", "polite");
  document.body.appendChild(voice);
  pool.forEach(function (q) { var p = document.createElement("p"); p.className = "flag went"; p.lang = say("bn", "en"); p.hidden = true; q.insertBefore(p, q.querySelector("details")); });

  /* test = { q: ids in order, n: the question being done, from: when it began, open: is its answer showing,
              pace: seconds for each or 0, s: seconds used, t: ticks like "101" }; n = q.length when it is finished */
  function find(id) { return pool.filter(function (q) { return q.dataset.q === id; })[0]; }
  function over() { return test.n >= test.q.length; }
  function full(i) { return test.t[i] === "111"; }
  function load() {
    var t = read(KEY);
    var good = t && Array.isArray(t.q) && t.q.length && t.n >= 0 && t.n <= t.q.length && t.from > 0 && t.pace >= 0 && Array.isArray(t.s) && Array.isArray(t.t) &&
      t.s.length === t.n + (t.open ? 1 : 0) && t.t.length === t.s.length &&
      t.q.every(function (id, i) { return find(id) && t.q.indexOf(id) === i; });
    if (!good) return null;
    /* Back after more than an hour: nobody was writing all that time, so this question's clock starts again. */
    if (t.n < t.q.length && !t.open && Date.now() - t.from > 3600000) t.from = Date.now();
    return t;
  }
  function long(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return ((m ? num(m) + say(" মিনিট ", " min ") : "") + (r || !m ? num(r) + say(" সেকেন্ড", " s") : "")).trim();
  }

  /* The questions that fit the choices in the form. */
  function fits() {
    var f = form.elements;
    return pool.filter(function (q) {
      var id = q.dataset.q;
      return (!f.topic.value || q.dataset.topic === f.topic.value) && (!f.post.value || q.dataset.post === f.post.value) &&
        (!f.which.value || (f.which.value === "new" ? !(id in past) : past[id] === 0));
    });
  }
  function drawForm() {
    var n = fits().length;
    form.querySelector("[role=status]").textContent = n ? say(num(n) + "টি প্রশ্ন আছে।", n + (n === 1 ? " question fits." : " questions fit."))
      : form.elements.which.value === "again" ? say("আবার করার মতো কোনো প্রশ্ন নেই।", "There is nothing to do again here.") : say("এই বাছাইয়ে কোনো প্রশ্ন নেই।", "No question fits.");
    form.querySelector("[type=submit]").disabled = !n;
  }
  function drawClock() {
    if (!test || over() || test.open || !test.pace) return;
    var left = test.pace - Math.floor((Date.now() - test.from) / 1000), s = Math.abs(left);
    clock.textContent = num((left < 0 ? "+" : "") + Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60);
    clock.classList.toggle("hurry", left <= 0);
    if (left <= 0 && !warned) { warned = true; voice.textContent = say("সময় শেষ। বাক্যটি শেষ করে উত্তর দেখুন।", "Time is up. Finish your sentence and open the answer."); }
  }
  function draw() {
    clearInterval(ticking);
    var end = test && over(), writing = test && !end && !test.open;
    form.hidden = !!test; paper.hidden = !test; outcome.hidden = !end;
    pool.forEach(function (q) { q.hidden = true; });
    only.setAttribute("aria-pressed", "false");
    if (!test) return drawForm();
    test.q.map(find).forEach(function (q, i) {
      var now = i === test.n, answer = q.querySelector("details"), went = q.querySelector(".went");
      q.value = i + 1; list.appendChild(q);
      q.hidden = !end && !now;
      answer.hidden = !end && !(now && test.open);
      answer.open = !end && now && test.open;
      went.hidden = !end;
      if (end) went.textContent = (full(i) ? say("সব ছিল। ", "Everything was there. ")
        : say("বাদ পড়েছে: ", "Missing: ") + MISSING.filter(function (m, k) { return test.t[i][k] !== "1"; }).join(", ") + say("। ", ". ")) + say("সময় ", "Time ") + long(test.s[i]) + say("।", ".");
    });
    paper.classList.toggle("testing", writing);
    bar.hidden = end; hint.hidden = show.hidden = !writing; check.hidden = end || writing;
    if (end) return drawOutcome();
    tally.textContent = say("প্রশ্ন ", "Question ") + num(test.n + 1) + "/" + num(test.q.length);
    clock.hidden = !writing || !test.pace; warned = false;
    if (writing) { drawClock(); if (test.pace) ticking = setInterval(drawClock, 250); return; }
    var last = test.n === test.q.length - 1;
    boxes.forEach(function (b, k) { b.checked = test.t[test.n][k] === "1"; });
    check.querySelector(".took").textContent = say("আপনার লেগেছে ", "You took ") + long(test.s[test.n]) + say("।", ".");
    next.textContent = last ? say("ফল দেখুন", "See the result") : say("পরের প্রশ্ন", "Next question");
  }
  function drawOutcome() {
    var n = test.q.length, good = test.q.filter(function (id, i) { return full(i); }).length, line = outcome.querySelector(".revise"), seen = {};
    var late = test.s.filter(function (s) { return test.pace && s > test.pace; }).length, mean = Math.round(test.s.reduce(function (a, b) { return a + b; }, 0) / n);
    outcome.querySelector("h2").textContent = say(num(n) + "টির মধ্যে " + num(good) + "টিতে সব ছিল", good + " of " + n + (n === 1 ? " answer" : " answers") + " had everything");
    outcome.querySelector("p").textContent = say("প্রতি প্রশ্নে গড়ে " + long(mean) + "।", "Average time " + long(mean) + " for each question.") +
      (late ? say(" সময় পেরিয়েছে " + num(late) + "টিতে।", " Over the time in " + late + ".") : "");
    line.textContent = "";
    test.q.forEach(function (id, i) {
      if (!full(i)) all(find(id), ".more a").forEach(function (a) {
        var to = a.getAttribute("href");
        if (seen[to]) return;
        line.append(Object.keys(seen).length ? ", " : say("আবার পড়ুন: ", "Read again: "), a.cloneNode(true));
        seen[to] = true;
      });
    });
    line.hidden = only.hidden = good === n;
  }
  function top(node) { node.focus({ preventScroll: true }); node.scrollIntoView({ behavior: "instant" }); }
  function keepPast() {
    past[test.q[test.n]] = full(test.n) ? 1 : 0;
    write(PAST, past);
  }
  function forget() {
    test = null;
    try { localStorage.removeItem(KEY); } catch (e) {}
    draw();
    window.scrollTo({ top: 0, behavior: "instant" });
    form.elements.topic.focus({ preventScroll: true });
  }

  form.addEventListener("change", drawForm);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bag = fits();
    if (!bag.length) return;
    for (var i = bag.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = bag[i];
      bag[i] = bag[j]; bag[j] = x;
    }
    test = { q: bag.slice(0, +form.elements.many.value).map(function (q) { return q.dataset.q; }), n: 0, from: Date.now(), open: false, pace: +form.elements.pace.value, s: [], t: [] };
    write(KEY, test); draw(); top(paper);
  });
  show.addEventListener("click", function () {
    if (!test || over() || test.open) return;
    test.s.push(Math.max(0, Math.round((Date.now() - test.from) / 1000)));
    test.t.push("000"); test.open = true;
    write(KEY, test); draw();
    find(test.q[test.n]).querySelector("summary").focus({ preventScroll: true });
  });
  boxes.forEach(function (b) {
    b.addEventListener("change", function () {
      test.t[test.n] = boxes.map(function (x) { return x.checked ? "1" : "0"; }).join("");
      write(KEY, test);
    });
  });
  next.addEventListener("click", function () {
    if (!test || !test.open) return;
    keepPast();
    test.n++; test.open = false; test.from = Date.now();
    write(KEY, test); draw(); top(over() ? outcome : paper);
  });
  finish.addEventListener("click", function () {
    if (!test.open && !confirm(say("এই প্রশ্নটি ধরা হবে না। শেষ করবেন?", "This question will not count. Finish anyway?"))) return;
    if (test.open) { keepPast(); test.n++; test.open = false; }
    if (!test.n) return forget();
    test.q = test.q.slice(0, test.n);
    write(KEY, test); draw(); top(outcome);
  });
  only.addEventListener("click", function () {
    var on = only.getAttribute("aria-pressed") !== "true";
    only.setAttribute("aria-pressed", String(on));
    test.q.forEach(function (id, i) { find(id).hidden = on && full(i); });
  });
  one(".again-new").addEventListener("click", forget);

  test = load();
  draw();
})();
