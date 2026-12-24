/* Shared by every lesson page. */

/* ---------- helpers for the visuals ---------- */
window.Lesson = {
  calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
  bn: function (n) { return n.toLocaleString("bn-BD"); },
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
      $("go").textContent = timer ? "থামান" : last ? "আবার" : "চালান";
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

/* ---------- Python code: colours and a copy button ----------
   In the HTML, write plain code inside <div class="code"><pre class="py"><code>. For C++, use class="code cpp". */
Lesson.color = function (code, cpp) {
  code.innerHTML = code.innerHTML.replace(cpp ?
    /(\/\/.*$)|("[^"\n]*")|(?:^|\b)(#include|class|public|virtual|using|namespace|int|return)\b/gm :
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
