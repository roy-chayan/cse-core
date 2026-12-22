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
  }
};

/* ---------- Python code: colours and a copy button ----------
   In the HTML, write plain code inside <div class="code"><pre class="py"><code>. */
Lesson.color = function (code) {
  code.innerHTML = code.innerHTML.replace(
    /(#.*$)|("[^"\n]*")|\b(class|def|for|in|is|if|elif|else|while|return|raise|del|import|from|not|and|or|None|True|False)\b/gm,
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
