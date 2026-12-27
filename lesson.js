/* Shared by every lesson page. */

/* ---------- helpers for the visuals ---------- */
window.Lesson = {
  calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
  english: document.documentElement.lang === "en",
  // A number in the digits of the page's language.
  bn: function (n) { return n.toLocaleString(Lesson.english ? "en-US" : "bn-BD"); },
  // A row of buttons in the element with this id. pick(i) runs on each choice, and once at the start. Gives back a function that chooses from outside.
  tabs: function (id, names, pick) {
    var box = document.getElementById(id);
    function go(i) {
      [].forEach.call(box.children, function (b, k) { b.setAttribute("aria-pressed", k === i); });
      pick(i);
    }
    box.innerHTML = names.map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) go([].indexOf.call(box.children, b));
    });
    go(0);
    return go;
  },
  // One case at a time with a choice of answers, in #case, #kinds, #answer and #more.
  // answers: { key: [button text, hint shown when this was the right one but another was picked] }. cases: [the case, the right key, why].
  quiz: function (ask, right, answers, cases) {
    var keys = Object.keys(answers), at = 0, choose;
    function $(id) { return document.getElementById(id); }
    choose = Lesson.tabs("kinds", keys.map(function (k) { return answers[k][0]; }), function (i) {
      var c = cases[at];
      $("case").textContent = c[0];
      $("answer").textContent = i < 0 || !choose ? ask : keys[i] === c[1] ? right + " " + c[2] : answers[c[1]][1];
    });
    $("more").addEventListener("click", function () { at = (at + 1) % cases.length; choose(-1); });
    choose(-1);
  },
  // A simple drawing: boxes [middle x, middle y, width, height, text, class, small text], ties [path, class] and words [x, y, text, class].
  // A tie with the class "to" ends in an arrow.
  sketch: function (svg, boxes, ties, words) {
    var tip = svg.id + "-tip";
    svg.innerHTML = '<defs><marker id="' + tip + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0l8 4-8 4z"/></marker></defs>' +
      (ties || []).map(function (t) { return '<path class="tie ' + (t[1] || "") + '"' + (/\bto\b/.test(t[1]) ? ' marker-end="url(#' + tip + ')"' : "") + ' d="' + t[0] + '"/>'; }).join("") +
      boxes.map(function (b) {
        return '<g class="part ' + (b[5] || "") + '"><rect x="' + (b[0] - b[2] / 2) + '" y="' + (b[1] - b[3] / 2) + '" width="' + b[2] + '" height="' + b[3] + '" rx="8"/><text x="' + b[0] + '" y="' + (b[1] + (b[6] ? -3 : 7)) + '">' + b[4] + "</text>" +
          (b[6] ? '<text class="note" x="' + b[0] + '" y="' + (b[1] + 19) + '">' + b[6] + "</text>" : "") + "</g>";
      }).join("") + (words || []).map(function (w) { return '<text class="word ' + (w[3] || "") + '" x="' + w[0] + '" y="' + w[1] + '">' + w[2] + "</text>"; }).join("");
  },
  // Squares in a row. Each is a text or [text, class, small text above].
  squares: function (list) {
    return list.map(function (q) {
      if (!Array.isArray(q)) q = [q];
      return '<span class="' + (q[1] || "") + '">' + (q[2] === undefined ? "" : "<small>" + q[2] + "</small>") + "<b>" + q[0] + "</b></span>";
    }).join("");
  },
  // Reads a whole number from an input, typed in English or Bangla digits. Anything else gives null.
  number: function (id) {
    var t = document.getElementById(id).value.trim().replace(/[০-৯]/g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); });
    return /^-?\d+$/.test(t) ? Number(t) : null;
  },
  // Runs the steps one after another, then the ending.
  play: function (steps, ms, end) {
    steps = steps.slice();
    (function next() {
      var step = steps.shift();
      if (!step) return end();
      step();
      setTimeout(next, Lesson.calm ? 0 : ms);
    })();
  },
  // Plays frames made beforehand, with the buttons #go, #back, #next and #reset. Gives back a function that loads new frames.
  stepper: function (ms, draw) {
    var frames = [], at = 0, timer = null;
    function $(id) { return document.getElementById(id); }
    function show() {
      var last = at === frames.length - 1;
      draw(frames[at]);
      $("back").disabled = at === 0;
      $("next").disabled = last;
      $("go").textContent = (Lesson.english ? ["Pause", "Again", "Play"] : ["থামান", "আবার", "চালান"])[timer ? 0 : last ? 1 : 2];
    }
    function stop() { clearInterval(timer); timer = null; }
    function move(d) {
      at = Math.max(0, Math.min(frames.length - 1, at + d));
      if (at === frames.length - 1) stop();
      show();
    }
    function load(list) { stop(); frames = list; at = 0; show(); }
    $("go").addEventListener("click", function () {
      if (timer) { stop(); return show(); }
      if (at === frames.length - 1) at = 0;
      timer = setInterval(function () { move(1); }, ms);
      move(1);
    });
    $("back").addEventListener("click", function () { stop(); move(-1); });
    $("next").addEventListener("click", function () { stop(); move(1); });
    $("reset").addEventListener("click", function () { load(frames); });
    return load;
  },
  // Code as numbered lines, with one line marked. Line numbers start at 1; 0 marks none.
  lines: function (code, now) {
    return code.map(function (l, i) {
      return '<p class="' + (i + 1 === now ? "now" : "") + '"><small>' + (i + 1) + "</small>" + (l.replace(/&/g, "&amp;").replace(/</g, "&lt;") || " ") + "</p>";
    }).join("");
  },
  // Draws names on the left with arrows to the values they stand for.
  // names: [name, index of its object, class]. objects: { row, column, cells, type, cls, to: { cell: index of another object } }, or null.
  arrows: function (svg, names, objects) {
    var tip = svg.id + "-tip", places = [], html = "";
    function middle(row) { return 26 + 50 * row; }
    function width(text) { return Math.max(34, 10 * String(text).length + 16); }
    function arrow(x, y, to, cls) { return '<path class="tie ' + cls + '" marker-end="url(#' + tip + ')" d="M' + x + " " + y + "C" + (x + 24) + " " + y + " " + (to.x - 34) + " " + to.y + " " + (to.x - 9) + " " + to.y + '"/>'; }
    objects.forEach(function (o, i) { places[i] = o && { x: o.column ? 262 : 118, y: middle(o.row) }; });
    objects.forEach(function (o, i) {
      if (!o) return;
      var x = places[i].x, y = places[i].y, ties = "";
      html += '<g class="thing ' + (o.cls || "") + '">';
      (o.cells.length ? o.cells : [""]).forEach(function (c, k) {
        var w = width(c), hot = o.hot && o.hot.indexOf(k) >= 0 ? ' class="now"' : "";
        html += '<rect x="' + x + '" y="' + (y - 17) + '" width="' + w + '" height="34"' + hot + '/><text x="' + (x + w / 2) + '" y="' + (y + 6) + '"' + hot + ">" + c + "</text>";
        if (o.to && k in o.to) ties += '<circle cx="' + (x + w / 2) + '" cy="' + (y - 8 + 16 * k) + '" r="4"/>' + arrow(x + w / 2, y - 8 + 16 * k, places[o.to[k]], "");
        x += w;
      });
      if (o.type) html += '<text class="kind" x="' + (x + 8) + '" y="' + (y + 5) + '">' + o.type + "</text>";
      html += ties + "</g>";
    });
    names.forEach(function (n, i) {
      var y = middle(i), hot = n[2] ? ' class="' + n[2] + '"' : "";
      html += '<g class="name"><rect x="2" y="' + (y - 17) + '" width="66" height="34" rx="17"' + hot + '/><text x="35" y="' + (y + 6) + '"' + hot + ">" + n[0] + "</text></g>" + arrow(70, y, places[n[1]], n[2] || "");
    });
    svg.innerHTML = '<defs><marker id="' + tip + '" viewBox="0 0 8 8" refX="1" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0l8 4-8 4z"/></marker></defs>' + html;
  },
  // A small database table as HTML. mark(row, column) may give a class for a cell; row numbers start at 0.
  sheet: function (title, head, rows, mark) {
    function line(cells, role, r) {
      return '<div role="row">' + cells.map(function (c, k) {
        return '<span role="' + role + '" class="' + (r >= 0 && mark && mark(r, k) || "") + (c === null ? " none" : "") + '">' + (c === null ? "NULL" : c) + "</span>";
      }).join("") + "</div>";
    }
    return '<div class="sheet"><h4' + (/[\u0980-\u09ff]/.test(title) ? ' class="words"' : "") + ">" + title + '</h4><div class="rows" role="table" aria-label="' + title + '" style="--n:' + head.length + '">' +
      line(head, "columnheader", -1) + rows.map(function (r, i) { return line(r, "cell", i); }).join("") + "</div></div>";
  }
};

