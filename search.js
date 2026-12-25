/* The search box, on every page. theme.js loads this file; the word list (search-bn.js or search-en.js) is loaded the first time the box opens. */
(function () {
  var english = document.documentElement.lang === "en", base = document.currentScript.src.replace(/[^\/]*$/, "");
  function say(bn, en) { return english ? en : bn; }
  function number(n) { return n.toLocaleString(say("bn-BD", "en-US")); }
  function safe(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function words(s) { return s.normalize("NFC").toLowerCase().replace(/['’]/g, "").match(/[a-z0-9\u0980-\u09ff+#]+/g) || []; }

  /* ---------- the button and the box ---------- */
  var glass = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.500"/><path d="M15.500 15.500 21 21"/></svg>';
  var button = document.createElement("button"), box = document.createElement("dialog");
  button.type = "button"; button.className = "find-open";
  button.title = say("খুঁজুন ( / )", "Search ( / )");
  button.setAttribute("aria-label", say("Lesson খুঁজুন", "Search the lessons"));
  button.innerHTML = glass + "<span>" + say("খুঁজুন", "Search") + "</span>";
  var nav = document.querySelector(".bar nav");
  nav.insertBefore(button, nav.firstChild);

  box.className = "find";
  box.setAttribute("aria-label", say("Lesson খুঁজুন", "Search the lessons"));
  box.innerHTML = '<div class="find-top">' + glass + '<input type="text" role="searchbox" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="' + say("কী খুঁজছেন", "What to look for") +
    '" placeholder="' + say("যেমন deadlock, subnet", "Such as deadlock, subnet") + '"><button type="button">' + say("বন্ধ", "Close") + '</button></div><p class="find-note" role="status"></p><ul class="find-list"></ul>';
  document.body.appendChild(box);
  var input = box.querySelector("input"), note = box.querySelector(".find-note"), list = box.querySelector(".find-list");
  var hint = say("Lesson-এর নাম বা যেকোনো technical শব্দ লিখুন।", "Type the name of a lesson or any technical word.");

  /* ---------- the word list ---------- */
  var lessons = null, asked = false, known = {};
  // Words of a name, and the same name written as one word: "K-map" gives k, map and kmap.
  function names(s) {
    var out = [];
    s.split("|").forEach(function (n) { var w = words(n); out = out.concat(w); if (w.length > 1) out.push(w.join("")); });
    return out;
  }
  function ready() {
    lessons = window.CORE_SEARCH.map(function (l) {
      return { page: l[0], title: l[1], subject: l[2], about: l[3], whole: words(l[1]).join(" "), name: names(l[1] + "|" + l[4]), side: words(l[2] + " " + l[3]), told: " " + words(l[3]).join(" ") + " ",
        parts: l[5].map(function (p) { return { id: p[0], head: p[1], heads: names(p[1]), terms: names(p[2]), words: p[3].split(" ") }; }) };
    });
    lessons.forEach(function (l) {
      function learn(w, weight) { if (w.length > 3) known[w] = (known[w] || 0) + weight; }
      l.name.forEach(function (w) { learn(w, 20); });
      l.parts.forEach(function (p) { p.heads.concat(p.terms).forEach(function (w) { learn(w, 5); }); p.words.forEach(function (w) { learn(w, 1); }); });
    });
  }
  function fetchWords() {
    if (asked) return;
    asked = true;
    var s = document.createElement("script");
    s.src = base + "search-" + (english ? "en" : "bn") + ".js";
    s.onload = function () { ready(); show(); };
    s.onerror = function () { asked = false; s.remove(); note.textContent = say("শব্দের তালিকা আনা গেল না। Internet দেখে আবার খুলুন।", "The word list did not load. Check the internet and open this again."); };
    document.head.appendChild(s);
  }

  /* ---------- finding ---------- */
  // 2 when the word is there, 1 when a word starts with it, 0 when neither.
  function has(list, w) {
    var best = 0;
    for (var i = 0; i < list.length; i++) { if (list[i] === w) return 2; if (!best && list[i].indexOf(w) === 0) best = 1; }
    return best;
  }
  function find(query) {
    var found = [], joined = query.join("");
    lessons.forEach(function (l) {
      // Each word of the query must be in the lesson's name or in the part.
      var top = query.map(function (w) { return [0, 20, 60][has(l.name, w)] || has(l.side, w); }), whole = has(l.name, joined);
      var parts = l.parts.map(function (p, i) {
        var own = 0, sum = 0, all = true;
        query.forEach(function (w, k) {
          var s = Math.max(12 * has(p.heads, w), 7 * has(p.terms, w), 2 * has(p.words, w));
          own += s; sum += Math.max(s, top[k]);
          if (!s && !top[k]) all = false;
        });
        if (query.length > 1) { var one = Math.max(60 * has(p.heads, joined), 50 * has(p.terms, joined), 40 * has(p.words, joined)); if (one) { all = true; own += one; sum += one; } }
        return { part: p, at: i, own: own, score: all ? sum : 0 };
      }).filter(function (p) { return p.score; }).sort(function (a, b) { return b.score - a.score || a.at - b.at; });
      var byName = whole ? 60 * whole : top.every(Boolean) ? top.reduce(function (a, b) { return a + b; }, 0) : 0;
      if (l.whole === query.join(" ")) byName += 100;
      if (query.length > 1 && l.told.indexOf(" " + query.join(" ") + " ") >= 0) byName += 40;   // the lesson's own description has the phrase
      if (byName || parts.length) found.push({ lesson: l, score: byName + (parts[0] ? parts[0].score + 5 * Math.min(parts.length, 6) : 0), parts: parts.filter(function (p) { return p.own; }).slice(0, 3) });
    });
    return found.sort(function (a, b) { return b.score - a.score; });
  }
  // How many letters must change to make b from a; stops counting above the limit. Two swapped neighbours count as one.
  function apart(a, b, limit) {
    if (Math.abs(a.length - b.length) > limit) return limit + 1;
    var before = [], last = [], row = [], i, j;
    for (j = 0; j <= b.length; j++) last[j] = j;
    for (i = 1; i <= a.length; i++) {
      row = [i];
      for (j = 1; j <= b.length; j++) {
        row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
      }
      before = last; last = row;
    }
    return last[b.length];
  }
  function mend(w) {
    if (w.length < 4) return w;
    var limit = w.length > 7 ? 2 : 1, best = w, low = limit + 1, weight = 0;
    Object.keys(known).forEach(function (k) {
      var d = k.indexOf(w) === 0 ? 0 : apart(w, k, limit);
      if (d < low || d === low && d <= limit && known[k] > weight) { low = d; best = d ? k : w; weight = known[k]; }
    });
    return best;
  }

  /* ---------- showing ---------- */
  function show() {
    var query = words(input.value), typed = query.join(" "), found;
    list.innerHTML = "";
    if (!query.length) { note.textContent = hint; return; }
    if (!lessons) { note.textContent = say("একটু অপেক্ষা করুন…", "One moment…"); return; }
    found = find(query);
    if (!found.length) { query = query.map(mend); if (query.join(" ") !== typed) found = find(query); }
    while (!found.length && query.length > 1) {   // leave out words that are nowhere, then the shortest
      var some = query.filter(function (w) { return find([w]).length; });
      if (some.length === query.length) { some.sort(function (a, b) { return b.length - a.length; }); some.pop(); }
      if (!some.length) break;
      query = some; found = find(query);
    }
    if (!found.length) { note.textContent = say("কিছু পাওয়া গেল না। English বানানে বা অন্য শব্দে লিখে দেখুন।", "Nothing found. Try another word."); return; }
    var more = found.length > 12, n = number(found.length);
    note.textContent = (query.join(" ") !== typed ? say("“" + query.join(" ") + "” ধরে খোঁজা হলো। ", "Searched for “" + query.join(" ") + "”. ") : "") +
      say(n + "টি lesson-এ আছে" + (more ? ", সেরা ১২টি দেখানো হলো।" : "।"), "In " + n + (found.length === 1 ? " lesson" : " lessons") + (more ? ", the best 12 are shown." : "."));
    list.innerHTML = found.slice(0, 12).map(function (f) {
      var href = base + (english ? "en/" : "") + f.lesson.page + ".html";
      return '<li><a class="find-lesson" href="' + href + '"><b>' + safe(f.lesson.title) + "</b> <small>" + safe(f.lesson.subject) + "</small></a>" +
        f.parts.map(function (p) { return '<a href="' + href + "#" + p.part.id + '">' + safe(p.part.head) + "</a>"; }).join("") + "</li>";
    }).join("");
    list.scrollTop = 0;
  }
  function open() {
    if (box.open) return;
    box.showModal(); input.focus(); input.select();
    show(); fetchWords();
  }
  button.addEventListener("click", open);
  box.querySelector(".find-top button").addEventListener("click", function () { box.close(); });
  input.addEventListener("input", show);
  box.addEventListener("click", function (e) {
    // The dark part around the box belongs to the dialog itself. A result on this same page must close it too.
    if (e.target === box || e.target.closest("a")) box.close();
  });
  box.addEventListener("keydown", function (e) {
    var all = [].slice.call(list.querySelectorAll("a")), at = all.indexOf(document.activeElement);
    if (e.key === "Enter" && e.target === input && !e.isComposing && all[0]) { e.preventDefault(); all[0].click(); }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" || !all.length) return;
    e.preventDefault();
    at += e.key === "ArrowDown" ? 1 : -1;
    if (at < 0) input.focus(); else all[Math.min(at, all.length - 1)].focus();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    e.preventDefault(); open();
  });
})();
