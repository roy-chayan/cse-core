/* The two visuals of the Kernel lesson: reading a file in three kinds of kernel, and what one crash takes down. */

/* ---------- reading a file ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var INSIDE = [
    ["core", "The system call arrives here. The kernel sees that a file must be read, and calls the file system inside itself."],
    ["files", "An ordinary function call, no wall to cross. The file system finds which block holds the data."],
    ["driver", "A function call again. The disk driver asks for the block."],
    ["disk", "The disk reads it, puts it in memory, then reports with an interrupt."],
    ["app", "Back to user mode with the data. In once, out once."]
  ];
  // where: the side each part lives on. walk: the parts visited in order, with what happens there.
  var KINDS = [
    { name: "Monolithic", where: { files: "kernel", driver: "kernel" }, walk: INSIDE },
    { name: "Microkernel", where: { files: "user", driver: "user" }, walk: [
      ["core", "The app sends a message. The kernel itself knows nothing about files. It only carries the message to the file server."],
      ["files", "The file server is an ordinary process and lives in user mode. It works out which block holds the data."],
      ["core", "A new message from the file server, for the disk driver. Through the kernel again."],
      ["driver", "The driver is a separate process too. It has permission to touch the disk and nothing more."],
      ["disk", "The disk reads it and puts it in memory."],
      ["core", "The driver’s answer, back through the kernel."],
      ["files", "The file server has its answer. Now it will tell the app."],
      ["core", "The last message also passes through the kernel’s hands."],
      ["app", "The data is here. The same job, but the wall was crossed many more times."]] },
    { name: "Hybrid", where: { files: "kernel", driver: "kernel" }, extra: "USB driver", walk: INSIDE.slice(0, 4).concat([["app", "Reading a file is as short as in a monolithic kernel. But some drivers and services are outside, in user mode."]]) }
  ];
  var NAMES = { app: "App", files: "File system", driver: "Disk driver", core: "Core part", disk: "Disk" }, at = 0;

  function side(kind, part) { return part === "app" ? "user" : part === "core" ? "kernel" : kind.where[part]; }
  function frames(kind) {
    var list = [{ part: "app", text: "The app wants to read a file. It cannot touch the disk itself, so it must ask the kernel.", crossed: 0 }], here = "user", crossed = 0;
    kind.walk.forEach(function (step) {
      var next = side(kind, step[0]);
      if (next && next !== here) { crossed++; here = next; }
      list.push({ part: step[0], text: step[1], crossed: crossed });
    });
    return list;
  }
  function draw(f) {
    var kind = KINDS[at];
    function box(part) { return '<span class="' + (f.part === part ? "now" : "") + '">' + NAMES[part] + "</span>"; }
    function row(name, mode) {
      return '<div class="' + mode + '"><b>' + name + "</b>" + (mode === "user" ? box("app") : box("core")) + ["files", "driver"].map(function (p) {
        if (side(kind, p) === mode) return box(p);
        return mode === "user" && p === "driver" && kind.extra ? '<span class="idle">' + kind.extra + "</span>" : '<i aria-hidden="true"></i>';
      }).join("") + "</div>";
    }
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("zones").innerHTML = row("User mode", "user") + row("Kernel mode", "kernel") + '<div class="metal"><b>Hardware</b><i></i><i></i>' + box("disk") + "</div>";
    $("status").textContent = f.text;
    $("opcost").textContent = Lesson.bn(f.crossed) + (f.crossed === 1 ? " time" : " times");
  }
  $("ops").innerHTML = KINDS.map(function (k) { return '<button type="button">' + k.name + "</button>"; }).join("");
  var load = Lesson.stepper(1500, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(frames(KINDS[at])); }
  });
  load(frames(KINDS[at]));
})();

/* ---------- one crash ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // outside: the numbers of the parts that run in user mode, besides the two apps.
  var TYPES = [{ name: "Monolithic", outside: [] }, { name: "Microkernel", outside: [2, 3, 4] }, { name: "Hybrid", outside: [2] }];
  var PARTS = ["Browser", "Music app", "USB driver", "Disk driver", "File system", "Core part"], type = 0, fault = 3;

  function draw() {
    function outside(i) { return i < 2 || TYPES[type].outside.indexOf(i) >= 0; }
    var all = !outside(fault);
    [].forEach.call($("types").children, function (b, i) { b.setAttribute("aria-pressed", i === type); });
    [].forEach.call($("faults").children, function (b, i) { b.setAttribute("aria-pressed", i === fault); });
    $("fates").innerHTML = PARTS.map(function (p, i) {
      var fate = all ? "stopped" : i !== fault ? "running" : i < 2 ? "closed" : "started again";
      return '<li class="' + (i === fault ? "now" : all ? "dead" : "") + '"><b>' + p + "</b><small>" + (outside(i) ? "user mode" : "kernel mode") + "</small><span>" + fate + "</span></li>";
    }).join("");
    $("verdict").textContent = all
      ? PARTS[fault] + " was running in kernel mode, " + (fault === 5 ? "and nobody can run without it. This is true in every kind of kernel." : "in the same memory as everyone else. So its fault can stop the whole computer.")
      : fault < 2 ? "Apps run in user mode, each in its own memory. So whichever kernel it is, only this one closed."
      : PARTS[fault] + " is a separate process here. " + (fault === 2 ? "The USB device paused for a moment, and the others did not even notice." : "Those waiting for a file will wait a little, then carry on.");
  }
  function buttons(id, names, change) {
    $(id).innerHTML = names.map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
    $(id).addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { change([].indexOf.call($(id).children, b)); draw(); } });
  }
  buttons("types", TYPES.map(function (t) { return t.name; }), function (i) { type = i; });
  buttons("faults", PARTS, function (i) { fault = i; });
  draw();
})();
