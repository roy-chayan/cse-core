/* The visuals of the Virtualization and Cloud lesson: filling a server with VMs, who falls when something breaks,
   who looks after what in the cloud, and one day's bill. */

/* ---------- filling a server ---------- */
(function () {
  var bn = Lesson.bn, at = 0;
  var HAS = [["CPU", 32, "cores"], ["RAM", 96, "GB"], ["Disk", 4000, "GB"]];
  // The share of one VM, in the order of HAS.
  var SIZES = [["Ordinary VM", [4, 16, 500]], ["For calculation", [8, 8, 200]], ["For storing files", [2, 8, 1000]]];
  function $(id) { return document.getElementById(id); }
  function frames() {
    var need = SIZES[at][1], room = HAS.map(function (h, i) { return Math.floor(h[1] / need[i]); });
    var most = Math.min.apply(null, room), list = [];
    for (var n = 0; n <= most + 1; n++) list.push({ n: Math.min(n, most), stuck: n > most, limit: room.indexOf(most) });
    return list;
  }
  function say(f) {
    var need = SIZES[at][1];
    if (f.stuck) {
      var spare = HAS.map(function (h, i) { return [h[0], h[1] - f.n * need[i], h[2]]; }).filter(function (s) { return s[1]; });
      return "No room for another, the server is out of " + HAS[f.limit][0] + ". Yet still unused: " + spare.map(function (s) { return s[0] + " " + bn(s[1]) + " " + s[2]; }).join(", ") + ".";
    }
    if (!f.n) return "The server is empty. Each VM will take " + HAS.map(function (h, i) { return bn(need[i]) + (i ? " GB " + h[0].replace("Disk", "disk") : " cores"); }).join(", ") + ".";
    return "VM " + bn(f.n) + " is in place. Left of " + HAS[f.limit][0] + ": " + bn(HAS[f.limit][1] - f.n * need[f.limit]) + " " + HAS[f.limit][2] + ".";
  }
  function draw(f) {
    var need = SIZES[at][1];
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("rack").innerHTML = HAS.map(function (h, i) {
      var html = "";
      for (var k = 1; k <= f.n; k++) html += '<i class="' + (k === f.n && !f.stuck ? "now" : "") + '" style="width:' + need[i] / h[1] * 100 + '%"></i>';
      return "<p><b>" + h[0] + "</b><span>" + bn(f.n * need[i]) + " / " + bn(h[1]) + " " + h[2] + (f.stuck && i === f.limit ? ", used up" : "") + "</span></p><div>" + html + "</div>";
    }).join("");
    $("status").textContent = say(f);
    $("opcost").textContent = bn(f.n) + (f.n === 1 ? " VM" : " VMs");
  }
  $("ops").innerHTML = SIZES.map(function (s) { return '<button type="button">' + s[0] + "</button>"; }).join("");
  var load = Lesson.stepper(900, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(frames()); }
  });
  load(frames());
})();

/* Buttons where exactly one is chosen. Calls draw with its number, now and after each press. */
function choices(id, names, start, draw) {
  var box = document.getElementById(id);
  function pick(n) {
    [].forEach.call(box.children, function (b, i) { b.setAttribute("aria-pressed", i === n); });
    draw(n);
  }
  box.innerHTML = names.map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) pick([].indexOf.call(box.children, b));
  });
  pick(start);
}

