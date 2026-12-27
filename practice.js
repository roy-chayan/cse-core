/* The MCQ practice page, both languages: picks questions at random or takes one whole paper,
   runs the clock, then shows the result.
   The page holds every question that can be asked, <li data-q="o-2026-01-03-12" data-a="B" data-topic="sql" data-post="officer">.
   The test is kept in this browser, so a reload or the other language goes on with the same one.
   The clock goes by the time of day: it does not stop while the page is closed.
   Questions that were missed are kept too, for the choice "Ones I missed". */
(function () {
  var bn = document.documentElement.lang === "bn", KEY = "csecore-practice", MISSED = "csecore-practice-missed", REST = 3 * 86400000;
  function say(b, e) { return bn ? b : e; }
  function num(n) { return bn ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(n); }
  function one(what) { return document.querySelector(what); }
  function all(node, what) { return [].slice.call(node.querySelectorAll(what)); }
  var form = one(".sift"), paper = one(".test-paper"), list = one(".test-paper .qs"), outcome = one(".outcome");
  var tally = one(".tally"), clock = one(".time-left"), finish = one(".finish"), only = one(".only-wrong");
  var pool = all(list, "li[data-q]"), test = null, ticking = 0, warned = false;
  var voice = document.createElement("p");
  voice.className = "skip"; voice.setAttribute("aria-live", "polite");
  document.body.appendChild(voice);

  /* test = { q: ids in order, p: one letter for each, "-" when not answered,
              from: when it began, end: when time is up or 0, took: seconds used, once it is finished } */
  /* missed = { id: [how many times right since it was missed, when it may be asked again] } */
  function missed() {
    var m = null;
    try { m = JSON.parse(localStorage.getItem(MISSED)); } catch (e) {}
    return m && typeof m === "object" && !Array.isArray(m) ? m : {};
  }
  function keepMissed() {
    var m = missed(), now = Date.now(), last = test.p.replace(/-+$/, "").length;
    test.q.forEach(function (id, i) {
      if (right(find(id), i)) {
        if (!m[id] || m[id][1] > now) return;
        if (m[id][0]) delete m[id]; else m[id] = [1, now + REST];
      } else if (i < last) m[id] = [0, now]; /* not the ones after the last answer: the reader never reached them */
    });
    try { localStorage.setItem(MISSED, JSON.stringify(m)); } catch (e) {}
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(test)); } catch (e) {} }
  function load() {
    var t = null;
    try { t = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    var good = t && Array.isArray(t.q) && t.q.length && typeof t.p === "string" && t.p.length === t.q.length && t.from > 0 && t.end >= 0 &&
      t.q.every(function (id, i) { return find(id) && t.q.indexOf(id) === i; });
    return good ? t : null;
  }
  function find(id) { return pool.filter(function (q) { return q.dataset.q === id; })[0]; }
  function done() { return typeof test.took === "number"; }
  function right(q, i) { return q.dataset.a === test.p[i]; }
  function asked() { return test.q.map(find); }
  function long(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return ((m ? num(m) + say(" মিনিট ", " min ") : "") + (r || !m ? num(r) + say(" সেকেন্ড", " s") : "")).trim();
  }

  function drawQuestion(q, i) {
    var pick = test.p[i], key = q.dataset.a, over = done(), why = q.querySelector(".why");
    all(q, ".opts button").forEach(function (b, k) {
      var letter = "ABCDE"[k];
      b.className = !over ? "" : letter === key ? "right" : letter === pick ? "wrong" : "";
      if (over) { b.setAttribute("aria-disabled", "true"); b.removeAttribute("aria-pressed"); }
      else { b.removeAttribute("aria-disabled"); b.setAttribute("aria-pressed", String(letter === pick)); }
    });
    why.hidden = !over;
    why.querySelector("strong").textContent = pick === "-" ? say("উত্তর দেননি। ঠিক উত্তর " + key + "।", "Not answered. The right answer is " + key + ".")
      : pick === key ? say("ঠিক।", "Right.") : say("ভুল। ঠিক উত্তর " + key + "।", "Wrong. The right answer is " + key + ".");
  }
  function drawTally() {
    var n = test.p.replace(/-/g, "").length;
    tally.textContent = say("উত্তর ", "Answered ") + num(n) + "/" + num(test.q.length);
  }
  function drawClock() {
    if (!test || done() || !test.end) return;
    var left = Math.max(0, Math.ceil((test.end - Date.now()) / 1000));
    var s = left % 60;
    clock.textContent = num(Math.floor(left / 60) + ":" + (s < 10 ? "0" : "") + s);
    clock.classList.toggle("hurry", left <= 60);
    if (left <= 60 && !warned) { warned = true; voice.textContent = say("আর ১ মিনিট বা তার কম বাকি।", "One minute or less left."); }
    if (!left) end();
  }

  /* The questions that fit the choices in the form. A whole paper keeps its own order. */
  function fits() {
    var f = form.elements, m = missed(), now = Date.now();
    return pool.filter(function (q) {
      var id = q.dataset.q;
      if (f.sheet.value) return id.slice(0, id.lastIndexOf("-")) === f.sheet.value;
      return (!f.topic.value || q.dataset.topic === f.topic.value) && (!f.post.value || q.dataset.post === f.post.value) && (!f.which.value || (m[id] && m[id][1] <= now));
    });
  }
  function drawForm() {
    var f = form.elements, n = fits().length, m = missed(), due = f.which.value && !f.sheet.value, text;
    ["post", "which", "topic", "many"].forEach(function (k) { f[k].disabled = !!f.sheet.value; });
    text = f.sheet.value ? say("আসল ক্রমে " + num(n) + "টি প্রশ্ন।", n + " questions, in their own order.") : say(num(n) + "টি প্রশ্ন আছে।", n + (n === 1 ? " question fits." : " questions fit."));
    if (due) {
      var rest = Object.keys(m).filter(function (id) { return find(id) && m[id][1] > Date.now(); });
      text = n ? say(num(n) + "টি প্রশ্ন আবার করার সময় হয়েছে।", n + (n === 1 ? " question is" : " questions are") + " ready to try again.") : say("এখন আবার করার কিছু নেই।", "Nothing to try again now.");
      if (rest.length) {
        var days = Math.ceil((Math.min.apply(null, rest.map(function (id) { return m[id][1]; })) - Date.now()) / 86400000);
        text += say(" বিশ্রামে আছে " + num(rest.length) + "টি, প্রথমটি ফিরবে " + num(days) + " দিনের মধ্যে।", " " + rest.length + " resting, the first is back within " + days + (days === 1 ? " day." : " days."));
      }
    }
    form.querySelector("[role=status]").textContent = text;
    form.querySelector("[type=submit]").disabled = !n;
  }

  function draw() {
    clearInterval(ticking);
    form.hidden = !!test; paper.hidden = !test; outcome.hidden = !test || !done();
    pool.forEach(function (q) { q.hidden = true; });
    only.setAttribute("aria-pressed", "false");
    if (!test) return drawForm();
    asked().forEach(function (q, i) { q.hidden = false; q.value = i + 1; list.appendChild(q); drawQuestion(q, i); });
    paper.classList.toggle("testing", !done());
    one(".test-paper .score").hidden = done();
    if (done()) return drawOutcome();
    drawTally();
    clock.hidden = !test.end; warned = false;
    drawClock();
    if (!done() && test.end) ticking = setInterval(drawClock, 250);
  }
  function drawOutcome() {
    var qs = asked(), n = qs.length, good = qs.filter(right).length, blank = test.p.split("-").length - 1, bad = n - good - blank;
    var late = test.end && test.took * 1000 >= test.end - test.from;
    outcome.querySelector("h2").textContent = say(num(n) + "টির মধ্যে " + num(good) + "টি ঠিক", good + " right out of " + n);
    outcome.querySelector("p").textContent = (late ? say("সময় শেষ। ", "Time is up. ") : "") +
      say("ভুল " + num(bad) + "টি, উত্তর দেননি " + num(blank) + "টি। সময় লেগেছে " + long(test.took) + "।",
        bad + " wrong, " + blank + " not answered. Time used: " + long(test.took) + ".");
    outcome.querySelector(".marks").hidden = !bad;
    outcome.querySelector(".marks span").textContent = say("প্রতি ভুলে ০.২৫ কাটলে নম্বর হতো " + num(good - bad / 4) + "।", "With 0.25 taken off for each wrong answer, your mark would be " + (good - bad / 4) + ".");
    /* The topics to read again, the weakest first. */
    var miss = {}, line = outcome.querySelector(".revise");
    qs.forEach(function (q, i) { if (!right(q, i)) miss[q.dataset.topic] = (miss[q.dataset.topic] || 0) + 1; });
    line.textContent = "";
    Object.keys(miss).sort(function (a, b) { return miss[b] - miss[a]; }).forEach(function (t, i) {
      var a = document.createElement("a"), o = form.elements.topic.querySelector('option[value="' + t + '"]');
      a.href = "topics.html#" + t;
      a.textContent = o.text.replace(/ \([^)]*\)$/, "");
      line.append(i ? ", " : say("আবার দেখুন: ", "Look at these again: "), a, " (" + num(miss[t]) + ")");
    });
    line.hidden = only.hidden = good === n;
  }
  function end() {
    if (!test || done()) return;
    var now = test.end ? Math.min(Date.now(), test.end) : Date.now();
    test.took = Math.max(0, Math.round((now - test.from) / 1000));
    save(); keepMissed(); draw();
    outcome.focus({ preventScroll: true });
    outcome.scrollIntoView({ behavior: "instant" });
  }

  form.addEventListener("change", drawForm);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var pace = +form.elements.pace.value, whole = !!form.elements.sheet.value, bag = fits();
    if (!bag.length) return drawForm();
    if (!whole) for (var i = bag.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = bag[i];
      bag[i] = bag[j]; bag[j] = x;
    }
    if (!whole) bag = bag.slice(0, +form.elements.many.value);
    var now = Date.now();
    test = { q: bag.map(function (q) { return q.dataset.q; }), p: bag.map(function () { return "-"; }).join(""), from: now, end: pace ? now + pace * bag.length * 1000 : 0 };
    save(); draw();
    paper.focus({ preventScroll: true });
    paper.scrollIntoView({ behavior: "instant" });
  });
  pool.forEach(function (q) {
    all(q, ".opts button").forEach(function (b, k) {
      b.addEventListener("click", function () {
        drawClock(); /* a click that comes after the time is up does not count */
        if (!test || done()) return;
        var i = test.q.indexOf(q.dataset.q), letter = "ABCDE"[k];
        /* Pressing the same option again takes the answer back. */
        test.p = test.p.slice(0, i) + (test.p[i] === letter ? "-" : letter) + test.p.slice(i + 1);
        drawQuestion(q, i); drawTally(); save();
      });
    });
  });
  finish.addEventListener("click", function () {
    var blank = test.p.split("-").length - 1;
    if (blank && !confirm(say(num(blank) + "টি প্রশ্নের উত্তর দেননি। তবু শেষ করবেন?", blank + (blank === 1 ? " question has" : " questions have") + " no answer. Finish anyway?"))) return;
    end();
  });
  only.addEventListener("click", function () {
    var on = only.getAttribute("aria-pressed") !== "true";
    only.setAttribute("aria-pressed", String(on));
    asked().forEach(function (q, i) { q.hidden = on && right(q, i); });
  });
  one(".again-new").addEventListener("click", function () {
    test = null;
    try { localStorage.removeItem(KEY); } catch (e) {}
    draw();
    window.scrollTo({ top: 0, behavior: "instant" });
    form.elements.sheet.focus({ preventScroll: true });
  });

  test = load();
  draw();
})();
