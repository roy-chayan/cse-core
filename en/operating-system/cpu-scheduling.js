/* The two visuals of the CPU Scheduling lesson: four rules on a timeline, and the size of a quantum. */

/* ---------- four rules on a timeline ---------- */
var SCHEDULE = function (jobs, rule, quantum) {
  // Returns one entry per unit of time: who runs, and who stands in the ready queue, in order.
  var left = jobs.map(function (j) { return j.burst; }), queue = [], now = 0, run = -1, used = 0, line = [];
  function arrive(t) { jobs.forEach(function (j, i) { if (j.at === t) queue.push(i); }); }
  function first(size) {
    var best = 0;
    for (var k = 1; k < queue.length; k++) if (size(queue[k]) < size(queue[best])) best = k;
    return queue.splice(best, 1)[0];
  }
  arrive(0);
  while (left.some(function (n) { return n; })) {
    // Whoever arrived now is already in the queue, so a stopped process goes behind them.
    if (run >= 0 && !left[run]) run = -1;
    if (run >= 0 && rule === "rr" && used === quantum) { queue.push(run); run = -1; }
    if (run >= 0 && rule === "srtf" && queue.some(function (i) { return left[i] < left[run]; })) { queue.push(run); run = -1; }
    if (run < 0 && queue.length) {
      run = rule === "fcfs" || rule === "rr" ? queue.shift() : first(function (i) { return left[i]; });
      used = 0;
    }
    if (run >= 0) { left[run]--; used++; }
    line.push({ run: run, queue: queue.slice() });
    arrive(++now);
  }
  return line;
};

(function () {
  var JOBS = [{ name: "A", at: 0, burst: 7 }, { name: "B", at: 2, burst: 4 }, { name: "C", at: 4, burst: 1 }, { name: "D", at: 5, burst: 4 }];
  var TIME = 16, STEP_MS = 550, LEFT = 40, CELL = 26, ROW = 40, bn = Lesson.bn, op = "fcfs", html = "";
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), bottom = 14 + JOBS.length * ROW;

  for (var t = 0; t <= TIME; t++) {
    html += '<path class="hour' + (t % 4 ? "" : " big") + '" d="M' + (LEFT + t * CELL) + " 6V" + bottom + '"/>' + (t % 4 ? "" : '<text x="' + (LEFT + t * CELL) + '" y="' + (bottom + 26) + '">' + t + "</text>");
  }
  JOBS.forEach(function (j, r) {
    html += '<text class="waited" x="14" y="' + (35 + r * ROW) + '">' + j.name + '</text><text class="waited tally" x="498" y="' + (35 + r * ROW) + '"></text>';
    for (t = 0; t < TIME; t++) html += '<rect class="unit" x="' + (LEFT + t * CELL + 1.5) + '" y="' + (13 + r * ROW) + '" width="' + (CELL - 3) + '" height="30" rx="3"/>';
  });
  svg.innerHTML = html + '<path class="hand" d="M' + LEFT + " 2V" + (bottom + 4) + '"/>';
  var units = svg.querySelectorAll(".unit"), tallies = svg.querySelectorAll(".tally"), hand = svg.querySelector(".hand");
  function names(list) { return list.map(function (i) { return JOBS[i].name; }).join(", "); }

  function frames() {
    var line = SCHEDULE(JOBS, op, 2), waits = JOBS.map(function () { return 0; }), list = [];
    list.push({ line: line, now: 0, waits: waits.slice(), text: "A has arrived. The others have not come yet." });
    line.forEach(function (u, i) {
      u.queue.forEach(function (q) { waits[q]++; });
      var before = i ? line[i - 1].run : -1, text = JOBS[u.run].name + (before === u.run || before < 0 ? " is running" : " now gets the CPU");
      if (i && before !== u.run && u.queue.indexOf(before) >= 0) text = JOBS[before].name + " is stopped and " + JOBS[u.run].name + " gets the CPU";
      list.push({ line: line, now: i + 1, waits: waits.slice(), text: text + (u.queue.length ? ". In line: " + names(u.queue) + "." : ". The line is empty.") });
    });
    var starts = JOBS.map(function (j, k) { return line.findIndex(function (u) { return u.run === k; }) - j.at; });
    var response = starts.reduce(function (a, b) { return a + b; }, 0) / JOBS.length;
    list[list.length - 1].text = "Done. The average time to get the CPU first: " + bn(response) + " units.";
    return list;
  }
  var play = Lesson.stepper(STEP_MS, function (f) {
    units.forEach(function (u, k) {
      var t = k % TIME, r = Math.floor(k / TIME), now = f.line[t];
      var kind = t >= f.now ? "" : now.run === r ? "cpu" : now.queue.indexOf(r) >= 0 ? "wait" : "";
      u.setAttribute("class", "unit" + (kind ? " on " + kind : ""));
    });
    tallies.forEach(function (t, i) { t.textContent = f.waits[i]; });
    hand.style.transform = "translateX(" + f.now * CELL + "px)";
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.waits.reduce(function (a, b) { return a + b; }, 0) / JOBS.length);
  });
  function load() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    play(frames());
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  load();
})();

/* ---------- the size of a quantum ---------- */
(function () {
  var COUNT = 5, SWITCH = 1, MOST = 100, bn = Lesson.bn, q = 10;
  function $(id) { return document.getElementById(id); }
  var values = $("meters").querySelectorAll("b"), bars = $("meters").querySelectorAll("i");
  function draw() {
    var lost = SWITCH / (q + SWITCH) * 100, answer = (COUNT - 1) * (q + SWITCH);
    values[0].textContent = Math.round(lost) + "%";
    values[1].textContent = answer + " ms";
    bars[0].style.width = lost + "%";
    bars[1].style.width = answer / ((COUNT - 1) * (MOST + SWITCH)) * 100 + "%";
    document.querySelectorAll("#quanta button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === q); });
    $("verdict").textContent = q <= 4 ? "Everyone gets an answer very quickly, but much of the CPU’s time goes into switching."
      : q <= 20 ? "In between: quick answers, and little is lost."
      : "Almost nothing is lost. But the last one has to wait " + answer + " ms, and you can feel that delay after a click.";
  }
  $("quanta").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { q = Number(b.dataset.v); draw(); }
  });
  draw();
})();