/* ---------- tables on a phone ----------
   A narrow screen hides the headings of a .versus table and puts the cells under each other.
   Each cell then carries its own heading, which lesson.css shows there. Cells that name it themselves (data-in) stay as they are. */
document.querySelectorAll("table.versus").forEach(function (table) {
  var heads = table.querySelectorAll("thead th");
  table.querySelectorAll("tbody tr").forEach(function (row) {
    if (row.cells.length !== heads.length || row.cells.length < 3) return;
    [].forEach.call(row.cells, function (cell, k) {
      var head = heads[k].textContent.trim();
      if (cell.tagName === "TD" && head && !cell.dataset.in) cell.dataset.head = head + (/[?:]$/.test(head) ? "" : ":");
    });
  });
});

/* ---------- Python code: colours and a copy button ----------
   In the HTML, write plain code inside <div class="code"><pre class="py"><code>. For C, C++ and Java, use class="code cpp". */
Lesson.color = function (code, cpp) {
  code.innerHTML = code.innerHTML.replace(cpp ?
    /(\/\/.*$)|("[^"\n]*")|#include\b|@Override\b|\b(?:abstract|boolean|break|case|char|class|const|default|do|double|else|extends|final|float|for|if|implements|int|interface|long|namespace|new|null|private|protected|public|return|static|struct|super|switch|this|using|virtual|void|while)\b/gm :
    /(#.*$)|("""[^]*?"""|"[^"\n]*")|\b(class|def|for|in|is|if|elif|else|while|return|raise|del|import|from|not|and|or|None|True|False)\b/gm,
    function (all, comment, string) {
      return '<span class="' + (comment ? "c" : string ? "s" : "k") + '">' + all + "</span>";
    });
};
document.querySelectorAll(".code:not(.live)").forEach(function (box) {
  var code = box.querySelector(".py code"), source = code.textContent;
  Lesson.color(code, box.classList.contains("cpp"));
  if (!navigator.clipboard) return;
  var button = document.createElement("button");
  button.type = "button"; button.className = "copy"; button.textContent = "Copy";
  button.addEventListener("click", function () {
    navigator.clipboard.writeText(source).then(function () {
      button.textContent = "Copied";
      setTimeout(function () { button.textContent = "Copy"; }, 1500);
    });
  });
  box.appendChild(button);
});
