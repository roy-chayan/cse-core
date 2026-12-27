/* The two visuals of the TCP and UDP lesson: messages over time, and how fast TCP dares to send. */

/* ---------- messages over time ---------- */
(function () {
  var LEFT = 64, RIGHT = 356, TOP = 58, ROW = 33, SLOPE = 14;
  var op = "tcp", kind = "fine", load;
  function $(id) { return document.getElementById(id); }

  // to: 1 goes to the server, -1 comes back, 0 is waiting. got: what the program on the server has by then.
  function tcp(kind) {
    var list = [], got = [];
    function add(to, note, text, lost) { list.push({ to: to, note: note, text: text, lost: lost, got: got.slice() }); }
    add(1, "SYN", "You: may we talk?");
    add(-1, "SYN, ACK", "Server: yes, I am ready too.");
    add(1, "ACK", "You: all right. The connection is made, now the data.");
    [1, 2, 3].forEach(function (n) {
      if (n === 2 && kind === "data") {
        add(1, "data 2", "Data 2 was lost on the way. You do not know it yet.", true);
        add(0, "timeout", "ACK 3 is not coming. Time is up, so it must be lost.");
        got.push(2);
        add(1, "data 2", "Data 2 is sent again, and this time it arrives.");
      } else {
        got.push(n);
        add(1, "data " + n, "Data " + n + " arrived.");
      }
      if (n === 2 && kind === "ack") {
        add(-1, "ACK 3", "Data 2 arrived, but the ACK itself was lost.", true);
        add(0, "timeout", "To you both look the same: no ACK came.");
        add(1, "data 2", "So you send it again. The server sees from the number that it already has this one, and throws it away.");
      }
      add(-1, "ACK " + (n + 1), n < 3 ? "Server: " + n + " and all before it are here, now give me " + (n + 1) + "." : "Everything arrived, in the right order, once each.");
    });
    return list;
  }
  function udp(kind) {
    var got = [];
    return [1, 2, 3].map(function (n) {
      var lost = n === 2 && kind === "data";
      if (!lost) got.push(n);
      var text = lost ? "Data 2 was lost. Nobody noticed." : "Data " + n + " was sent, and no answer will come.";
      if (n === 3) text = kind === "data" ? "Sending is over. The server got only 1 and 3, and nobody kept track of 2." : "Done with only three messages. TCP needed 9.";
      return { to: 1, note: "data " + n, text: text, lost: lost, got: got.slice() };
    });
  }
  function arrow(m, i, now) {
    var y = TOP + i * ROW, cls = now ? "now" : "";
    if (!m.to) return '<g class="' + cls + '"><path class="shot lost" d="M' + LEFT + " " + (y - 8) + "V" + (y + 20) + '"/><text class="note" x="' + (LEFT + 52) + '" y="' + (y + 4) + '">' + m.note + "</text></g>";
    var from = m.to > 0 ? LEFT : RIGHT, share = m.lost ? 0.62 : 1;
    var x = from + (RIGHT - LEFT) * m.to * share, end = y + SLOPE * share, b = x - 10 * m.to;
    var tip = m.lost ? "M" + (x - 7) + " " + (end - 7) + "l14 14m0 -14l-14 14" : "M" + b + " " + (end - 7) + "L" + x + " " + end + "L" + b + " " + (end + 6);
    return '<g class="' + cls + '"><path class="shot ' + (m.lost ? "lost" : "") + '" d="M' + from + " " + y + "L" + x + " " + end + '"/><path class="shot" d="' + tip + '"/><text class="note" x="' + (from + 100 * m.to) + '" y="' + (y - 3) + '">' + m.note + "</text></g>";
  }
  function draw(f) {
    var html = '<text class="who" x="' + LEFT + '" y="22">You</text><text class="who" x="' + RIGHT + '" y="22">Server</text>';
    [LEFT, RIGHT].forEach(function (x) { html += '<path class="pole" d="M' + x + " 34V" + 456 + '"/>'; });
    f.list.slice(0, f.count).forEach(function (m, i) { html += arrow(m, i, i === f.count - 1); });
    $("arr").innerHTML = html;
    var last = f.list[f.count - 1];
    $("status").textContent = last ? last.text : op === "tcp" ? "TCP makes a connection first, then sends data." : "UDP has no such thing as a connection, the data goes straight away.";
    $("opcost").textContent = last && last.got.length ? last.got.join(" ") : "–";
  }
  function start() {
    if (op === "udp" && kind === "ack") kind = "fine";
    var list = op === "tcp" ? tcp(kind) : udp(kind), frames = [];
    for (var k = 0; k <= list.length; k++) frames.push({ list: list, count: k });
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    document.querySelectorAll("#cases button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.v === kind);
      b.disabled = op === "udp" && b.dataset.v === "ack";
    });
    load(frames);
  }
  load = Lesson.stepper(1500, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; start(); }
  });
  $("cases").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { kind = b.dataset.v; start(); }
  });
  start();
})();

/* ---------- how fast TCP dares to send ---------- */
(function () {
  var FULL = 32, SHOWN = 14, windowSize, limit, past;
  function $(id) { return document.getElementById(id); }
  function draw(text) {
    var list = past.slice(-SHOWN);
    $("columns").innerHTML = list.map(function (p, i) {
      return '<span class="' + (i === list.length - 1 ? "now" : "") + (p.lost ? " cut" : "") + '">' + p.size + '<i style="height:' + p.size / FULL * 85 + '%"></i></span>';
    }).join("");
    $("verdict").textContent = text;
  }
  function start() {
    windowSize = 1; limit = 16; past = [{ size: 1 }];
    draw("Only 1 packet in the first round. The limit is 16 now.");
  }
  $("round").addEventListener("click", function () {
    var text;
    if (windowSize < limit) {
      windowSize = Math.min(windowSize * 2, limit);
      text = "Every ACK came, so the window doubled to " + windowSize + "." + (windowSize === limit ? " It has reached the limit, and will now grow one by one." : "");
    } else if (windowSize < FULL) {
      windowSize++;
      text = "All is well, so it grows a little more carefully, to " + windowSize + ".";
    } else text = "The other side has no room for more than " + FULL + " at once, so it does not grow any more.";
    past.push({ size: windowSize });
    draw(text);
  });
  $("lose").addEventListener("click", function () {
    past[past.length - 1].lost = true;
    limit = Math.max(2, Math.floor(windowSize / 2));
    var old = windowSize;
    windowSize = Math.min(windowSize, limit);
    past.push({ size: windowSize });
    draw(old + " were sent and one was lost. TCP takes it as a crowd on the road, and the window drops to " + windowSize + ".");
  });
  $("clear").addEventListener("click", start);
  start();
})();
