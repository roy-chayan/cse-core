/* The two visuals of the Process lesson: moving processes between states, and two separate memories. */

/* ---------- ready, CPU, waiting ---------- */
(function () {
  var MOST = 5, STEP_MS = 750, bn = Lesson.bn, busy = false;
  var ready, wait, cpu, last, switches, letters, tokens;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr");
  function arrow(id, d, x, y, text, left) {
    return '<path class="link" id="go-' + id + '" d="' + d + '" marker-end="url(#tip)"/><text class="say' + (left ? " left" : "") + '" x="' + x + '" y="' + y + '">' + text + "</text>";
  }
  svg.innerHTML = '<defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z"/></marker>' +
    '<marker id="tip-fresh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z"/></marker></defs>' +
    '<rect class="place" x="12" y="40" width="246" height="64" rx="8"/><text class="left" x="14" y="28">Ready</text>' +
    '<rect class="place" x="400" y="40" width="76" height="64" rx="8"/><text x="438" y="28">CPU</text>' +
    '<rect class="place" x="124" y="220" width="246" height="64" rx="8"/><text x="247" y="208">Waiting</text>' +
    arrow("cpu", "M264 58H394", 329, 46, "Got the CPU") + arrow("time", "M396 88H266", 329, 116, "Time is up") +
    arrow("ask", "M438 108V252H376", 446, 184, "Asks I/O", true) + arrow("came", "M118 252H50V110", 58, 184, "I/O done", true) +
    arrow("exit", "M480 72H526", 505, 58, "Done") + '<g id="tokens"></g>';

  function put(p, x, y) { p.el.style.transform = "translate(" + x + "px," + y + "px)"; }
  function draw(road) {
    ready.forEach(function (p, i) { put(p, 43 + i * 46, 72); });
    wait.forEach(function (p, i) { put(p, 155 + i * 46, 252); });
    if (cpu) put(cpu, 438, 72);
    tokens.forEach(function (p) {
      p.el.classList.toggle("found", p === cpu);
      p.el.classList.toggle("done", wait.indexOf(p) >= 0);
    });
    svg.querySelectorAll(".link").forEach(function (l) {
      var on = l.id === "go-" + road;
      l.classList.toggle("fresh", on);
      l.setAttribute("marker-end", on ? "url(#tip-fresh)" : "url(#tip)");
    });
    $("opcost").textContent = bn(switches);
    var can = { time: cpu, ask: cpu, exit: cpu, came: wait.length, born: ready.length + wait.length + (cpu ? 1 : 0) < MOST && letters < 26 };
    document.querySelectorAll("#events button").forEach(function (b) { b.disabled = busy || !can[b.dataset.e]; });
  }
  function make() {
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g"), p = { name: String.fromCharCode(65 + letters++), el: g };
    g.setAttribute("class", "item bar");
    g.innerHTML = '<rect x="-19" y="-20" width="38" height="40"/><text y="8">' + p.name + "</text>";
    put(p, 43 + ready.length * 46, -30);
    $("tokens").appendChild(g);
    g.getBoundingClientRect();
    tokens.push(p); ready.push(p);
    return p;
  }
  // Gives the CPU to whoever is first in the ready queue, and says so.
  function dispatch() {
    cpu = ready.shift();
    var same = cpu === last;
    if (last && !same) switches++;
    last = cpu;
    return same ? " Nobody else is in Ready, so " + cpu.name + " got the CPU again." : " Now the CPU goes to " + cpu.name + ".";
  }
  var EVENTS = {
    time: function () { var p = cpu; cpu = null; ready.push(p); return p.name + "’s time is up, so it went to the end of the line."; },
    ask: function () { var p = cpu; cpu = null; wait.push(p); return p.name + " asked to read from disk, and is Waiting until the data comes."; },
    came: function () { var p = wait.shift(); ready.push(p); return p.name + "’s data has arrived. Not straight to the CPU, first to Ready."; },
    exit: function () {
      var p = cpu; cpu = null;
      put(p, 560, 72); p.el.classList.add("gone");
      return p.name + " has finished, and its memory was given back.";
    },
    born: function () { return make().name + " was made, and stands at the end of the Ready line."; }
  };
  function act(kind) {
    if (busy) return;
    busy = true;
    var text, steps = [function () { text = EVENTS[kind](); draw(kind); $("status").textContent = text.slice(0, -1) + "…"; }];
    steps.push(function () {
      if (!cpu && ready.length) { text += dispatch(); draw("cpu"); }
      else if (!cpu) text += " The CPU is idle now.";
      $("status").textContent = text;
    });
    Lesson.play(steps, STEP_MS, function () { busy = false; draw(cpu && kind !== "came" && kind !== "born" ? "cpu" : kind); });
  }
  function reset() {
    if (busy) return;
    $("tokens").innerHTML = "";
    ready = []; wait = []; cpu = last = null; switches = 0; letters = 0; tokens = [];
    make(); make(); make();
    dispatch(); draw();
    $("status").textContent = "A is running, B and C are waiting. Make something happen.";
  }
  $("events").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && !b.disabled) act(b.dataset.e);
  });
  $("reset").addEventListener("click", reset);
  reset();
})();

/* ---------- two memories ---------- */
(function () {
  var AREAS = [
    ["Stack", "0x7000", "The stack holds the records of running functions and their local variables. It grows with a call and shrinks with a return."],
    ["Heap", "0x3000", "The heap is memory asked for while running. Almost every Python object is here."],
    ["Data", "0x2000", "The data part holds global variables, here count."],
    ["Code", "0x1000", "The code part holds the program’s instructions. Nobody changes it, so the OS can keep it once in RAM and let both read it."]
  ];
  var count = [1, 1], pick = null;
  function $(id) { return document.getElementById(id); }
  $("spaces").innerHTML = ["A", "B"].map(function (p, i) {
    return "<div><h4>Process " + p + "</h4>" + AREAS.map(function (a, k) {
      return '<button type="button" data-p="' + i + '" data-a="' + k + '"><span><b>' + a[0] + "</b>" + (k === 2 ? ' <small class="count"></small>' : "") + "</span><small>" + a[1] + "</small></button>" + (k === 0 ? '<div class="free"></div>' : "");
    }).join("") + "</div>";
  }).join("");
  function draw(text) {
    document.querySelectorAll("#spaces .count").forEach(function (c, i) { c.textContent = "count = " + count[i]; });
    document.querySelectorAll("#spaces button").forEach(function (b) {
      var same = pick && b.dataset.a === pick.a;
      b.setAttribute("aria-pressed", !!same && b.dataset.p === pick.p);
      b.classList.toggle("twin", !!same && b.dataset.p !== pick.p);
    });
    $("verdict").textContent = text;
  }
  $("spaces").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    pick = { p: b.dataset.p, a: b.dataset.a };
    draw(AREAS[pick.a][2]);
  });
  $("adds").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var p = Number(b.dataset.p);
    count[p]++;
    pick = { p: b.dataset.p, a: "2" };
    draw("Process " + "AB"[p] + " changed its own count, now " + count[p] + ". The same address, but " + "BA"[p] + "’s count is still " + count[1 - p] + ".");
  });
  draw("Choose a part.");
})();
