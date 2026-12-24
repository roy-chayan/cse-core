/* The two visuals of the Network Model lesson: one message on its way, and a message cut into packets. */

/* ---------- one message on its way ---------- */
(function () {
  var HOSTS = [
    { name: "Your computer", layers: ["Application", "Transport", "Network", "Link"] },
    { name: "Router", layers: ["Network", "Link"] },
    { name: "Server", layers: ["Application", "Transport", "Network", "Link"] }
  ];
  var BYTES = { tcp: 20, ip: 20, eth: 18 };
  var TCP = "50512 → 80", IP = "10.0.1.5 → 10.0.2.9", FIRST = "PC → Router", SECOND = "Router → Server";
  // at: [host, layer], or the number of a cable. look: the part being read or added now.
  var FRAMES = [
    { at: [0, "Application"], look: "data", text: "A program such as a browser made the message: Hi." },
    { at: [0, "Transport"], tcp: TCP, look: "tcp", text: "The Transport layer wrote from which program to which: from port 50512 to 80." },
    { at: [0, "Network"], tcp: TCP, ip: IP, look: "ip", text: "The Network layer wrote from which computer to which." },
    { at: [0, "Link"], tcp: TCP, ip: IP, eth: FIRST, look: "eth", text: "The server is on another network, so the Link layer’s envelope carries the MAC address of the router next door." },
    { at: 0, tcp: TCP, ip: IP, eth: FIRST, text: "Now onto the wire. Nothing but 0 and 1 is travelling." },
    { at: [1, "Link"], tcp: TCP, ip: IP, eth: FIRST, look: "eth", text: "The router saw that the envelope is addressed to it, and opened it." },
    { at: [1, "Network"], tcp: TCP, ip: IP, look: "ip", text: "Inside is the IP address 10.0.2.9. The router knows it is on the network on its other side." },
    { at: [1, "Link"], tcp: TCP, ip: IP, eth: SECOND, look: "eth", text: "The router put on a new envelope, this time with the server’s MAC address. It read nothing further inside." },
    { at: 1, tcp: TCP, ip: IP, eth: SECOND, text: "On the wire again, in the second network." },
    { at: [2, "Link"], tcp: TCP, ip: IP, eth: SECOND, look: "eth", text: "The server saw that the envelope is addressed to it, and opened it." },
    { at: [2, "Network"], tcp: TCP, ip: IP, look: "ip", text: "The IP address is its own too. It opened this envelope as well." },
    { at: [2, "Transport"], tcp: TCP, look: "tcp", text: "Port 80 means the web server program. The last envelope is opened and the content is given to it." },
    { at: [2, "Application"], look: "data", text: "The program received exactly what was sent: Hi. It knows nothing of what happened in between." }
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
    $("verdict").textContent = num(size) + " bytes need " + count + (count === 1 ? " packet" : " packets") + ", and the wire carried " + num(total) + " bytes in all." +
      (short ? " Ethernet does not carry anything shorter than 64 bytes, so the empty part is filled up." : " Of that, " + Math.round((total - size) / total * 100) + "% is headers.");
    document.querySelectorAll("#sizes button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === size); });
  }
  $("sizes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(10000);
})();
