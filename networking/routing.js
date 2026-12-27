/* The two visuals of the Routing lesson: six routers whose roads can be cut, and the longest prefix match. */

/* ---------- six routers ---------- */
(function () {
  var SPOT = { A: [32, 160], B: [150, 34], C: [150, 286], D: [330, 34], E: [330, 286], F: [448, 160] };
  var ROADS = [["A", "B", 1], ["A", "C", 4], ["B", "C", 1], ["B", "D", 5], ["C", "E", 2], ["D", "E", 1], ["D", "F", 2], ["E", "F", 5]];
  var NAMES = Object.keys(SPOT), FROM = "A", TO = "F", STEP_MS = 850;
  var cut = {}, chosen = FROM, at = null, busy = false, tables;
  function $(id) { return document.getElementById(id); }

  $("arr").innerHTML = ROADS.map(function (r, i) {
    var a = SPOT[r[0]], b = SPOT[r[1]], d = "M" + a + "L" + b;
    return '<g class="road" data-r="' + i + '" role="button" tabindex="0"><path class="hit" d="' + d + '"/><path class="link" d="' + d + '"/><g class="weight" transform="translate(' + (a[0] + b[0]) / 2 + " " + (a[1] + b[1]) / 2 + ')"><rect x="-17" y="-17" width="34" height="34" rx="8"/><text y="6"></text></g></g>';
  }).join("") + NAMES.map(function (n) {
    return '<g class="item" data-n="' + n + '" role="button" tabindex="0" aria-label="Router ' + n + '-এর table" style="transform:translate(' + SPOT[n][0] + "px," + SPOT[n][1] + 'px)"><rect x="-26" y="-26" width="52" height="52"/><text y="8">' + n + "</text></g>";
  }).join("");

  function roads(n) {
    return ROADS.filter(function (r, i) { return !cut[i] && (r[0] === n || r[1] === n); })
      .map(function (r) { return [r[0] === n ? r[1] : r[0], r[2]]; });
  }
  // tables[n][t] = [cost, next router]. Each router listens to its neighbours until nothing changes.
  function learn() {
    tables = {};
    NAMES.forEach(function (n) { tables[n] = {}; tables[n][n] = [0, n]; });
    for (var changed = true; changed;) {
      changed = false;
      NAMES.forEach(function (n) {
        roads(n).forEach(function (r) {
          for (var t in tables[r[0]]) {
            var cost = r[1] + tables[r[0]][t][0];
            if (!tables[n][t] || cost < tables[n][t][0]) { tables[n][t] = [cost, r[0]]; changed = true; }
          }
        });
      });
    }
  }
  function path() {
    var list = [FROM];
    if (!tables[FROM][TO]) return list;
    while (list[list.length - 1] !== TO) list.push(tables[list[list.length - 1]][TO][1]);
    return list;
  }
  function draw(text) {
    var way = path(), route = tables[FROM][TO];
    document.querySelectorAll("#arr .road").forEach(function (g, i) {
      var r = ROADS[i], k = way.indexOf(r[0]), m = way.indexOf(r[1]), line = g.querySelector(".link");
      line.classList.toggle("dim", !!cut[i]);
      line.classList.toggle("fresh", !cut[i] && k >= 0 && m >= 0 && Math.abs(k - m) === 1);
      g.querySelector("text").textContent = cut[i] ? "×" : r[2];
      g.setAttribute("aria-label", r[0] + " থেকে " + r[1] + ", খরচ " + r[2] + (cut[i] ? ", কাটা" : ""));
    });
    document.querySelectorAll("#arr .item").forEach(function (g) {
      g.classList.toggle("found", g.dataset.n === at);
      g.classList.toggle("wait", at === null && g.dataset.n === chosen);
    });
    $("whose").textContent = "Router " + chosen + "-এর table";
    $("table").innerHTML = NAMES.filter(function (n) { return n !== chosen; }).map(function (n) {
      var r = tables[chosen][n];
      return "<p>" + n + (n === "F" ? "-এ" : "-তে") + " যেতে<b>" + (r ? r[1] + " দিয়ে, " + r[0] : "পথ নেই") + "</b></p>";
    }).join("");
    $("send").disabled = $("reset").disabled = busy;
    $("status").textContent = text;
    $("opcost").textContent = route ? route[0] : "নেই";
  }
  function tell() {
    return tables[FROM][TO] ? "এখন পথ: " + path().join(" → ") + "।" : "A থেকে F-এ যাওয়ার কোনো পথ নেই।";
  }
  function press(e) {
    if (busy) return;
    var road = e.target.closest(".road"), node = e.target.closest(".item");
    if (node) { chosen = node.dataset.n; return draw("Router " + chosen + " শুধু পরের ধাপটি জানে, বাকি পথ নয়।"); }
    if (!road) return;
    var i = road.dataset.r, r = ROADS[i];
    cut[i] = !cut[i];
    learn();
    draw(r[0] + " আর " + r[1] + "-এর রাস্তা " + (cut[i] ? "কাটা গেল। " : "ঠিক হলো। ") + tell());
  }
  $("arr").addEventListener("click", press);
  $("arr").addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(e); }
  });
  $("send").addEventListener("click", function () {
    var way = path();
    if (way.length === 1) {
      return draw("Router A-র table-এ F-এর কোনো পথ নেই, তাই packet ফেলে দিল।");
    }
    busy = true;
    Lesson.play(way.map(function (n, k) {
      return function () {
        at = chosen = n;
        draw(n === TO ? "পৌঁছে গেছে, " + (way.length - 1) + " hop-এ।" : "Packet " + n + "-তে। Table বলছে, F-এ যেতে হলে " + way[k + 1] + "-এর দিকে।");
      };
    }), STEP_MS, function () {
      busy = false; at = null; chosen = FROM;
      draw("পৌঁছে গেছে, " + (way.length - 1) + " hop-এ: " + way.join(" → ") + "।");
    });
  });
  $("reset").addEventListener("click", function () { cut = {}; chosen = FROM; learn(); draw("সব রাস্তা চালু। " + tell()); });
  learn();
  draw(tell());
})();

