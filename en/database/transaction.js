/* The two visuals of the Transaction lesson: a money transfer that can be cut off, and two transactions at once. */

/* ---------- a transfer and a power cut ---------- */
(function () {
  var START = { Rina: 1000, Karim: 200 }, SEND = 500;
  var TAKE = ["UPDATE … balance - 500 … 'Rina'", "Rina", -SEND], GIVE = ["UPDATE … balance + 500 … 'Karim'", "Karim", SEND];
  var LINES = [[TAKE, GIVE], [["BEGIN"], TAKE, GIVE, ["COMMIT"]]];
  var safe = 0, step = 0, cut = false, disk, draft;   // disk: what survives a power cut; draft: what this transaction sees
  function $(id) { return document.getElementById(id); }
  function copy(o) { return { Rina: o.Rina, Karim: o.Karim }; }
  function total(o) { return o.Rina + o.Karim; }

  function message() {
    var last = step === LINES[safe].length;
    if (cut) {
      if (total(disk) < total(START)) return "Rina’s money was taken, Karim did not get it. 500 taka vanished.";
      if (disk.Rina === START.Rina) return "The job did not finish, so none of it happened. The money is where it was, and you can safely try again.";
      return last ? "The job was already final. Even with the power gone, the money is in the right place." : "";
    }
    if (!step) return "Rina will send 500 taka. Cut the power after any step and see.";
    if (last) return safe ? "COMMIT is done. Both changes became final together." : "We were lucky this time, only because nothing happened in the middle.";
    if (!safe) return "The money is taken out, and that is final at once. Putting it in is still left.";
    return step === 1 ? "From now on, whatever happens is one job." : "The change is only in the draft, and nobody outside this transaction sees it.";
  }
  function sheet(title, o) {
    return Lesson.sheet(title, ["name", "balance"], [["Rina", o.Rina], ["Karim", o.Karim]], function (r, k) { return k === 1 && o[r ? "Karim" : "Rina"] !== START[r ? "Karim" : "Rina"] ? "seen" : ""; });
  }
  function draw() {
    var lines = LINES[safe];
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === safe); });
    $("query").innerHTML = lines.map(function (l, i) { return '<p class="' + (i === step - 1 && !cut ? "now" : i < step ? "past" : "") + '">' + l[0] + "</p>"; }).join("");
    $("accounts").innerHTML = sheet("Final on disk", disk) + (safe && step && step < lines.length && !cut ? sheet("Draft", draft) : "");
    $("status").textContent = message();
    $("opcost").textContent = total(disk);
    $("step").disabled = cut || step === lines.length;
    $("cut").disabled = cut || !step;
  }
  function reset() { step = 0; cut = false; disk = copy(START); draft = copy(START); draw(); }
  $("step").addEventListener("click", function () {
    var line = LINES[safe][step++];
    if (line[1]) draft[line[1]] += line[2];
    if (!safe || line[0] === "COMMIT") disk = copy(draft);
    draw();
  });
  $("cut").addEventListener("click", function () { cut = true; draw(); });
  $("reset").addEventListener("click", reset);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { safe = Number(b.dataset.op); reset(); }
  });
  reset();
})();

/* ---------- two transactions at once ---------- */
(function () {
  var LEVELS = ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"];
  // name, B's steps between the two reads of A, what A sees first and may see later, the first level that prevents it, what it means
  var CASES = [
    { name: "Dirty read", other: ["writes balance = 500"], end: "ROLLBACK", first: 1000, later: 500, safeFrom: 1, verb: "reads balance", bad: "The 500 that A saw never became final at all." },
    { name: "Non-repeatable read", other: ["writes balance = 500", "COMMIT"], first: 1000, later: 500, safeFrom: 2, verb: "reads balance", bad: "Inside one job, reading the same row twice gave two answers." },
    { name: "Phantom", other: ["adds a new account", "COMMIT"], first: 3, later: 4, safeFrom: 3, verb: "counts accounts", bad: "The earlier rows are fine, but a new row turned up in between." }
  ];
  var level = 1, which = 1;
  function $(id) { return document.getElementById(id); }
  function buttons(id, names, now) { $(id).innerHTML = names.map(function (n, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + (i === now) + '">' + n + "</button>"; }).join(""); }
  function draw() {
    var c = CASES[which], bad = level < c.safeFrom;
    var rows = [[c.verb + ": " + c.first, ""]].concat(c.other.map(function (o) { return ["", o]; }), [[c.verb + ": " + (bad ? c.later : c.first), ""]], c.end ? [["", c.end]] : []);
    var at = 1 + c.other.length;
    document.querySelectorAll("#levels button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === level); });
    document.querySelectorAll("#effects button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === which); });
    $("schedule").innerHTML = Lesson.sheet("Time runs from top to bottom", ["Transaction A", "Transaction B"], rows, function (r, k) { return r === at && k === 0 ? bad ? "now" : "seen" : ""; });
    $("verdict").textContent = bad ? c.name + " happened. " + c.bad : LEVELS[level] + " does not let this happen. The second answer is the same, " + c.first + ".";
  }
  buttons("levels", LEVELS, level); buttons("effects", CASES.map(function (c) { return c.name; }), which);
  $("levels").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { level = Number(b.dataset.v); draw(); } });
  $("effects").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { which = Number(b.dataset.v); draw(); } });
  draw();
})();
