/* The search box, on every page. theme.js loads this file; the word lists (search-bn.js or search-en.js for the lessons, search-questions.js for the past questions, search-bangla.js for technical words in Bangla letters) are loaded the first time the box opens. */
(function () {
  var english = document.documentElement.lang === "en", base = document.currentScript.src.replace(/[^\/]*$/, "");
  function say(bn, en) { return english ? en : bn; }
  function number(n) { return n.toLocaleString(say("bn-BD", "en-US")); }
  function safe(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function words(s) { return s.normalize("NFC").toLowerCase().replace(/['’\u200c\u200d]/g, "").match(/[a-z0-9\u0980-\u09ff+#]+/g) || []; }

  /* ---------- the button and the box ---------- */
  var glass = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.500"/><path d="M15.500 15.500 21 21"/></svg>';
  var button = document.createElement("button"), box = document.createElement("dialog");
  button.type = "button"; button.className = "find-open";
  button.title = say("খুঁজুন ( / )", "Search ( / )");
  button.setAttribute("aria-label", say("Lesson আর প্রশ্ন খুঁজুন", "Search the lessons and questions"));
  button.innerHTML = glass + "<span>" + say("খুঁজুন", "Search") + "</span>";
  var nav = document.querySelector(".bar nav");
  nav.insertBefore(button, nav.firstChild);

  box.className = "find";
  box.setAttribute("aria-label", say("Lesson আর প্রশ্ন খুঁজুন", "Search the lessons and questions"));
  box.innerHTML = '<div class="find-top">' + glass + '<input type="text" role="searchbox" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="' + say("কী খুঁজছেন", "What to look for") +
    '" placeholder="' + say("যেমন deadlock, সাবনেট", "Such as deadlock, subnet") + '"><button type="button">' + say("বন্ধ", "Close") + '</button></div><div class="find-tabs" role="group" hidden><button type="button"></button><button type="button"></button></div><p class="find-note" role="status"></p><ul class="find-list"></ul>';
  document.body.appendChild(box);
  var input = box.querySelector("input"), note = box.querySelector(".find-note"), list = box.querySelector(".find-list"), tabs = box.querySelector(".find-tabs");
  var hint = say("Lesson-এর নাম বা যেকোনো technical শব্দ লিখুন।", "Type the name of a lesson or any technical word.");

  /* ---------- the word list ---------- */
  var lessons = null, questions = null, asked = false, known = {}, knownQ = {}, sounds = {};
  var view = /\/questions\//.test(location.pathname) ? 1 : 0;   // the tab that opens first: 0 lessons, 1 questions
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
  function readyQ() {
    var papers = window.CORE_PAPERS;
    questions = window.CORE_QUESTIONS.map(function (q) {
      var p = papers[q[0]], w = words(q[2]);
      function learn(x, weight) { if (x.length > 3) knownQ[x] = (knownQ[x] || 0) + weight; }
      var about = q[3].split(" "), inside = q[4].split(" ");
      w.concat(about).forEach(function (x) { learn(x, 2); }); inside.forEach(function (x) { learn(x, 1); });
      return { href: base + (english ? "en/" : "") + "questions/" + p[0] + ".html#" + p[1] + "-q" + q[1], paper: say(p[2], p[3]), when: p[1], number: q[1], text: q[2], told: " " + w.join(" ") + " ",
        own: w, two: w.slice(1).map(function (x, i) { return w[i] + x; }), about: about, inside: inside };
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
    var q = document.createElement("script");   // without this file the box still finds lessons
    q.src = base + "search-questions.js";
    q.onload = function () { readyQ(); show(); };
    document.head.appendChild(q);
    var b = document.createElement("script");
    b.src = base + "search-bangla.js";
    b.onload = function () {
      window.CORE_BANGLA.forEach(function (line) {
        var at = line.split(": ");
        at[1].split(", ").forEach(function (w) { sounds[sound(words(w).join(""))] = words(at[0]); });
      });
      show();
    };
    document.head.appendChild(b);
  }

  /* ---------- Bangla letters ---------- */
  // One form for spellings that sound alike: ডাটাবেজ and ডাটাবেয, লেয়ার and লেআর, অ্যারে and এরে.
  function sound(w) {
    return w.normalize("NFC").replace(/\u09af\u09bc|\u09df/g, "").replace(/[ড\u09dcঢ\u09dd]\u09bc|[\u09dc\u09dd]/g, "র").replace(/্যা/g, "ে").replace(/্য/g, "").replace(/[্ঁঃ\u09bcঅ]/g, "")
      .replace(/[ঈইী]/g, "ি").replace(/[ঊউূ]/g, "ু").replace(/আ/g, "া").replace(/এ/g, "ে").replace(/ও/g, "ো").replace(/[শষ]/g, "স").replace(/য/g, "জ").replace(/ণ/g, "ন").replace(/ৎ/g, "ত")
      .replace(/ং/g, "ঙ").replace(/ঙগ/g, "ঙ").replace(/(.)\1+/g, "$1");
  }
  var ending = "(গুলোর|গুলো|গুলি|টির|টি|টা|ের|ে|কে|তে|র)", ends = new RegExp(ending + "$"), whole = new RegExp("^" + ending + "?$"), small = " কী কি কাকে বলে কেন কিভাবে কীভাবে কখন কোথায় মানে এর ও আর এবং বা কত কয়টি কাজ করে হয় হলে নিয়ে জন্য থেকে পার্থক্য ব্যাখ্যা উদাহরণ সংজ্ঞা লিখুন লেখ প্রকার যেন জেনে রও ".normalize("NFC");
  function heard(w, loose) {   // w: one word, or two or three written apart, joined
    if (small.indexOf(" " + w + " ") >= 0) return null;
    var s = sound(w), t = s, best = null, low;
    if (sounds[s]) return sounds[s];
    while (ends.test(t) && t.replace(ends, "").length > 1) { t = t.replace(ends, ""); if (sounds[t]) return sounds[t]; }
    if (!loose || s.length < 4) return null;
    low = (s.length > 7 ? 2 : 1) + 1;
    [s, t].forEach(function (x) { if (x.length > 3) Object.keys(sounds).forEach(function (k) { var d = k.length > 3 ? apart(x, k, low - 1) : 9; if (d < low) { low = d; best = sounds[k]; } }); });
    return best;
  }
  // The query with its Bangla spellings turned into the words the site uses. Small words such as "কী" go when a technical word is found.
  function latin(query, loose) {
    var out = [], hit = false, i = 0, k, got;
    while (i < query.length) {
      got = null;
      if (/^[০-৯]+$/.test(query[i])) { got = [query[i].replace(/./g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); })]; k = 1; }
      else for (k = Math.min(3, query.length - i); k > 0; k--) {
        var some = query.slice(i, i + k);
        if (some.every(function (w) { return /[ঀ-৿]/.test(w); }) && (got = heard(some.join(""), loose && k < 3))) break;
      }
      if (got) { hit = true; out = out.concat(got); i += k; } else out.push(query[i++]);
    }
    return hit ? out.filter(function (w) { return small.indexOf(" " + w + " ") < 0; }) : out;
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
  // The questions that have every word of the query, or the query as one word ("k map" finds K-map). The newest come first among equals.
  function findQ(query) {
    var joined = query.join(""), phrase = " " + query.join(" ") + " ", found = [];
    questions.forEach(function (q) {
      var sum = 0, all = query.every(function (w) {
        var s = Math.max(12 * has(q.own, w), q.two.indexOf(w) >= 0 ? 20 : 0, 6 * has(q.about, w), 4 * has(q.inside, w));
        sum += s; return s;
      });
      if (!all) sum = 0;
      if (query.length > 1) { if (q.told.indexOf(phrase) >= 0) sum += 30; else if (has(q.own, joined) === 2) sum += 24; }
      if (sum) found.push({ q: q, score: sum });
    });
    return found.sort(function (a, b) { return b.score - a.score || (a.q.when < b.q.when ? 1 : a.q.when > b.q.when ? -1 : a.q.number - b.q.number); });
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
  function mend(w, known) {
    if (w.length < 4) return w;
    var limit = w.length > 7 ? 2 : 1, best = w, low = limit + 1, weight = 0;
    Object.keys(known).forEach(function (k) {
      var d = k.indexOf(w) === 0 ? 0 : apart(w, k, limit);
      if (d < low || d === low && d <= limit && known[k] > weight) { low = d; best = d ? k : w; weight = known[k]; }
    });
    return best;
  }

  /* ---------- showing ---------- */
  /* What a query finds. When nothing has it, spelling is mended and words that are nowhere are left out. */
  function look(query, find, known) {
    var typed = query.join(" "), found = find(query);
    if (!found.length) { query = query.map(function (w) { return mend(w, known); }); if (query.join(" ") !== typed) found = find(query); }
    while (!found.length && query.length > 1) {   // leave out words that are nowhere, then the shortest
      var some = query.filter(function (w) { return find([w]).length; });
      if (some.length === query.length) { some.sort(function (a, b) { return b.length - a.length; }); some.pop(); }
      if (!some.length) break;
      query = some; found = find(query);
    }
    return { found: found, query: query.join(" "), same: query.join(" ") === typed };
  }
  // Lessons that have the Bangla words as typed stay in the results of the translated query: "দশমিক" finds decimal and also দশমিক.
  function keep(r, query) {
    if (r.query === query.join(" ") || !/[ঀ-৿]/.test(query.join(""))) return r;
    var own = find(query).filter(function (f) {
      var l = f.lesson, all = l.name.concat(l.side);
      l.parts.forEach(function (p) { all = all.concat(p.heads, p.terms, p.words); });
      return query.every(function (w) { return all.some(function (x) { return x.indexOf(w) === 0 && whole.test(x.slice(w.length)); }); });
    });
    if (!r.same && own.length) return { found: own, query: query.join(" "), same: true };
    r.found = r.found.concat(own.filter(function (f) { return !r.found.some(function (g) { return g.lesson === f.lesson; }); }));
    return r;
  }
  function show() {
    var query = words(input.value), typed = query.join(" "), both, at, most;
    list.innerHTML = ""; tabs.hidden = true;
    if (!query.length) { note.textContent = hint; return; }
    if (!lessons) { note.textContent = say("একটু অপেক্ষা করুন…", "One moment…"); return; }
    function tabsFor(q) { return [keep(look(q, find, known), query), questions ? look(q, findQ, knownQ) : { found: [] }]; }
    both = tabsFor(latin(query, false));
    if (/[ঀ-৿]/.test(typed) && !both.some(function (r) { return r.found.length && r.same; })) {   // a slip in a Bangla spelling
      var guess = latin(query, true);
      if (guess.join(" ") !== latin(query, false).join(" ")) both = tabsFor(guess);
    }
    if (!both[0].found.length && !both[1].found.length) { note.textContent = say("কিছু পাওয়া গেল না। English বানানে বা অন্য শব্দে লিখে দেখুন।", "Nothing found. Try another word."); return; }
    // The chosen tab, unless the other one is better: this one is empty, or it had to change the words and the other did not.
    at = view;
    if (!both[at].found.length || !both[at].same && both[1 - at].found.length && both[1 - at].same) at = 1 - at;
    tabs.hidden = !questions;
    [].forEach.call(tabs.children, function (b, i) {
      b.textContent = [say("Lesson", "Lessons"), say("আগের প্রশ্ন", "Past questions")][i] + " " + number(both[i].found.length);
      b.setAttribute("aria-pressed", String(i === at)); b.disabled = !both[i].found.length;
    });
    var r = both[at], found = r.found, n = number(found.length); most = at ? 20 : 12;
    var more = found.length > most, shown = number(most);
    note.textContent = (r.query === typed ? "" : say("“" + r.query + "” ধরে খোঁজা হলো। ", "Searched for “" + r.query + "”. ")) + (at ?
      say(n + "টি প্রশ্নে আছে", "In " + n + (found.length === 1 ? " question" : " questions")) : say(n + "টি lesson-এ আছে", "In " + n + (found.length === 1 ? " lesson" : " lessons"))) +
      (more ? say(", সেরা " + shown + "টি দেখানো হলো।", ", the best " + shown + " are shown.") : say("।", "."));
    list.innerHTML = found.slice(0, most).map(at ? function (f) {
      return '<li><a class="find-q" href="' + f.q.href + '"><span lang="en">' + safe(f.q.text) + "</span> <small>" + safe(f.q.paper) + say(", প্রশ্ন ", ", question ") + number(f.q.number) + "</small></a></li>";
    } : function (f) {
      var href = base + (english ? "en/" : "") + f.lesson.page + ".html";
      return '<li><a class="find-lesson" href="' + href + '"><b>' + safe(f.lesson.title) + "</b> <small>" + safe(f.lesson.subject) + "</small></a>" +
        f.parts.map(function (p) { return '<a href="' + href + "#" + p.part.id + '">' + safe(p.part.head) + "</a>"; }).join("") + "</li>";
    }).join("");
    list.scrollTop = 0;
  }
  [].forEach.call(tabs.children, function (b, i) { b.addEventListener("click", function () { view = i; show(); }); });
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