/* ---------- the longest prefix ---------- */
(function () {
  var RULES = [["0.0.0.0", 0, "ISP"], ["10.0.0.0", 8, "Router A"], ["10.1.0.0", 16, "Router B"], ["10.1.2.0", 24, "Router C"]];
  var TARGETS = ["10.1.2.7", "10.1.9.9", "10.200.0.1", "8.8.8.8"];
  function $(id) { return document.getElementById(id); }
  // Every prefix here ends between two of the four numbers, so whole numbers can be compared.
  function matches(ip, rule) { return ip.split(".").slice(0, rule[1] / 8).join() === rule[0].split(".").slice(0, rule[1] / 8).join(); }
  $("targets").innerHTML = TARGETS.map(function (t) { return '<button type="button">' + t + "</button>"; }).join("");
  function draw(ip) {
    var fit = RULES.filter(function (r) { return matches(ip, r); }), best = fit[fit.length - 1];
    $("rules").innerHTML = RULES.map(function (r) {
      var yes = fit.indexOf(r) >= 0;
      return '<p class="' + (r === best ? "now" : yes ? "yes" : "") + '"><b>' + r[0] + "/" + r[1] + "</b><span>" + r[2] + "</span><span>" + (r === best ? "জিতল" : yes ? "মেলে" : "মেলে না") + "</span></p>";
    }).join("");
    document.querySelectorAll("#targets button").forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === ip); });
    $("verdict").textContent = ip + " মিলেছে " + fit.length + "টি লাইনের সঙ্গে। সবচেয়ে লম্বা prefix /" + best[1] + ", তাই যাবে " + best[2] + "-এর কাছে।";
  }
  $("targets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(b.textContent);
  });
  draw(TARGETS[0]);
})();

/* ---------- finding a fault, one step at a time ---------- */
(function () {
  var STEPS = [["আমার ঠিকানা আছে?", "ipconfig"], ["Router সাড়া দেয়?", "ping 192.168.0.1"], ["বাইরের দুনিয়া?", "ping 8.8.8.8"], ["নাম খুঁজে পায়?", "nslookup"], ["Site কথা বলে?", "curl -I"]];
  // Name, the step that fails, what to do.
  var FAULTS = [
    ["ঠিকানা নেই", 0, "তার, port-এর বাতি আর Wi-Fi দেখুন। 169.254 দিয়ে শুরু ঠিকানা মানে কোনো DHCP server উত্তর দেয়নি।"],
    ["ভুল gateway", 1, "ঠিকানা আছে, কিন্তু router পর্যন্ত পথ বন্ধ। Mask, gateway আর VLAN মেলান, router চালু কি না দেখুন।"],
    ["লাইন বন্ধ", 2, "ভেতরে সব ঠিক। traceroute চালিয়ে দেখুন শেষ কোন router সাড়া দেয়, তারপর internet provider-কে ফোন করুন।"],
    ["DNS চুপ", 3, "পথ খোলা, কিন্তু নাম কেউ চেনে না। আরেকটি DNS server দিয়ে দেখুন, যেমন 1.1.1.1।"],
    ["শুধু একটি site", 4, "আপনার network ঠিক আছে। ওই server বন্ধ, নয়তো কোনো firewall port 443 আটকাচ্ছে।"]
  ];
  Lesson.tabs("faults", FAULTS.map(function (f) { return f[0]; }), function (i) {
    document.getElementById("fault-steps").innerHTML = STEPS.map(function (s, k) {
      return "<p><b>" + (k + 1) + "</b><span>" + s[0] + "</span><i>" + s[1] + "</i><i>" + (k < FAULTS[i][1] ? "ঠিক" : k === FAULTS[i][1] ? "✗ না" : "–") + "</i></p>";
    }).join("");
    document.getElementById("fault-say").textContent = FAULTS[i][2];
  });
})();
