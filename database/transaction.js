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
      if (total(disk) < total(START)) return "Rina-র টাকা কাটা গেছে, Karim পায়নি। 500 টাকা হাওয়া।";
      if (disk.Rina === START.Rina) return "কাজ শেষ হয়নি, তাই একটুও হয়নি। টাকা যেখানে ছিল সেখানেই, নিশ্চিন্তে আবার চেষ্টা করা যায়।";
      return last ? "কাজ আগেই পাকা হয়ে গিয়েছিল। বিদ্যুৎ গেলেও টাকা ঠিক জায়গায়।" : "";
    }
    if (!step) return "Rina পাঠাবে 500 টাকা। যেকোনো ধাপের পরে বিদ্যুৎ কেটে দেখুন।";
    if (last) return safe ? "COMMIT হলো। দুটি বদল একসঙ্গে পাকা।" : "এবার বেঁচে গেলাম, মাঝখানে কিছু হয়নি বলে।";
    if (!safe) return "কাটা হয়ে গেছে, আর সঙ্গে সঙ্গেই পাকা। জমা এখনো বাকি।";
    return step === 1 ? "এখন থেকে যা হবে, সব এক কাজ।" : "বদলটি আছে শুধু খসড়ায়, এই transaction ছাড়া কেউ দেখছে না।";
  }
  function sheet(title, o) {
    return Lesson.sheet(title, ["name", "balance"], [["Rina", o.Rina], ["Karim", o.Karim]], function (r, k) { return k === 1 && o[r ? "Karim" : "Rina"] !== START[r ? "Karim" : "Rina"] ? "seen" : ""; });
  }
  function draw() {
    var lines = LINES[safe];
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === safe); });
    $("query").innerHTML = lines.map(function (l, i) { return '<p class="' + (i === step - 1 && !cut ? "now" : i < step ? "past" : "") + '">' + l[0] + "</p>"; }).join("");
    $("accounts").innerHTML = sheet("Disk-এ পাকা", disk) + (safe && step && step < lines.length && !cut ? sheet("খসড়া", draft) : "");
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
    { name: "Dirty read", other: ["balance = 500 লেখে"], end: "ROLLBACK", first: 1000, later: 500, safeFrom: 1, verb: "balance পড়ে", bad: "A যে 500 দেখল, সেটি কোনোদিন পাকাই হয়নি।" },
    { name: "Non-repeatable read", other: ["balance = 500 লেখে", "COMMIT"], first: 1000, later: 500, safeFrom: 2, verb: "balance পড়ে", bad: "একই কাজের ভেতরে একই row দুবার পড়ে দুই উত্তর।" },
    { name: "Phantom", other: ["নতুন account যোগ", "COMMIT"], first: 3, later: 4, safeFrom: 3, verb: "account গোনে", bad: "আগের row-গুলো ঠিক আছে, কিন্তু মাঝখানে একটি নতুন row হাজির।" }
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
    $("schedule").innerHTML = Lesson.sheet("সময় ওপর থেকে নিচে", ["Transaction A", "Transaction B"], rows, function (r, k) { return r === at && k === 0 ? bad ? "now" : "seen" : ""; });
    $("verdict").textContent = bad ? c.name + " ঘটল। " + c.bad : LEVELS[level] + "-এ এটি ঘটে না। দ্বিতীয়বারও একই উত্তর, " + c.first + "।";
  }
  buttons("levels", LEVELS, level); buttons("effects", CASES.map(function (c) { return c.name; }), which);
  $("levels").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { level = Number(b.dataset.v); draw(); } });
  $("effects").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { which = Number(b.dataset.v); draw(); } });
  draw();
})();
