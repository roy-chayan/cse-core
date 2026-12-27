/* The visuals of the Hub, Switch and Router lesson: four messages through a hub and a switch, how far a voice carries, and choosing a device. */

/* ---------- the same four messages through a hub and a switch ---------- */
(function () {
  var bn = Lesson.bn, PCS = ["A", "B", "C", "D"], SPOT = [[62, 44], [378, 44], [62, 246], [378, 246]], EVERYONE = -1;
  var MESSAGES = [[0, 2], [2, 0], [1, 2], [3, EVERYONE]], at = 0;
  function $(id) { return document.getElementById(id); }
  function others(from) { return [0, 1, 2, 3].filter(function (p) { return p !== from; }); }

  // Two frames for each message: it reaches the device, then it leaves.
  function build(smart) {
    var table = {}, wasted = 0, frames = [{ out: [], table: {}, wasted: 0, text: smart ? "The switch has just been turned on. Its MAC table is empty and it knows nobody." : "A hub has no table. It does not even know how to read a MAC address." }];
    MESSAGES.forEach(function (m) {
      var from = m[0], to = m[1], name = PCS[from] + (to === EVERYONE ? " to everyone" : " to " + PCS[to] + ""), fresh = smart && !(from in table), known = smart && to in table;
      if (smart) table[from] = true;
      frames.push({ from: from, to: to, out: [], table: Object.assign({}, table), fresh: fresh ? from : null, wasted: wasted, text: name + ". " + (!smart ? "The hub only received a signal." : fresh ? "The switch looked at the sender and noted: " + PCS[from] + " is on port " + (from + 1) + "." : PCS[from] + " is known already.") });
      var out = known ? [to] : others(from);
      if (to !== EVERYONE) wasted += out.length - 1;
      frames.push({ from: from, to: to, out: out, table: Object.assign({}, table), found: known ? to : null, wasted: wasted, text: to === EVERYONE ? "The call is for everyone, so " + (smart ? "the switch" : "the hub") + " gave it to all. This is a broadcast."
        : known ? PCS[to] + " is on port " + (to + 1) + ", as the table says. It went only there."
        : smart ? PCS[to] + " could be anywhere, the switch does not know. So for now it goes to everyone." : "The hub gave it to everyone. " + others(from).filter(function (p) { return p !== to; }).map(function (p) { return PCS[p]; }).join(" and ") + " opened it, looked, and threw it away." });
    });
    return frames;
  }
  function draw(f) {
    var smart = at === 1;
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("lan").innerHTML = SPOT.map(function (s, i) {
      var used = i === f.from || f.out.indexOf(i) >= 0;
      return '<path class="' + (used ? "now" : "") + '" d="M' + s.join(" ") + 'L220 145"/>';
    }).join("") + SPOT.map(function (s, i) {
      var got = f.out.indexOf(i) >= 0, sends = i === f.from, wanted = got && (f.to === i || f.to === EVERYONE);
      return '<g class="' + (sends ? "now" : wanted ? "took" : got ? "lost" : "") + '"><rect x="' + (s[0] - 52) + '" y="' + (s[1] - 30) + '" width="104" height="60" rx="9"/><text x="' + s[0] + '" y="' + (s[1] - (sends || got ? 3 : -7)) + '">' + PCS[i] + "</text>" +
        (sends || got ? '<text class="note" x="' + s[0] + '" y="' + (s[1] + 19) + '">' + (sends ? "sent" : wanted ? "took it" : "dropped") + "</text>" : "") + "</g>" +
        '<text class="port" x="' + (s[0] < 220 ? 148 : 292) + '" y="' + (s[1] < 145 ? 118 : 179) + '">' + (i + 1) + "</text>";
    }).join("") + '<rect class="box" x="164" y="120" width="112" height="50" rx="8"/><text class="boxname" x="220" y="152">' + (smart ? "Switch" : "Hub") + "</text>";
    $("macs").innerHTML = PCS.map(function (n, i) {
      var has = f.table[i];
      return '<p class="' + (f.fresh === i || f.found === i ? "now" : has ? "has" : "") + '"><span>port ' + (i + 1) + "</span><b>" + (!smart ? "–" : has ? "MAC " + n : "?") + "</b></p>";
    }).join("");
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.wasted) + (f.wasted === 1 ? " time" : " times");
  }
  $("ops").innerHTML = ["Hub", "Switch"].map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
  var load = Lesson.stepper(2200, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(build(at === 1)); }
  });
  load(build(false));
})();

