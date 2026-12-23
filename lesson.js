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
   In the HTML, write plain code inside <div class="code"><pre class="py"><code>. */
Lesson.color = function (code) {
  code.innerHTML = code.innerHTML.replace(
    /(#.*$)|("""[^]*?"""|"[^"\n]*")|\b(class|def|for|in|is|if|elif|else|while|return|raise|del|import|from|not|and|or|None|True|False)\b/gm,
    function (all, comment, string) {
      return '<span class="' + (comment ? "c" : string ? "s" : "k") + '">' + all + "</span>";
    });
};
document.querySelectorAll(".code:not(.live)").forEach(function (box) {
  var code = box.querySelector(".py code"), source = code.textContent;
  Lesson.color(code);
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
