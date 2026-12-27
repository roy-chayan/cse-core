/* The two visuals of the String Matching lesson: a pattern sliding over a text, and the failure table of any pattern. */

// For each letter: how many letters the start and the end of the pattern so far have in common.
function failureTable(p) {
  var table = [0], j = 0;
  for (var i = 1; i < p.length; i++) {
    while (j && p[i] !== p[j]) j = table[j - 1];
    if (p[i] === p[j]) j++;
    table[i] = j;
  }
  return table;
}

/* ---------- the sliding pattern ---------- */
(function () {
  var DATA = [["abababaababababac", "ababac"], ["aaaaaaaaaaaaaaaab", "aaab"]], STEP = 31, STEP_MS = 650;
  var bn = Lesson.bn, op = "plain", data = 0, top, low;
  function $(id) { return document.getElementById(id); }

  // shift: how far the pattern has moved. j: the letter being compared, or -1. same: letters known to match.
  function plain(text, p) {
    var out = [], count = 0;
    for (var s = 0; s + p.length <= text.length; s++) {
      for (var j = 0; j < p.length; j++) {
        var ok = text[s + j] === p[j];
        count++;
        out.push({ shift: s, j: j, same: j, ok: ok, count: count, text: ok ? text[s + j] + " matches." : text[s + j] + " and " + p[j] + " do not match. Move one box and start from the first letter again." });
        if (!ok) break;
      }
      if (j === p.length) return out.concat(found(s, p, count));
    }
    return out;
  }
  function kmp(text, p) {
    var out = [], count = 0, table = failureTable(p), j = 0, i = 0;
    while (i < text.length) {
      var ok = text[i] === p[j], s = i - j, keep = j ? table[j - 1] : 0;
      count++;
      out.push({ shift: s, j: j, same: j, ok: ok, count: count, text: ok ? text[i] + " matches."
        : text[i] + " and " + p[j] + " do not match. Move " + (j ? bn(j - keep) + " to the right, and " + (keep ? "the first " + bn(keep) + " already match." : "match from the start.") : "one box to the right.") });
      if (ok) { i++; j++; } else if (j) j = keep; else i++;
      if (j === p.length) return out.concat(found(i - j, p, count));
    }
    return out;
  }
  function found(s, p, count) { return [{ shift: s, j: -1, same: p.length, ok: true, count: count, text: "All of it matches, at index " + s + ". Comparisons needed: " + bn(count) + "." }]; }

  function row(id, word, y) {
    return '<g id="' + id + '">' + word.split("").map(function (c, i) {
      return '<g class="item bar" style="transform:translate(' + (20 + i * STEP) + "px," + y + 'px)"><rect x="-14" y="-19" width="28" height="38"/><text y="7">' + c + "</text></g>";
    }).join("") + "</g>";
  }
  var play = Lesson.stepper(STEP_MS, function (f) {
    $("slide").style.transform = "translateX(" + f.shift * STEP + "px)";
    low.forEach(function (g, j) {
      g.classList.toggle("found", j === f.j && f.ok);
      g.classList.toggle("wait", j === f.j && !f.ok);
      g.classList.toggle("done", j < f.same);
    });
    top.forEach(function (g, i) {
      var j = i - f.shift;
      g.classList.toggle("found", j === f.j && f.j >= 0 && f.ok);
      g.classList.toggle("wait", j === f.j && f.j >= 0 && !f.ok);
      g.classList.toggle("done", j >= 0 && j < f.same);
      g.classList.toggle("out", j < 0);
    });
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.count);
  });
  function load() {
    var text = DATA[data][0], p = DATA[data][1];
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    document.querySelectorAll("#presets button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === data); });
    $("arr").innerHTML = row("still", text, 26) + row("slide", p, 88);
    top = [].slice.call($("still").children); low = [].slice.call($("slide").children);
    play((op === "kmp" ? kmp : plain)(text, p));
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  $("presets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { data = Number(b.dataset.v); load(); }
  });
  load();
})();

/* ---------- the failure table ---------- */
(function () {
  var bn = Lesson.bn, word = "", table = [], at = 0;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var part = word.slice(0, at + 1), n = table[at];
    [].forEach.call($("cells").children, function (c, i) { c.setAttribute("aria-pressed", i === at); });
    $("twice").innerHTML = [["Start", 0], ["End", part.length - n]].map(function (r) {
      return "<div><span>" + r[0] + '</span><p class="chars">' + part.split("").map(function (c, i) {
        return '<span class="' + (n && i >= r[1] && i < r[1] + n ? "now" : "") + '">' + c + "</span>";
      }).join("") + "</p></div>";
    }).join("");
    $("verdict").textContent = !at ? "Only one letter, so 0." : n
      ? part + " starts and ends with " + part.slice(0, n) + ". So the number is " + n + ". If the next letter fails, we can move this far: " + bn(at + 1 - n) + "."
      : part + ": its start and end have nothing in common, so 0.";
  }
  function load(value) {
    var text = value.trim().toLowerCase();
    if (!/^[a-z0-9]+$/.test(text)) {
      $("cells").innerHTML = $("twice").innerHTML = "";
      $("verdict").textContent = "Write a pattern with English letters or digits, without spaces.";
      return;
    }
    word = text; table = failureTable(word); at = word.length - 1;
    for (var i = 0; i < table.length; i++) if (table[i] >= table[at]) at = i;
    $("cells").innerHTML = table.map(function (n, i) { return '<button type="button"><small>' + word[i] + "</small><b>" + n + "</b></button>"; }).join("");
    draw();
  }
  $("pattern").addEventListener("input", function () { load(this.value); });
  $("cells").addEventListener("click", function (e) {
    var i = [].indexOf.call($("cells").children, e.target.closest("button"));
    if (i >= 0) { at = i; draw(); }
  });
  load($("pattern").value);
})();
