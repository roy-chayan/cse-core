/* The two visuals of the Queue lesson: a circular queue in a six-slot array, and a CPU taking turns. */

/* ---------- enqueue, dequeue, peek ---------- */
(function () {
  var START = [42, 17, 68], IDEAS = [25, 33, 51, 8, 74, 19], ROOM = 6, ROW = 98;
  var bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), slots, front, size, left, idea;

  var html = "";
  for (var i = 0; i < ROOM; i++) {
    html += '<rect class="slot" x="' + (x(i) - 39) + '" y="' + (ROW - 30) + '" width="78" height="60"/><text x="' + x(i) + '" y="' + (ROW + 54) + '">' + i + "</text>";
  }
  function pointer(id, name, textY, from, to) {
    return '<g class="label" id="' + id + '"><text y="' + textY + '">' + name + '</text><path class="link" d="M0 ' + from + "V" + to + '" marker-end="url(#tip)"/></g>';
  }
  svg.innerHTML = '<defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8z"/></marker></defs>' +
    html + pointer("front", "front", 24, 33, 62) + pointer("rear", "rear", 206, 184, 162) +
    '<g id="items"></g><text class="say" x="268" y="242" id="left"></text>';

  function x(i) { return 48 + i * 88; }
  function move(el, i, py) { el.style.transform = "translate(" + x(i) + "px," + py + "px)"; }
  function put(value) {
    var at = (front + size) % ROOM;
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "item gone");
    g.innerHTML = '<rect x="-36" y="-27" width="72" height="54"/><text y="8">' + value + "</text>";
    g.value = value;
    move(g, at, ROW - 50);
    $("items").appendChild(g);
    g.getBoundingClientRect();               // lets the browser draw it above first, so it drops in
    g.classList.remove("gone");
    move(g, at, ROW);
    slots[at] = g;
    size++;
    return at;
  }
  function draw(text, price) {
    $("front").classList.toggle("off", !size);
    $("rear").classList.toggle("off", !size);
    if (size) {
      $("front").style.transform = "translate(" + x(front) + "px,0)";
      $("rear").style.transform = "translate(" + x((front + size - 1) % ROOM) + "px,0)";
    }
    $("left").textContent = left.length ? "বের হওয়ার ক্রম: " + left.slice(-8).join(", ") : "";
    $("status").textContent = text;
    $("opcost").textContent = price || "–";
  }
  function unmark() { slots.forEach(function (g) { if (g) g.classList.remove("found"); }); }

  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    unmark();
    var v = Lesson.number("value");
    if (v === null || v < 0) return draw("Value হিসেবে 0 থেকে 99-এর একটি সংখ্যা দিন।");
    if (size === ROOM) return draw("৬টি ঘরই ভরা। আগে একজনকে dequeue করুন।");
    var at = put(v);
    slots[at].classList.add("found");
    idea = (idea + 1) % IDEAS.length;
    $("value").value = IDEAS[idea];          // a fresh number, so Enqueue can be pressed again and again
    draw(at === 0 && size > 1 ? v + " ঘুরে বসল index 0-তে, কারণ (5 + 1) % 6 = 0। ফাঁকা ঘর আবার কাজে লাগল।"
      : v + " বসল rear-এ, index " + at + "।", "O(1)");
  });
  $("dequeue").addEventListener("click", function () {
    unmark();
    if (!size) return draw("Queue ফাঁকা, বের করার কেউ নেই।");
    var out = slots[front], from = front;
    slots[front] = null;
    out.classList.add("found", "gone");
    move(out, from, ROW - 50);
    setTimeout(function () { out.remove(); }, 450);
    front = (front + 1) % ROOM;
    size--;
    left.push(out.value);
    draw(out.value + " বের হলো। " + (size ? "কেউ জায়গা বদলায়নি, শুধু front এগিয়ে গেল index " + front + "-এ।" : "Queue এখন ফাঁকা।"), "O(1)");
  });
  $("peek").addEventListener("click", function () {
    unmark();
    if (!size) return draw("Queue ফাঁকা, দেখার কিছু নেই।");
    slots[front].classList.add("found");
    draw("Front-এ আছে " + slots[front].value + "। শুধু দেখা হলো, queue-তে আগের মতোই " + bn(size) + "টি item।", "O(1)");
  });
  function reset() {
    $("items").innerHTML = "";
    slots = []; front = 0; size = 0; left = []; idea = 0;
    $("value").value = IDEAS[0];
    START.forEach(put);
    draw("Enqueue, Dequeue বা Peek চাপুন।");
  }
  $("reset").addEventListener("click", reset);
  reset();
})();

/* ---------- round robin: a CPU taking turns ---------- */
(function () {
  var JOBS = [["A", 3], ["B", 1], ["C", 2]];
  var bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  var line, order;

  function chip(job, now) {
    return '<span class="' + (now ? "now" : "") + '">' + job[0] + "<small>" + (job[1] ? bn(job[1]) + " বাকি" : "শেষ") + "</small></span>";
  }
  function draw(running, message) {
    $("cpu").innerHTML = running ? chip(running, true) : "অপেক্ষায়";
    $("line").innerHTML = line.length ? line.map(function (j) { return chip(j); }).join("") : "ফাঁকা";
    $("log").textContent = order.join(" ") || "–";
    $("verdict").textContent = message;
    $("next").textContent = !line.length ? "আবার দেখুন" : order.length ? "পরের পালা" : "শুরু করুন";
  }
  function start() {
    line = JOBS.map(function (j) { return j.slice(); });
    order = [];
    draw(null, "বাঁ দিকেরটি front। প্রতি পালায় একটি process ১ একক কাজ করে।");
  }
  $("next").addEventListener("click", function () {
    if (!line.length) return start();
    var job = line.shift();
    job[1]--;
    order.push(job[0]);
    if (job[1]) line.push(job);
    draw(job, job[1] ? job[0] + " ১ একক চলল, আরও " + bn(job[1]) + " একক বাকি। তাই আবার rear-এ গিয়ে দাঁড়াল।"
      : job[0] + "-এর কাজ শেষ, আর queue-তে ফিরল না।" + (line.length ? "" : " সব process শেষ।"));
  });
  start();
})();
