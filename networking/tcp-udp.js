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
    add(1, "SYN", "আপনি: কথা বলা যাবে?");
    add(-1, "SYN, ACK", "Server: যাবে, আমিও তৈরি।");
    add(1, "ACK", "আপনি: ঠিক আছে। Connection তৈরি, এবার data।");
    [1, 2, 3].forEach(function (n) {
      if (n === 2 && kind === "data") {
        add(1, "data 2", "Data 2 পথে হারিয়ে গেল। আপনি এখনো জানেন না।", true);
        add(0, "timeout", "ACK 3 আসছে না। সময় পেরিয়ে গেল, তার মানে হারিয়েছে।");
        got.push(2);
        add(1, "data 2", "Data 2 আবার পাঠানো হলো, এবার পৌঁছাল।");
      } else {
        got.push(n);
        add(1, "data " + n, "Data " + n + " পৌঁছাল।");
      }
      if (n === 2 && kind === "ack") {
        add(-1, "ACK 3", "Data 2 পৌঁছেছে, কিন্তু ACK-ই হারিয়ে গেল।", true);
        add(0, "timeout", "আপনার কাছে দুটি একই রকম দেখায়: ACK আসেনি।");
        add(1, "data 2", "তাই আবার পাঠালেন। Server নম্বর দেখে বুঝল এটি আগেই আছে, ফেলে দিল।");
      }
      add(-1, "ACK " + (n + 1), n < 3 ? "Server: " + n + " পর্যন্ত পেয়েছি, এবার " + (n + 1) + " দাও।" : "সব পৌঁছেছে, ঠিক ক্রমে, একবার করে।");
    });
    return list;
  }
  function udp(kind) {
    var got = [];
    return [1, 2, 3].map(function (n) {
      var lost = n === 2 && kind === "data";
      if (!lost) got.push(n);
      var text = lost ? "Data 2 হারিয়ে গেল। কেউ টের পেল না।" : "Data " + n + " পাঠানো হলো, কোনো উত্তর আসবে না।";
      if (n === 3) text = kind === "data" ? "পাঠানো শেষ। Server পেল শুধু 1 আর 3, 2-এর খবর কেউ রাখেনি।" : "মাত্র তিনটি বার্তায় কাজ শেষ। TCP-তে লেগেছিল 9টি।";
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
    var html = '<text class="who" x="' + LEFT + '" y="22">আপনি</text><text class="who" x="' + RIGHT + '" y="22">Server</text>';
    [LEFT, RIGHT].forEach(function (x) { html += '<path class="pole" d="M' + x + " 34V" + 456 + '"/>'; });
    f.list.slice(0, f.count).forEach(function (m, i) { html += arrow(m, i, i === f.count - 1); });
    $("arr").innerHTML = html;
    var last = f.list[f.count - 1];
    $("status").textContent = last ? last.text : op === "tcp" ? "TCP আগে connection বানায়, তারপর data।" : "UDP-তে connection বলে কিছু নেই, সরাসরি data।";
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
    draw("প্রথম round-এ মাত্র 1টি packet। সীমা এখন 16।");
  }
  $("round").addEventListener("click", function () {
    var text;
    if (windowSize < limit) {
      windowSize = Math.min(windowSize * 2, limit);
      text = "সব ACK এসেছে, window দ্বিগুণ হয়ে " + windowSize + "।" + (windowSize === limit ? " সীমায় পৌঁছেছে, এবার বাড়বে এক এক করে।" : "");
    } else if (windowSize < FULL) {
      windowSize++;
      text = "সব ঠিক, একটু সাবধানে বাড়িয়ে " + windowSize + "।";
    } else text = "ওপাশে একসঙ্গে " + FULL + "টির বেশি রাখার জায়গা নেই, তাই আর বাড়ছে না।";
    past.push({ size: windowSize });
    draw(text);
  });
  $("lose").addEventListener("click", function () {
    past[past.length - 1].lost = true;
    limit = Math.max(2, Math.floor(windowSize / 2));
    var old = windowSize;
    windowSize = Math.min(windowSize, limit);
    past.push({ size: windowSize });
    draw(old + "টির মধ্যে একটি হারাল। TCP ধরে নিল পথে ভিড়, window নামল " + windowSize + "-এ।");
  });
  $("clear").addEventListener("click", start);
  start();
})();
