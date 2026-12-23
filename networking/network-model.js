/* The two visuals of the Network Model lesson: one message on its way, and a message cut into packets. */

/* ---------- one message on its way ---------- */
(function () {
  var HOSTS = [
    { name: "আপনার computer", layers: ["Application", "Transport", "Network", "Link"] },
    { name: "Router", layers: ["Network", "Link"] },
    { name: "Server", layers: ["Application", "Transport", "Network", "Link"] }
  ];
  var BYTES = { tcp: 20, ip: 20, eth: 18 };
  var TCP = "50512 → 80", IP = "10.0.1.5 → 10.0.2.9", FIRST = "PC → Router", SECOND = "Router → Server";
  // at: [host, layer], or the number of a cable. look: the part being read or added now.
  var FRAMES = [
    { at: [0, "Application"], look: "data", text: "Browser-এর মতো কোনো program বার্তা তৈরি করল: Hi।" },
    { at: [0, "Transport"], tcp: TCP, look: "tcp", text: "Transport layer লিখল কোন program থেকে কোন program-এ: port 50512 থেকে 80।" },
    { at: [0, "Network"], tcp: TCP, ip: IP, look: "ip", text: "Network layer লিখল কোন computer থেকে কোন computer-এ।" },
    { at: [0, "Link"], tcp: TCP, ip: IP, eth: FIRST, look: "eth", text: "Server অন্য network-এ, তাই Link layer-এর খামে পাশের router-এর MAC address।" },
    { at: 0, tcp: TCP, ip: IP, eth: FIRST, text: "এবার তারে। যাচ্ছে শুধু 0 আর 1।" },
    { at: [1, "Link"], tcp: TCP, ip: IP, eth: FIRST, look: "eth", text: "Router দেখল খামটি তারই নামে, তাই খুলে ফেলল।" },
    { at: [1, "Network"], tcp: TCP, ip: IP, look: "ip", text: "ভেতরে IP address 10.0.2.9। Router জানে সেটি তার অন্য পাশের network-এ।" },
    { at: [1, "Link"], tcp: TCP, ip: IP, eth: SECOND, look: "eth", text: "Router নতুন খাম পরাল, এবার server-এর MAC address। ভেতরের কিছু পড়ল না।" },
    { at: 1, tcp: TCP, ip: IP, eth: SECOND, text: "আবার তারে, দ্বিতীয় network-এ।" },
    { at: [2, "Link"], tcp: TCP, ip: IP, eth: SECOND, look: "eth", text: "Server দেখল খামটি তার নামে, খুলে ফেলল।" },
    { at: [2, "Network"], tcp: TCP, ip: IP, look: "ip", text: "IP address-ও তার নিজের। এই খামও খুলল।" },
    { at: [2, "Transport"], tcp: TCP, look: "tcp", text: "Port 80 মানে web server program। শেষ খাম খুলে তাকেই দেওয়া হলো।" },
    { at: [2, "Application"], look: "data", text: "Program পেল ঠিক যা পাঠানো হয়েছিল: Hi। মাঝখানের কিছুই সে জানে না।" }
  ];
  function $(id) { return document.getElementById(id); }
  $("hosts").innerHTML = HOSTS.map(function (h, i) {
    return "<div><h4>" + h.name + "</h4>" + h.layers.map(function (l) { return '<p data-at="' + i + l + '">' + l + "</p>"; }).join("") + "</div>";
  }).join("");
  function wrap(frame, key, name, inside) {
    if (!frame[key]) return inside;
    return '<div class="nest"><p class="' + (frame.look === key ? "now" : "") + '"><b>' + name + "</b><span>" + frame[key] + "</span></p>" + inside + "</div>";
  }
  function draw(frame) {
    var here = frame.at.join ? frame.at.join("") : "", extra = 0;
    document.querySelectorAll("#hosts p").forEach(function (p) { p.classList.toggle("now", p.dataset.at === here); });
    [].forEach.call($("cable").children, function (c, i) { c.classList.toggle("now", frame.at === i); });
    var html = '<div class="letter ' + (frame.look === "data" ? "now" : "") + '">Hi</div>';
    html = wrap(frame, "tcp", "TCP · port", html);
    html = wrap(frame, "ip", "IP", html);
    html = wrap(frame, "eth", "Ethernet · MAC", html);
    for (var k in BYTES) if (frame[k]) extra += BYTES[k];
    $("parcel").innerHTML = html;
    $("status").textContent = frame.text;
    $("opcost").textContent = extra;
  }
  Lesson.stepper(1900, draw)(FRAMES);
})();

/* ---------- a message cut into packets ---------- */
(function () {
  var SIZES = [1, 100, 1460, 1461, 10000], MOST = 1460, HEAD = 58, SMALLEST = 64, FULL = MOST + HEAD;
  function $(id) { return document.getElementById(id); }
  function num(n) { return n.toLocaleString("en-IN"); }
  $("sizes").innerHTML = SIZES.map(function (s) { return '<button type="button" data-v="' + s + '">' + num(s) + "</button>"; }).join("");
  function draw(size) {
    var html = "", total = 0, count = Math.ceil(size / MOST), short = false;
    for (var i = 0; i < count; i++) {
      var part = Math.min(MOST, size - i * MOST), sent = Math.max(SMALLEST, part + HEAD);
      if (part + HEAD < SMALLEST) short = true;
      total += sent;
      html += "<p>" + (i + 1) + '<span><i class="head" style="width:' + (sent - part) / FULL * 100 + '%"></i><i style="width:' + part / FULL * 100 + '%"></i></span><small>' + num(sent) + "</small></p>";
    }
    $("pieces").innerHTML = html;
    $("verdict").textContent = num(size) + " byte পাঠাতে " + count + "টি packet, তারে গেল মোট " + num(total) + " byte।" +
      (short ? " Ethernet-এ 64 byte-এর ছোট কিছু যায় না, তাই ফাঁকা জায়গা ভরে দেওয়া হয়।" : " এর " + Math.round((total - size) / total * 100) + "% হলো header।");
    document.querySelectorAll("#sizes button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === size); });
  }
  $("sizes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(10000);
})();
