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
    return '<g class="item" data-n="' + n + '" role="button" tabindex="0" aria-label="Router ' + n + ', its table" style="transform:translate(' + SPOT[n][0] + "px," + SPOT[n][1] + 'px)"><rect x="-26" y="-26" width="52" height="52"/><text y="8">' + n + "</text></g>";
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
      g.setAttribute("aria-label", r[0] + " to " + r[1] + ", cost " + r[2] + (cut[i] ? ", cut" : ""));
    });
    document.querySelectorAll("#arr .item").forEach(function (g) {
      g.classList.toggle("found", g.dataset.n === at);
      g.classList.toggle("wait", at === null && g.dataset.n === chosen);
    });
    $("whose").textContent = "Router " + chosen + " and its table";
    $("table").innerHTML = NAMES.filter(function (n) { return n !== chosen; }).map(function (n) {
      var r = tables[chosen][n];
      return "<p>To " + n + ": <b>" + (r ? "by " + r[1] + ", cost " + r[0] : "no way") + "</b></p>";
    }).join("");
    $("send").disabled = $("reset").disabled = busy;
    $("status").textContent = text;
    $("opcost").textContent = route ? route[0] : "No";
  }
  function tell() {
    return tables[FROM][TO] ? "The way now: " + path().join(" → ") + "." : "There is no way from A to F.";
  }
  function press(e) {
    if (busy) return;
    var road = e.target.closest(".road"), node = e.target.closest(".item");
    if (node) { chosen = node.dataset.n; return draw("Router " + chosen + " knows only the next step, not the rest of the way."); }
    if (!road) return;
    var i = road.dataset.r, r = ROADS[i];
    cut[i] = !cut[i];
    learn();
    draw(r[0] + " to " + r[1] + ": this road is " + (cut[i] ? "cut. " : "repaired. ") + tell());
  }
  $("arr").addEventListener("click", press);
  $("arr").addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(e); }
  });
  $("send").addEventListener("click", function () {
    var way = path();
    if (way.length === 1) {
      return draw("Router A has no way to F in its table, so it threw the packet away.");
    }
    busy = true;
    Lesson.play(way.map(function (n, k) {
      return function () {
        at = chosen = n;
        draw(n === TO ? "Arrived, hops: " + (way.length - 1) + "." : "Packet " + n + " has the packet. Its table says, to reach F go towards " + way[k + 1] + ".");
      };
    }), STEP_MS, function () {
      busy = false; at = null; chosen = FROM;
      draw("Arrived, hops: " + (way.length - 1) + ". The way: " + way.join(" → ") + ".");
    });
  });
  $("reset").addEventListener("click", function () { cut = {}; chosen = FROM; learn(); draw("All roads are open. " + tell()); });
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
      return '<p class="' + (r === best ? "now" : yes ? "yes" : "") + '"><b>' + r[0] + "/" + r[1] + "</b><span>" + r[2] + "</span><span>" + (r === best ? "wins" : yes ? "matches" : "no match") + "</span></p>";
    }).join("");
    document.querySelectorAll("#targets button").forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === ip); });
    $("verdict").textContent = ip + " matches this many lines: " + fit.length + ". The longest prefix is /" + best[1] + ", so it goes to " + best[2] + ".";
  }
  $("targets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(b.textContent);
  });
  draw(TARGETS[0]);
})();

/* ---------- finding a fault, one step at a time ---------- */
(function () {
  var STEPS = [["Have I an address?", "ipconfig"], ["Does the router answer?", "ping 192.168.0.1"], ["Does the world outside?", "ping 8.8.8.8"], ["Is the name found?", "nslookup"], ["Does the site speak?", "curl -I"]];
  // Name, the step that fails, what to do.
  var FAULTS = [
    ["No address", 0, "Look at the cable, the light on the port and the Wi-Fi. An address starting with 169.254 means that no DHCP server answered."],
    ["Wrong gateway", 1, "There is an address, but the road to the router is closed. Compare the mask, the gateway and the VLAN, and see whether the router is on."],
    ["The line is down", 2, "Inside all is well. Run traceroute to see the last router that answers, then call the internet provider."],
    ["DNS is silent", 3, "The road is open but nobody knows the names. Try another DNS server, such as 1.1.1.1."],
    ["Only one site", 4, "Your network is fine. That server is down, or a firewall is closing port 443."]
  ];
  Lesson.tabs("faults", FAULTS.map(function (f) { return f[0]; }), function (i) {
    document.getElementById("fault-steps").innerHTML = STEPS.map(function (s, k) {
      return "<p><b>" + (k + 1) + "</b><span>" + s[0] + "</span><i>" + s[1] + "</i><i>" + (k < FAULTS[i][1] ? "ok" : k === FAULTS[i][1] ? "✗ no" : "–") + "</i></p>";
    }).join("");
    document.getElementById("fault-say").textContent = FAULTS[i][2];
  });
})();
