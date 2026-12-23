/* The two visuals of the Git lesson: how commits and branches grow, and the three places a file can be. */

/* ---------- commits and branches ---------- */
(function () {
  // The commands are really followed by run() below; the words only explain them.
  var STORIES = [
    { name: "branch আর merge", steps: [
      ["git init", "এই folder-এর ইতিহাস রাখা শুরু। এখনো কোনো commit নেই।"],
      ['git commit -m "Page"', "প্রথম ছবি তোলা হলো। main নামটি এখানে।"],
      ['git commit -m "Style"', "দ্বিতীয় commit মনে রাখে তার আগেরটি কে।"],
      ["git switch -c search", "নতুন একটি নাম, search। কোনো file copy হয়নি, শুধু একই commit-এ আরেকটি নাম।"],
      ['git commit -m "Search"', "search এগোল, main যেখানে ছিল সেখানেই। পরীক্ষা চলছে আলাদা পথে।"],
      ["git switch main", "আবার main-এ। Search-এর কাজ folder থেকে উধাও, কিন্তু হারায়নি।"],
      ['git commit -m "Typo"', "এদিকে main-এও একটি কাজ হলো। পথ এখন সত্যিই দুভাগ।"],
      ["git merge search", "দুই পথের কাজ জুড়ে নতুন একটি commit, যার আগের commit দুটি।"],
      ["git branch -d search", "নামটি আর লাগবে না। কাজটুকু ইতিহাসে রয়ে গেছে।"]] },
    { name: "fast-forward", steps: [
      ["git init", "নতুন ইতিহাস।"],
      ['git commit -m "Page"', "প্রথম commit।"],
      ["git switch -c menu", "নতুন branch, একই জায়গা থেকে।"],
      ['git commit -m "Menu"', "menu এগোল।"],
      ['git commit -m "Icons"', "আরও এক ধাপ। main-এ এর মধ্যে কিছুই হয়নি।"],
      ["git switch main", "main এখনো পেছনে।"],
      ["git merge menu", "মেলানোর কিছু নেই, main নামটি শুধু সামনে সরে এলো। নতুন commit লাগল না।"]] },
    { name: "ভুল ফেরানো", steps: [
      ["git init", "নতুন ইতিহাস।"],
      ['git commit -m "Page"', "সব ঠিক আছে।"],
      ['git commit -m "Price"', "এটি push করার পরে ধরা পড়ল, দাম ভুল!"],
      ["git revert HEAD", "আগেরটি মোছা হলো না। উল্টো বদলটি নতুন commit হয়ে যোগ হলো, তাই অন্য কারও ইতিহাস ভাঙে না।"]] }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function parents(all, id) {
    var seen = [id];
    for (var i = 0; i < seen.length; i++) (all[seen[i]] ? all[seen[i]].parents : []).forEach(function (p) { if (seen.indexOf(p) < 0) seen.push(p); });
    return seen;
  }
  function run(steps) {
    var commits = [], branches = {}, head = "main", frames = [{ line: 0, commits: [], branches: {}, head: "main", text: "একটি একটি করে command চালান।" }];
    function add(list) {
      commits = commits.concat({ parents: list, lane: head === "main" ? 0 : 1 });
      branches[head] = commits.length - 1;
    }
    steps.forEach(function (s, i) {
      var word = s[0].split(" "), last = word[word.length - 1];
      branches = Object.assign({}, branches);
      if (word[1] === "commit") add(head in branches ? [branches[head]] : []);
      if (word[1] === "revert") add([branches[head]]);
      if (word[1] === "switch") { if (word[2] === "-c") branches[last] = branches[head]; head = last; }
      if (word[1] === "branch") delete branches[last];
      if (word[1] === "merge") {
        if (parents(commits, branches[last]).indexOf(branches[head]) >= 0) branches[head] = branches[last];
        else add([branches[head], branches[last]]);
      }
      frames.push({ line: i + 1, commits: commits, branches: branches, head: head, text: s[1] });
    });
    return frames;
  }
  function draw(f) {
    var html = "", fresh = f.commits.length > (f.before || 0) ? f.commits.length - 1 : -1;
    function x(i) { return 36 + 66 * i; }
    function y(i) { return f.commits[i].lane ? 142 : 66; }
    f.commits.forEach(function (c, i) {
      c.parents.forEach(function (p) {
        html += '<path class="line" d="M' + x(p) + " " + y(p) + "C" + (x(p) + 34) + " " + y(p) + " " + (x(i) - 34) + " " + y(i) + " " + x(i) + " " + y(i) + '"/>';
      });
    });
    f.commits.forEach(function (c, i) {
      html += '<g class="commit' + (i === fresh ? " now" : "") + '"><circle cx="' + x(i) + '" cy="' + y(i) + '" r="17"/><text x="' + x(i) + '" y="' + (y(i) + 6) + '">' + "ABCDEF"[i] + "</text></g>";
    });
    Object.keys(f.branches).forEach(function (n) {
      var i = f.branches[n], w = 10 * n.length + 16, top = y(i) + (n === "main" ? -52 : 26);
      html += '<g class="branch' + (n === f.head ? " now" : "") + '"><rect x="' + (x(i) - w / 2) + '" y="' + top + '" width="' + w + '" height="26" rx="13"/><text x="' + x(i) + '" y="' + (top + 18) + '">' + n + "</text></g>";
    });
    $("graph").innerHTML = html;
    $("graph").dataset.state = JSON.stringify([f.commits.map(function (c) { return c.parents; }), f.branches, f.head]);
    $("code").innerHTML = Lesson.lines(STORIES[at].steps.map(function (s) { return s[0]; }), f.line);
    $("status").textContent = f.text;
    $("opcost").textContent = f.commits.length;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    var frames = run(STORIES[at].steps);
    frames.forEach(function (f, i) { f.before = i ? frames[i - 1].commits.length : 0; });
    load(frames);
  }
  load = Lesson.stepper(2300, draw);
  $("ops").innerHTML = STORIES.map(function (p, i) { return '<button type="button" data-op="' + i + '">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- three places ---------- */
(function () {
  var FILES = ["page.html", "style.css"], PLACES = [["work", "Folder", "যেখানে লিখছেন"], ["stage", "Staging", "পরের ছবিতে যা থাকবে"], ["repo", "শেষ commit", "পাকাপাকি রাখা"]];
  var ACTS = [["edit", 0, "page.html বদলান"], ["edit", 1, "style.css বদলান"], ["add", 0, "git add page.html"], ["add", 1, "git add style.css"], ["commit", 0, "git commit"]];
  var state = FILES.map(function () { return { work: 1, stage: 1, repo: 1, last: 1 }; });
  function $(id) { return document.getElementById(id); }
  function draw(text) {
    $("places").innerHTML = PLACES.map(function (p, k) {
      return "<div><h4>" + p[1] + "</h4><small>" + p[2] + "</small>" + FILES.map(function (f, i) {
        var next = PLACES[k + 1], ahead = next && state[i][p[0]] !== state[i][next[0]];
        return '<p class="' + (ahead ? "now" : "") + '"><span>' + f + "</span><b>v" + state[i][p[0]] + "</b></p>";
      }).join("") + "</div>";
    }).join("");
    var lines = state.map(function (s, i) {
      return s.work === s.stage && s.stage === s.repo ? "" : (s.stage !== s.repo ? "M" : " ") + (s.work !== s.stage ? "M" : " ") + " " + FILES[i];
    }).filter(Boolean);
    $("short").textContent = lines.join("\n") || "(কিছুই বাকি নেই)";
    $("verdict").textContent = text;
  }
  $("acts").innerHTML = ACTS.map(function (a, i) { return '<button type="button" data-a="' + i + '">' + a[2] + "</button>"; }).join("");
  $("acts").addEventListener("click", function (e) {
    var b = e.target.closest("button"), a, s, ready, left;
    if (!b) return;
    a = ACTS[b.dataset.a]; s = state[a[1]];
    if (a[0] === "edit") {
      s.work = ++s.last;
      draw(s.stage !== s.repo ? "add করার পরে আবার বদলালেন। Staging-এ রইল আগেরটিই, নতুনটি নয়।" : "বদলটি এখনো শুধু আপনার folder-এ। Git দেখছে, কিন্তু রাখেনি।");
    } else if (a[0] === "add") {
      var same = s.work === s.stage;
      s.stage = s.work;
      draw(same ? "নতুন কিছু ছিল না।" : "বলে দিলেন, পরের ছবিতে এটি থাকবে।");
    } else {
      ready = state.filter(function (x) { return x.stage !== x.repo; }).length;
      left = state.filter(function (x) { return x.stage !== x.work; }).length;
      state.forEach(function (x) { x.repo = x.stage; });
      draw(!ready ? (left ? "Staging-এ নতুন কিছু নেই, তাই commit হলো না। আগে git add।" : "নতুন কিছুই নেই, commit হলো না।") :
        left ? "শুধু staging-এর জিনিসই গেল। যা add করেননি, তা folder-এই রয়ে গেছে।" : "ছবি তোলা হলো। এই অবস্থায় যেকোনো দিন ফেরা যাবে।");
    }
  });
  state[0].work = state[0].last = state[0].stage = 2;
  state[1].work = state[1].last = 2;
  draw("page.html তৈরি, style.css এখনো নয়। এখন commit করলে কী যাবে?");
})();
