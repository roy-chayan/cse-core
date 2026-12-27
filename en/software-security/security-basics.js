/* The visuals of the Security basics lesson: naming what was broken, how a virus and a worm spread, which copy survives what, and reading a fake email.
   Nothing here touches a network. The spreading is only counting. */

/* ---------- which of the three was broken ---------- */
(function () {
  // What happened, the goals that were broken, and why.
  var CASES = [
    ["Somebody got into a hospital’s server and read the patients’ reports. Nothing was deleted, nothing was changed.", "c", "Everything is as before, yet the harm is done. People who should not have seen it saw it."],
    ["On results day, hundreds of thousands of false requests. The website does not open at all.", "a", "The information is secret, and it is right. It is just not there when needed."],
    ["An employee quietly changed the balance of their own account from 5,000 to 50,000.", "i", "Information was changed without permission. Integrity breaks even when the thief is not from outside."],
    ["Rainwater in the server room. Everything is off for two days, but no information is lost.", "a", "There is no thief here at all. Danger does not come only from people, and not being there is a loss of security too."],
    ["Somebody changed a downloaded program on the way, and there is extra code inside.", "i", "What was sent and what arrived are not the same. Comparing the hash would have shown it."],
    ["Ransomware has locked all the files. Before that it took a copy, and will leak it unless paid.", "ac", "Two are broken: the files do not open, so availability, and the thief has a copy, so confidentiality. A backup cures the first, not the second."]
  ];
  var HINTS = {
    c: "Think again. Is the main harm here a change or a stoppage, or that somebody saw it?",
    i: "Think again. The information is there and you can get it. But is it the same as before?",
    a: "Think again. Did somebody read or change it, or can it just not be used?",
    ac: "The files do look different, but the aim is not to put in false information. What can the owner not do now? And what does the thief have?"
  };
  var at = 0, picked = null;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CASES[at];
    $("case").textContent = c[0];
    document.querySelectorAll("#kinds button").forEach(function (k) { k.setAttribute("aria-pressed", k.dataset.v === picked); });
    $("answer").textContent = picked === null ? "Read, changed, or blocked?"
      : c[1].indexOf(picked) < 0 ? HINTS[c[1]]
      : (c[1].length > 1 ? "Right, but not just one. " : "Right. ") + c[2];
  }
  $("kinds").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { picked = b.dataset.v; draw(); }
  });
  $("more").addEventListener("click", function () { at = (at + 1) % CASES.length; picked = null; draw(); });
  draw();
})();

/* ---------- how a virus and a worm spread ---------- */
(function () {
  var bn = Lesson.bn, ALL = 16, ROOM = 8, at = 0;
  var PATCHED = [2, 3, 5, 6, 8, 9, 10, 12, 13, 15, 16];
  function $(id) { return document.getElementById(id); }
  // Every infected computer tries one new computer an hour, in order. The same rule as spread() in the Python part.
  function worm(reach, patched, tell) {
    var sick = [1], waiting = [], frames = [];
    for (var c = 2; c <= reach; c++) waiting.push(c);
    frames.push({ sick: [1], fresh: [], safe: patched, text: tell(0, [], [], 1) });
    for (var hour = 1; waiting.length; hour++) {
      var tried = waiting.splice(0, sick.length), fresh = tried.filter(function (c) { return patched.indexOf(c) < 0; });
      sick = sick.concat(fresh);
      frames.push({ sick: sick, fresh: fresh, safe: patched, text: tell(hour, tried, fresh, sick.length) });
    }
    return frames;
  }
  function virus() {
    var opened = { 2: 6, 5: 11, 7: 3 }, sick = [1], frames = [{ sick: [1], fresh: [], safe: [], text: "A file on number 1 has a virus. It has been emailed to everyone." }];
    for (var hour = 1; hour <= 8; hour++) {
      var who = opened[hour];
      if (who) sick = sick.concat(who);
      frames.push({ sick: sick, fresh: who ? [who] : [], safe: [], text: "Hour " + bn(hour) + ": " + (who ? "on number " + bn(who) + " somebody opened the file. The virus woke up."
        : hour === 8 ? "The rest did not open the file, so their computers are still healthy." : "Nobody opened the file. A virus cannot run by itself.") });
    }
    return frames;
  }
  function hours(hour) { return "Hour " + bn(hour) + ": "; }
  var walled = worm(ROOM, [], function (hour, tried, fresh, n) {
    return hour ? hours(hour) + "Newly infected: " + bn(fresh.length) + ", all in the same room." : "There is a firewall between the two rooms. The worm is on number 1 in the first room.";
  });
  walled.push({ sick: walled[walled.length - 1].sick, fresh: [], safe: [], text: "Hour 4: the first room is all gone, but there is no way past the firewall. Work goes on in the second room." });
  var RUNS = [
    { name: "Virus", frames: virus() },
    { name: "Worm", frames: worm(ALL, [], function (hour, tried, fresh, n) {
      return hour ? hours(hour) + "Newly infected: " + bn(fresh.length) + ". " + (n === ALL ? "The whole office is gone, and nobody made a single click." : "Every infected computer is now an attacker itself.") : "A worm on number 1. All the computers have the same hole, and none has the patch.";
    }) },
    { name: "Worm, with patches", frames: worm(ALL, PATCHED, function (hour, tried, fresh, n) {
      return !hour ? bn(PATCHED.length) + " have the patch, " + bn(ALL - PATCHED.length) + " do not. The worm is on number 1."
        : hours(hour) + (fresh.length ? "number " + bn(fresh[0]) + " had no patch, so the worm got in." : tried[0] === ALL ? "The last try failed too. Only those without a patch are gone." : tried.map(function (c) { return bn(c); }).join(" and ") + ": the worm tried here and turned back, they are patched.");
    }) },
    { name: "Worm, divided network", frames: walled, split: true }
  ];
  function draw(frame) {
    var run = RUNS[at], html = "";
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    for (var room = 0; room < 2; room++) {
      html += "<div>";
      for (var c = room * ROOM + 1; c <= (room + 1) * ROOM; c++) {
        var sick = frame.sick.indexOf(c) >= 0, safe = frame.safe.indexOf(c) >= 0;
        html += '<i class="' + (frame.fresh.indexOf(c) >= 0 ? "now" : sick ? "sick" : safe ? "safe" : "") + '"><b>' + bn(c) + "</b>" + (sick ? "infected" : safe ? "patch" : "healthy") + "</i>";
      }
      html += "</div>";
    }
    $("office").className = "pcs" + (run.split ? " halves" : "");
    $("office").innerHTML = html;
    $("status").textContent = frame.text;
    $("opcost").textContent = bn(frame.sick.length) + " / " + bn(ALL);
  }
  $("ops").innerHTML = RUNS.map(function (r) { return '<button type="button">' + r.name + "</button>"; }).join("");
  var load = Lesson.stepper(1300, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(RUNS[at].frames); }
  });
  load(RUNS[at].frames);
})();

