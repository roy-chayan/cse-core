/* The three visuals of the IP Address lesson: the 32 bits, whether two addresses share a network, and blocks of different sizes. */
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
    $("facts").innerHTML = [["Mask", toIp(mask)], ["Network", toIp(network)], ["প্রথম host", toIp(network + 1)], ["শেষ host", toIp(last - 1)], ["Broadcast", toIp(last)]].map(function (f) {
      return "<p>" + f[0] + "<b>" + f[1] + "</b></p>";
    }).join("");
    $("opcost").textContent = (size - 2).toLocaleString("en-IN");
    var text = toIp(number) + "/" + prefix + ": প্রথম " + prefix + " bit network, বাকি " + (32 - prefix) + " bit host।";
    if (touched !== null) text += touched < prefix ? " Network অংশের bit বদলেছেন, তাই এটি এখন অন্য network।" : " Host অংশের bit বদলেছেন, network একই আছে।";
    if (number === network) text += " Host-এর সব bit 0, তাই এটি network address।";
    if (number === last) text += " Host-এর সব bit 1, তাই এটি broadcast address।";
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
    $("pair").innerHTML = [["আপনি", ME], ["ওপাশ", TARGETS[target]]].map(function (r, i) {
      return '<p class="' + (i && !equal ? "no" : "") + '"><span>' + r[0] + "</span><i>" + mark(r[1]) + "</i><i>→ " + mark(nets[i]) + "</i></p>";
    }).join("");
    press("targets", target); press("cuts", cut);
    $("verdict").textContent = equal
      ? "দুজনেরই network " + nets[0] + "/" + prefix + "। একই network, তাই packet সরাসরি যাবে।"
      : nets[0] + " আর " + nets[1] + " আলাদা network। Packet যাবে router " + GATE + "-এর কাছে।";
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

  /* ---------- a size for each ---------- */
  var GROUPS = [["অতিথি", 60], ["Server", 10], ["বিক্রি", 100], ["হিসাব", 25]], ORDERS = ["যেমন চেয়েছে", "সবচেয়ে বড় আগে"], order = 0;
  $("orders").innerHTML = ORDERS.map(function (o, i) { return '<button type="button" data-v="' + i + '">' + o + "</button>"; }).join("");
  function sizeFor(devices) { var s = 4; while (s - 2 < devices) s *= 2; return s; }
  function place() {
    var queue = GROUPS.slice(), end = 0, bar = "", rows = "";
    if (order) queue.sort(function (a, b) { return b[1] - a[1]; });
    function box(name, from, size, kind) { return '<span class="' + kind + '" style="left:' + from / 2.56 + "%;width:" + size / 2.56 + '%">' + name + "</span>"; }
    queue.forEach(function (g, i) {
      var size = sizeFor(g[1]), from = Math.ceil(end / size) * size, fits = from + size <= 256;
      if (fits) {
        if (from > end) bar += box("", end, from - end, "hole");
        bar += box(i + 1, from, size, "");
        end = from + size;
      }
      rows += '<p class="' + (fits ? "" : "no") + '"><b>' + (i + 1) + "</b><span>" + g[0] + ", " + g[1] + "টি → " + size + "</span><i>" +
        (fits ? "192.168.1." + from + "/" + (32 - Math.log2(size)) + "</i><i>শেষ ." + (from + size - 1) : "জায়গা নেই</i><i>") + "</i></p>";
    });
    if (end < 256) bar += box("", end, 256 - end, "hole");
    $("street").innerHTML = bar; $("plots").innerHTML = rows;
    press("orders", order);
    $("fit").textContent = order
      ? "সবার জায়গা হলো। মাঝে ফাঁকা নেই, শেষের 16টি address এখনো খালি।"
      : "বিক্রির লাগে 128টি, আর সেটি শুরু হতে পারে শুধু 128 থেকে। তাই 80 থেকে 127, এই 48টি address ফাঁকা পড়ে রইল। বিক্রির পরে হিসাবের আর জায়গা নেই।";
  }
  $("orders").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { order = Number(b.dataset.v); place(); }
  });
  place();
})();