/* ---------- how far a voice carries ---------- */
(function () {
  // The name, whether both rooms are one area for collisions and for broadcasts, and why.
  var CHOICES = [
    ["Hub", true, true, "1 collision domain, 1 broadcast domain. It is like being in one room: when one speaks, the rest must be silent."],
    ["Bridge", false, true, "2 collision domains, 1 broadcast domain. The two rooms can now talk at the same time. But “everyone, listen” still goes across."],
    ["Router", false, false, "2 collision domains, 2 broadcast domains. The two rooms are now separate networks, and each room’s calls stay inside it."],
    ["Switches everywhere", null, true, "5 collision domains, 1 broadcast domain. Every wire is alone, so there is nobody to get mixed with. But a broadcast still reaches everyone."]
  ];
  var PCS = [["PC 1", 52, 52], ["PC 2", 52, 168], ["PC 3", 388, 52], ["PC 4", 388, 168]], at = 0;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CHOICES[at], all = c[1] === null, name = all ? "Switch" : "Hub";
    function box(text, x, y, cls) { return '<rect class="' + cls + '" x="' + (x - 33) + '" y="' + (y - 19) + '" width="66" height="38" rx="7"/><text x="' + x + '" y="' + (y + 6) + '">' + text + "</text>"; }
    function zone(cls, x, wide, gap) { return '<rect class="' + cls + '" x="' + (x + gap) + '" y="' + gap + '" width="' + (wide - 2 * gap) + '" height="' + (220 - 2 * gap) + '" rx="16"/>'; }
    var ties = PCS.map(function (p) { return "M" + p[1] + " " + p[2] + "L" + (p[1] < 220 ? 142 : 298) + " 110"; }).concat(all ? ["M142 110H298"] : ["M142 110H220", "M220 110H298"]);
    $("areas").innerHTML = (c[2] ? zone("reach", 0, 440, 3) : zone("reach", 0, 218, 3) + zone("reach", 222, 218, 3)) +
      (all ? "" : c[1] ? zone("clash", 0, 440, 11) : zone("clash", 0, 218, 11) + zone("clash", 222, 218, 11)) +
      ties.map(function (d) { return (all ? '<path class="clash" d="' + d + '"/>' : "") + '<path class="cord" d="' + d + '"/>'; }).join("") +
      PCS.map(function (p) { return box(p[0], p[1], p[2], "pc"); }).join("") + box(name, 142, 110, "dev") + box(name, 298, 110, "dev") + (all ? "" : box(c[0], 220, 110, "mid"));
    [].forEach.call($("joiners").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("verdict").textContent = c[3];
  }
  $("joiners").innerHTML = CHOICES.map(function (c) { return '<button type="button">' + c[0] + "</button>"; }).join("");
  $("joiners").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("joiners").children, b); draw(); }
  });
  draw();
})();

/* ---------- choosing a device ---------- */
(function () {
  // The job, the best device, why, and sometimes a second fair answer with its reason.
  var CASES = [
    ["20 computers in one room. All are on the same network and will send files to each other.", "switch", "Many devices on one network, and each message goes only to its receiver."],
    ["The office’s whole network must be joined to the internet.", "router", "The internet is a separate network. Only a router knows the way there."],
    ["A cable reaches 100 metres, but the next building is 150 metres away. The signal is getting weak.", "repeater", "It is enough to make the signal fresh midway, no other cleverness is needed.", "switch", "A switch also sends a fresh signal on each port, and in practice that is what people install today. But the device for only this job is called a repeater."],
    ["In the meeting room, phones and laptops should join the office network without a cable.", "ap", "An access point joins Wi-Fi devices to the wired network."],
    ["Accounts and guests have separate networks. Still, one printer should be usable from both sides, by the rules.", "router", "Talking between two separate networks means a router, or a layer 3 switch. The rules are set there too."],
    ["All the ports of the switch are full. Ten more computers will join the same network.", "switch", "Bring another switch and join it to the first. It is still one network."]
  ];
  var HINTS = {
    "switch": "Think again. Are there separate networks here, or only one?",
    router: "Think again. Are both sides on the same network?",
    repeater: "Think again. Is the problem the address, or a weak signal?",
    ap: "Think again. Can these devices be plugged into a cable?"
  };
  var at = 0, picked = null;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CASES[at];
    $("case").textContent = c[0];
    document.querySelectorAll("#kinds button").forEach(function (k) { k.setAttribute("aria-pressed", k.dataset.v === picked); });
    $("answer").textContent = picked === null ? "Inside one network, or between two?" : picked === c[1] ? "Right. " + c[2] : picked === c[3] ? "This works too. " + c[4] : HINTS[c[1]];
  }
  $("kinds").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { picked = b.dataset.v; draw(); }
  });
  $("more").addEventListener("click", function () { at = (at + 1) % CASES.length; picked = null; draw(); });
  draw();
})();
