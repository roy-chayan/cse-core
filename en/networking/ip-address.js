/* The two visuals of the IP Address lesson: the 32 bits, and whether two addresses share a network. */
(function () {
  function $(id) { return document.getElementById(id); }
  function toNumber(ip) { return ip.split(".").reduce(function (n, part) { return n * 256 + Number(part); }, 0); }
  function toIp(n) { return [24, 16, 8, 0].map(function (s) { return n >>> s & 255; }).join("."); }
  function maskOf(prefix) { return ~0 << (32 - prefix) >>> 0; }   // good for 1 to 32

  /* ---------- the 32 bits ---------- */
  var SAMPLES = ["192.168.1.10", "172.16.5.200", "10.0.1.5"];
  var number = toNumber(SAMPLES[0]), touched = null;

  $("samples").innerHTML = SAMPLES.map(function (s) { return '<button type="button">' + s + "</button>"; }).join("");
  $("octets").innerHTML = [0, 1, 2, 3].map(function (o) {
    var html = "";
    for (var k = 0; k < 8; k++) html += '<button type="button" data-b="' + (o * 8 + k) + '" aria-label="Bit ' + (o * 8 + k + 1) + '"></button>';
    return "<div><b></b>" + html + "</div>";
  }).join("");

  function draw() {
    var prefix = Number($("prefix").value), mask = maskOf(prefix), size = Math.pow(2, 32 - prefix);
    var network = (number & mask) >>> 0, last = network + size - 1;
    document.querySelectorAll("#octets button").forEach(function (b, i) {
      b.textContent = number >>> (31 - i) & 1;
      b.className = i === touched ? "now" : i < prefix ? "net" : "";
    });
    document.querySelectorAll("#octets b").forEach(function (b, o) { b.textContent = number >>> (24 - o * 8) & 255; });
    document.querySelectorAll("#samples button").forEach(function (b) { b.setAttribute("aria-pressed", toNumber(b.textContent) === number); });
    $("slash").textContent = "/" + prefix;
    $("facts").innerHTML = [["Mask", toIp(mask)], ["Network", toIp(network)], ["First host", toIp(network + 1)], ["Last host", toIp(last - 1)], ["Broadcast", toIp(last)]].map(function (f) {
      return "<p>" + f[0] + "<b>" + f[1] + "</b></p>";
    }).join("");
    $("opcost").textContent = (size - 2).toLocaleString("en-US");
    var text = toIp(number) + "/" + prefix + ": the first " + prefix + " bits are the network, the other " + (32 - prefix) + " are the host.";
    if (touched !== null) text += touched < prefix ? " You changed a bit of the network part, so this is another network now." : " You changed a bit of the host part, the network is the same.";
    if (number === network) text += " All host bits are 0, so this is the network address.";
    if (number === last) text += " All host bits are 1, so this is the broadcast address.";
    $("status").textContent = text;
  }
  $("octets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    touched = Number(b.dataset.b);
    number = (number ^ 1 << (31 - touched)) >>> 0;
    draw();
  });
  $("samples").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { number = toNumber(b.textContent); touched = null; draw(); }
  });
  $("prefix").addEventListener("input", function () { touched = null; draw(); });
  draw();

  /* ---------- the same network or not ---------- */
  var ME = "192.168.1.10", GATE = "192.168.1.1", TARGETS = ["192.168.1.77", "192.168.2.77", "192.168.200.5", "8.8.8.8"], CUTS = [24, 16];
  var target = 0, cut = 0;
  function buttons(id, names) {
    $(id).innerHTML = names.map(function (n, i) { return '<button type="button" data-v="' + i + '">' + n + "</button>"; }).join("");
  }
  buttons("targets", TARGETS);
  buttons("cuts", CUTS.map(function (c) { return "/" + c; }));
  function press(id, value) {
    document.querySelectorAll("#" + id + " button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === value); });
  }
  function compare() {
    var prefix = CUTS[cut], mask = maskOf(prefix), keep = prefix / 8;
    var nets = [ME, TARGETS[target]].map(function (ip) { return toIp((toNumber(ip) & mask) >>> 0); }), equal = nets[0] === nets[1];
    function mark(ip) {
      var parts = ip.split(".");
      return "<b>" + parts.slice(0, keep).join(".") + "</b>." + parts.slice(keep).join(".");
    }
    $("pair").innerHTML = [["You", ME], ["Them", TARGETS[target]]].map(function (r, i) {
      return '<p class="' + (i && !equal ? "no" : "") + '"><span>' + r[0] + "</span><i>" + mark(r[1]) + "</i><i>→ " + mark(nets[i]) + "</i></p>";
    }).join("");
    press("targets", target); press("cuts", cut);
    $("verdict").textContent = equal
      ? "Both are on the network " + nets[0] + "/" + prefix + ". The same network, so the packet goes directly."
      : nets[0] + " and " + nets[1] + " are different networks. The packet goes to the router, " + GATE + ".";
  }
  $("targets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { target = Number(b.dataset.v); compare(); }
  });
  $("cuts").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { cut = Number(b.dataset.v); compare(); }
  });
  compare();
})();