/* ---------- which copy survives what ---------- */
(function () {
  var DANGERS = ["The disk breaks", "You delete by mistake", "Ransomware", "A fire in the room"], WORDS = { y: "can be restored", n: "all lost", m: "if old versions are kept" };
  // One letter for each danger: y survives, n does not, m only when old versions are kept.
  var COPIES = [
    ["Another folder on the same disk", "nynn", "This is hardly a copy at all. Both stand on the same thing, so they go together."],
    ["A USB disk always plugged in", "yynn", "It saves you if the disk breaks. But where the computer can write, ransomware can too."],
    ["Cloud sync", "ymmy", "Sync means keeping two sides the same. If a file is damaged here, that is what arrives there. Only keeping old versions saves you."],
    ["A disk elsewhere, unplugged", "yyyy", "The cable is not in, so malware cannot reach it. It has one price: you lose the work done since the last backup. So make one regularly."]
  ];
  var at = 1;
  function $(id) { return document.getElementById(id); }
  function draw() {
    [].forEach.call($("copies").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("dangers").innerHTML = DANGERS.map(function (d, i) {
      var how = COPIES[at][1][i];
      return '<li class="' + (how === "n" ? "dead" : "") + '"><b>' + d + "</b><span>" + WORDS[how] + "</span></li>";
    }).join("");
    $("verdict").textContent = COPIES[at][2];
  }
  $("copies").innerHTML = COPIES.map(function (c) { return '<button type="button">' + c[0] + "</button>"; }).join("");
  $("copies").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("copies").children, b); draw(); }
  });
  draw();
})();

/* ---------- reading a fake email ---------- */
(function () {
  // Pieces of the email. A piece with a reason can be pressed; "ok" marks the one that proves nothing either way.
  var LINES = [
    ["From", ["Nodi Bank Support &lt;", ["help@nodibank-verify.example", "Anyone can write any name, you must look at the address. The real one is nodibank.example, this is nodibank-verify.example. With the dash in the middle it is a completely different address."], "&gt;"]],
    ["Subject", [["Urgent: your account closes within 2 hours", "Fear and hurry together. The aim is that you get no time to ask anybody."]]],
    ["", [["Dear customer,", "Your bank knows your name. When the same email goes to thousands, no name can be written. But a name does not make it real either, spear phishing uses names."]]],
    ["", ["A suspicious transaction was found on your account. To keep it open, log in here now: ", ["nodibank.example/login", "The text says one thing, the link goes to another. It would have gone to nodibank.example.check-login.example. Read the end: the owner is check-login. On a computer, hold the mouse over a link to see where it really goes."]]],
    ["", [["Reply to this email with the OTP you got on your phone.", "This is the biggest sign. The OTP is your second lock, and no bank asks for it by email or phone. Whoever asks for it, take them for a thief."]]],
    ["", ["Details: ", ["statement.pdf.exe", "The last part is the real identity. This is not a PDF but a program. It starts running as soon as you open it. This is just how a Trojan comes."]]],
    ["", [["Nodi Bank, Head Office, Dhaka", "This is not suspicious, but not a reason for trust either. Copying a logo, an address and a footer takes a minute. They prove nothing.", "ok"]]]
  ];
  var found = [], total = 0, bits = [], last = null;
  function $(id) { return document.getElementById(id); }
  $("letter").innerHTML = LINES.map(function (line) {
    return "<p>" + (line[0] ? "<small>" + line[0] + "</small> " : "") + line[1].map(function (piece) {
      if (typeof piece === "string") return piece;
      bits.push(piece);
      if (!piece[2]) total++;
      return '<button type="button" aria-pressed="false">' + piece[0] + "</button>";
    }).join("") + "</p>";
  }).join("");
  var buttons = [].slice.call($("letter").querySelectorAll("button"));
  function draw() {
    var hits = found.filter(function (i) { return !bits[i][2]; }).length;
    buttons.forEach(function (b, i) {
      b.setAttribute("aria-pressed", found.indexOf(i) >= 0);
      b.className = (found.indexOf(i) < 0 ? "" : bits[i][2] ? "plain" : "found") + (i === last ? " last" : "");
    });
    $("clue").textContent = "Found " + Lesson.bn(hits) + " / " + Lesson.bn(total) + ". " +
      (last === null ? "Press a part." : bits[last][1]);
  }
  $("letter").addEventListener("click", function (e) {
    var i = buttons.indexOf(e.target.closest("button"));
    if (i < 0) return;
    if (found.indexOf(i) < 0) found.push(i);
    last = i;
    draw();
  });
  draw();
})();
