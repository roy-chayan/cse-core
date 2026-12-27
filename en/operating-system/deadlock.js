/* The two visuals of the Deadlock lesson: five people with five spoons, and the banker. */

/* ---------- five people, five spoons ---------- */
(function () {
  var N = 5, NAMES = "ABCDE", MX = 268, MY = 168, STEP_MS = 700, bn = Lesson.bn;
  var op = "left", busy = false, stage, holder, block, svg;
  function $(id) { return document.getElementById(id); }
  svg = $("arr");
  function spot(turn, r) {
    var a = (turn * 72 - 90) * Math.PI / 180;
    return [Math.round(MX + r * Math.cos(a)), Math.round(MY + r * Math.sin(a))];
  }
  function move(p) { return "translate(" + p[0] + "px," + p[1] + "px)"; }

  // Person i sits between spoon i (on the left) and spoon i + 1.
  var html = '<circle class="plate" cx="' + MX + '" cy="' + MY + '" r="94"/>', i;
  for (i = 0; i < N; i++) html += '<path class="want"/>';
  for (i = 0; i < N; i++) html += '<g class="fork"><rect x="-14" y="-15" width="28" height="30" rx="5"/><text y="6">' + (i + 1) + "</text></g>";
  for (i = 0; i < N; i++) html += '<g class="item" role="button" tabindex="0" aria-label="' + NAMES[i] + ', one step forward" style="transform:' + move(spot(i, 130)) + '"><rect x="-26" y="-26" width="52" height="52"/><text y="8">' + NAMES[i] + "</text></g>";
  svg.innerHTML = html;
  var people = [].slice.call(svg.querySelectorAll(".item")), forks = svg.querySelectorAll(".fork"), wants = svg.querySelectorAll(".want");

  function order(p) {
    var two = [p, (p + 1) % N];
    return op === "low" ? two.sort(function (a, b) { return a - b; }) : two;
  }
  function place(f) {
    var h = holder[f];
    if (h === null) return spot(f - 0.5, 66);
    return spot(h + (f === h ? -0.2 : 0.2), 78);
  }
  function stuck() {
    return stage.some(function (s) { return s < 3; }) && stage.every(function (s, p) { return s === 3 || block[p] !== null; });
  }
  function draw(text) {
    people.forEach(function (el, p) {
      el.classList.toggle("found", stage[p] === 2);
      el.classList.toggle("done", stage[p] === 3);
      el.classList.toggle("wait", block[p] !== null);
      var f = block[p], on = f !== null;
      wants[p].classList.toggle("on", on);
      if (on) { var a = spot(p, 104), b = place(f); wants[p].setAttribute("d", "M" + a + "L" + b); }
    });
    [].forEach.call(forks, function (el, f) {
      el.style.transform = move(place(f));
      el.classList.toggle("taken", holder[f] !== null);
    });
    $("all").disabled = busy;
    $("reset").disabled = busy;
    $("status").textContent = text;
    $("opcost").textContent = bn(stage.filter(function (s) { return s === 3; }).length) + " / " + bn(N);
  }
  function act(p) {
    var who = NAMES[p], two = order(p), text;
    if (stuck()) return draw("A deadlock is on, nobody can do anything any more. Please restart.");
    if (stage[p] === 3) return draw(who + " has already eaten. Choose someone else.");
    if (block[p] !== null) return draw(who + " is still waiting for spoon " + (block[p] + 1) + " and can do nothing alone.");
    if (stage[p] === 2) {
      two.forEach(function (f) { holder[f] = null; });
      stage[p] = 3;
      text = who + " has eaten and put back spoons " + (two[0] + 1) + " and " + (two[1] + 1) + ".";
      two.forEach(function (f) {
        var next = block.indexOf(f);
        if (next < 0) return;
        holder[f] = next; block[next] = null; stage[next]++;
        text += " Spoon " + (f + 1) + " was taken at once by " + NAMES[next] + ".";
      });
      if (stage.every(function (s) { return s === 3; })) text += " Everyone has eaten!";
    } else {
      var f = two[stage[p]];
      if (holder[f] === null) {
        holder[f] = p; stage[p]++;
        text = who + " took spoon " + (f + 1) + ". " + (stage[p] === 2 ? "That is both, now eating." : "One more is needed.");
      } else {
        block[p] = f;
        text = who + " needs spoon " + (f + 1) + ", but it is held by " + NAMES[holder[f]] + ".";
        if (stuck()) text = "Deadlock! Everyone holds one spoon and waits for the neighbour’s.";
      }
    }
    draw(text);
  }
  function reset() {
    stage = [0, 0, 0, 0, 0]; holder = [null, null, null, null, null]; block = [null, null, null, null, null];
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    draw("Choose a person.");
  }
  function auto() {
    reset(); busy = true;
    var turn = 0;
    (function tick() {
      if (stuck() || stage.every(function (s) { return s === 3; })) { busy = false; return draw($("status").textContent); }
      while (stage[turn % N] === 3 || block[turn % N] !== null) turn++;
      act(turn++ % N);
      setTimeout(tick, Lesson.calm ? 0 : STEP_MS);
    })();
  }
  function choose(e) {
    var g = e.target.closest(".item");
    if (g && !busy) act(people.indexOf(g));
  }
  svg.addEventListener("click", choose);
  svg.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(e); }
  });
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && !busy) { op = b.dataset.op; reset(); }
  });
  $("all").addEventListener("click", auto);
  $("reset").addEventListener("click", reset);
  reset();
})();

/* ---------- the banker ---------- */
(function () {
  var CASES = [{ free: 3, has: [5, 2, 2] }, { free: 2, has: [5, 2, 3] }], MOST = [10, 4, 9], NAMES = "ABC";
  var pick = 0, free, has, paid;
  function $(id) { return document.getElementById(id); }
  function draw(text) {
    $("loans").innerHTML = MOST.map(function (m, p) {
      var need = m - has[p], cells = "";
      for (var k = 0; k < m; k++) cells += '<i class="' + (!paid[p] && k < has[p] ? "has" : "") + '"></i>';
      return '<div class="' + (paid[p] ? "paid" : "") + '"><b>' + NAMES[p] + "</b><p>" + cells + '</p><button type="button" data-p="' + p + '"' + (paid[p] || need > free ? " disabled" : "") + ">" + (paid[p] ? "Done" : "Give the " + need + " left") + "</button></div>";
    }).join("");
    $("cash").textContent = free;
    document.querySelectorAll("#cases button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === pick); });
    $("verdict").textContent = text;
  }
  function start() {
    free = CASES[pick].free; has = CASES[pick].has.slice(); paid = [false, false, false];
    draw("The bank has " + free + " lakh. You can give to anyone who needs no more than that.");
  }
  $("loans").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || b.disabled) return;
    var p = Number(b.dataset.p), text;
    paid[p] = true; free += has[p];
    text = NAMES[p] + " finished and returned all " + MOST[p] + ", the bank now has " + free + ".";
    var left = [0, 1, 2].filter(function (q) { return !paid[q]; });
    if (!left.length) text += " All are done, so the starting state was safe.";
    else if (left.every(function (q) { return MOST[q] - has[q] > free; })) text += " Now nobody can be given what they still need. The starting state was unsafe.";
    draw(text);
  });
  $("cases").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { pick = Number(b.dataset.v); start(); }
  });
  start();
})();
