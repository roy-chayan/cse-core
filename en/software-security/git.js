/* The two visuals of the Git lesson: how commits and branches grow, and the three places a file can be. */

/* ---------- commits and branches ---------- */
(function () {
  // The commands are really followed by run() below; the words only explain them.
  var STORIES = [
    { name: "branch and merge", steps: [
      ["git init", "Start keeping the history of this folder. There is no commit yet."],
      ['git commit -m "Page"', "The first picture is taken. The name main is here."],
      ['git commit -m "Style"', "The second commit remembers which one came before it."],
      ["git switch -c search", "A new name, search. No file was copied, only another name on the same commit."],
      ['git commit -m "Search"', "search moved ahead, main is where it was. The experiment goes on along a separate path."],
      ["git switch main", "Back on main. The search work is gone from the folder, but it is not lost."],
      ['git commit -m "Typo"', "Meanwhile some work happened on main too. Now the path truly splits in two."],
      ["git merge search", "A new commit that joins the work of both paths. It has two commits before it."],
      ["git branch -d search", "The name is no longer needed. The work stays in the history."]] },
    { name: "fast-forward", steps: [
      ["git init", "A new history."],
      ['git commit -m "Page"', "The first commit."],
      ["git switch -c menu", "A new branch, from the same place."],
      ['git commit -m "Menu"', "menu moved ahead."],
      ['git commit -m "Icons"', "One more step. Nothing has happened on main meanwhile."],
      ["git switch main", "main is still behind."],
      ["git merge menu", "There is nothing to join, the name main only moved forward. No new commit was needed."]] },
    { name: "Undoing a mistake", steps: [
      ["git init", "A new history."],
      ['git commit -m "Page"', "All is well."],
      ['git commit -m "Price"', "After this was pushed somebody noticed: the price is wrong!"],
      ["git revert HEAD", "The earlier one was not deleted. The opposite change was added as a new commit, so nobody else’s history breaks."]] }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function parents(all, id) {
    var seen = [id];
    for (var i = 0; i < seen.length; i++) (all[seen[i]] ? all[seen[i]].parents : []).forEach(function (p) { if (seen.indexOf(p) < 0) seen.push(p); });
    return seen;
  }
  function run(steps) {
    var commits = [], branches = {}, head = "main", frames = [{ line: 0, commits: [], branches: {}, head: "main", text: "Run the commands one by one." }];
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
  var FILES = ["page.html", "style.css"], PLACES = [["work", "Folder", "where you write"], ["stage", "Staging", "what the next picture will have"], ["repo", "Last commit", "kept for good"]];
  var ACTS = [["edit", 0, "Change page.html"], ["edit", 1, "Change style.css"], ["add", 0, "git add page.html"], ["add", 1, "git add style.css"], ["commit", 0, "git commit"]];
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
    $("short").textContent = lines.join("\n") || "(nothing is waiting)";
    $("verdict").textContent = text;
  }
  $("acts").innerHTML = ACTS.map(function (a, i) { return '<button type="button" data-a="' + i + '">' + a[2] + "</button>"; }).join("");
  $("acts").addEventListener("click", function (e) {
    var b = e.target.closest("button"), a, s, ready, left;
    if (!b) return;
    a = ACTS[b.dataset.a]; s = state[a[1]];
    if (a[0] === "edit") {
      s.work = ++s.last;
      draw(s.stage !== s.repo ? "You changed it again after the add. Staging still has the earlier one, not the new one." : "The change is still only in your folder. Git sees it, but has not kept it.");
    } else if (a[0] === "add") {
      var same = s.work === s.stage;
      s.stage = s.work;
      draw(same ? "There was nothing new." : "You said that this will be in the next picture.");
    } else {
      ready = state.filter(function (x) { return x.stage !== x.repo; }).length;
      left = state.filter(function (x) { return x.stage !== x.work; }).length;
      state.forEach(function (x) { x.repo = x.stage; });
      draw(!ready ? (left ? "There is nothing new in staging, so no commit was made. First git add." : "There is nothing new at all, so no commit was made.") :
        left ? "Only what was in staging went. What you did not add is still in the folder." : "The picture is taken. You can come back to this state any day.");
    }
  });
  state[0].work = state[0].last = state[0].stage = 2;
  state[1].work = state[1].last = 2;
  draw("page.html is ready, style.css is not yet. If you commit now, what will go?");
})();