/* ---------- who falls ---------- */
(function () {
  // Layers from the top. An array is three separate boxes; text is one box shared by all.
  var APPS = ["App 1", "App 2", "App 3"], GUESTS = ["Guest OS 1", "Guest OS 2", "Guest OS 3"];
  var KINDS = [
    { name: "VM, type 1", layers: [APPS, GUESTS, "Hypervisor", "Hardware"], own: true },
    { name: "VM, type 2", layers: [APPS, GUESTS, "Hypervisor", "Host OS", "Hardware"], own: true },
    { name: "Container", layers: [APPS, "Host OS, one kernel for all", "Hardware"], own: false }
  ];
  var FAULTS = ["App 1", "The kernel under App 1", "Hardware"], kind = 0, fault = 1;
  function draw() {
    var k = KINDS[kind], rows = k.layers, last = rows.length - 1;
    function dead(row, column) {
      if (fault === 2) return true;
      if (fault === 0) return row === 0 && column === 0;
      return k.own ? row < 2 && column === 0 : row < 2;
    }
    function box(text, row, column) {
      var off = dead(row, column), start = fault === 2 ? row === last : row === fault && !column;
      return '<span class="' + (start ? "now" : off ? "dead" : "") + '">' + text + (off ? "<small>" + (start ? "trouble" : "stopped") + "</small>" : "") + "</span>";
    }
    document.getElementById("floors").innerHTML = rows.map(function (r, i) {
      return "<div>" + (typeof r === "string" ? box(r, i, 0) : r.map(function (t, c) { return box(t, i, c); }).join("")) + "</div>";
    }).join("");
    document.getElementById("verdict").textContent =
      fault === 0 ? "Only that one stopped. Both ways are good enough to contain a mistake in an app."
      : fault === 2 ? "When the real computer goes, everyone on it goes, however nicely it was divided. So important things must be kept on at least two separate servers."
      : !k.own ? "App 1 has no kernel of its own, there is one for all. When it stopped, all three stopped. This is the price of containers being so light."
      : kind === 1 ? "Only the first VM stopped. But there is another whole OS below here, the host. If that stopped, every VM would stop."
      : "Only the first VM stopped. The others have their own kernels and noticed nothing.";
  }
  choices("kinds", KINDS.map(function (k) { return k.name; }), kind, function (n) { kind = n; draw(); });
  choices("faults", FAULTS, fault, function (n) { fault = n; draw(); });
})();

/* ---------- who looks after what ---------- */
(function () {
  var LAYERS = ["Data, and who gets in", "App", "Runtime and libraries", "Operating system", "Virtualization", "Server, disk, network", "Building, power, guards"];
  // How many layers, from the top, stay with you.
  var PLANS = [
    ["Your own server", 7, "All of it is yours. Full control, and when a disk dies at three in the morning, the phone call is yours too."],
    ["IaaS", 4, "An empty room for rent. You get a VM, but updating and patching the OS is up to you."],
    ["PaaS", 2, "A furnished room. You bring the code, the provider runs the rest. In return you must live with their languages and rules."],
    ["SaaS", 1, "A hotel. Open the browser and use it, no worry about updates. Still, passwords and who sees what are in your hands."]
  ];
  choices("plans", PLANS.map(function (p) { return p[0]; }), 1, function (n) {
    document.getElementById("duty").innerHTML = LAYERS.map(function (l, i) {
      var you = i < PLANS[n][1];
      return '<li class="' + (you ? "yours" : "") + '"><b>' + l + "</b><span>" + (you ? "You" : "Provider") + "</span></li>";
    }).join("");
    document.getElementById("answer").textContent = PLANS[n][2];
  });
})();

/* ---------- one day's bill: the same numbers as bill() in the Python part ---------- */
(function () {
  var bn = Lesson.bn, OWN = 1, CLOUD = 2;
  function times(n, value) { return Array.apply(null, Array(n)).map(function () { return value; }); }
  var DAYS = [
    ["Steady load", times(24, 4), "The servers are never idle, so the higher price of renting is pure loss. Your own is cheaper."],
    ["Office day", times(8, 1).concat(3, times(8, 8), 4, times(6, 1)), "At night seven of the eight parts sit idle. The cloud is a little cheaper, but the difference is small. Here the other questions will decide."],
    ["Exam results", times(10, 1).concat(20, 16, 8, 4, times(10, 1)), "20 servers bought for one busy hour, and they sleep for the rest of the day. The cloud is much cheaper."]
  ];
  choices("days", DAYS.map(function (d) { return d[0]; }), 2, function (n) {
    var need = DAYS[n][1], top = Math.max.apply(null, need), used = need.reduce(function (a, b) { return a + b; }, 0);
    var own = top * 24 * OWN, cloud = used * CLOUD, most = Math.max(own, cloud);
    document.getElementById("hours").innerHTML = "<p>Servers bought: " + bn(top) + "</p><div>" + need.map(function (v) { return '<i style="height:' + v / top * 100 + '%"></i>'; }).join("") +
      "</div><p><span>12 midnight</span><span>12 noon</span><span>12 midnight</span></p>";
    document.getElementById("bill").innerHTML = [["Own", own], ["Cloud", cloud]].map(function (b) {
      return "<p><span>" + b[0] + '</span><i style="width:' + b[1] / most * 100 + '%"></i><b>' + bn(b[1]) + " units</b></p>";
    }).join("");
    document.getElementById("clue").textContent = DAYS[n][2];
  });
})();
