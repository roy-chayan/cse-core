/* The two visuals of the Synchronization lesson: two threads on one balance, and a buffer with four places. */

/* ---------- two threads, one balance ---------- */
(function () {
  var START = 100, ADD = [50, 30], STEP_MS = 800;
  var PLAN = { bare: ["read", "add", "write"], lock: ["take", "read", "add", "write", "free"] };
  var op = "bare", busy = false, balance, at, x, seen, owner, held, now;
  function $(id) { return document.getElementById(id); }
  function line(kind, t) {
    return { take: "lock.acquire()", read: "x = balance", add: "x = x + " + ADD[t], write: "balance = x", free: "lock.release()" }[kind];
  }
  function name(t) { return "Thread " + (t + 1); }
  function over(t) { return at[t] === PLAN[op].length; }
  function can(t) { return !over(t) && !held[t]; }

  function draw(text) {
    $("balance").textContent = "balance = " + balance;
    $("vault").classList.toggle("now", !!now && now.kind === "write");
    [0, 1].forEach(function (t) {
      var box = $("duo").children[t];
      box.querySelector("span").textContent = "x = " + (x[t] === null ? "?" : x[t]);
      box.querySelectorAll("p").forEach(function (p, i) {
        p.className = now && now.t === t && now.i === i ? "now" : i < at[t] ? "past" : held[t] && i === at[t] ? "held" : "";
      });
      var b = $("turns").children[t];
      b.disabled = busy || !can(t);
      b.lastChild.textContent = over(t) ? "done" : held[t] ? "waiting for lock" : line(PLAN[op][at[t]], t);
    });
    document.querySelectorAll("#autos button").forEach(function (b) { b.disabled = busy; });
    $("status").textContent = text;
  }
  function act(t) {
    var i = at[t], kind = PLAN[op][i], other = 1 - t, text;
    if (kind === "take" && owner !== null) {
      held[t] = true; now = null;
      return draw("The lock is now held by " + name(owner) + ". " + name(t) + " has to stand and wait.");
    }
    now = { t: t, i: i, kind: kind };
    at[t]++;
    if (kind === "take") { owner = t; text = name(t) + " got the lock. Nobody else can enter now."; }
    if (kind === "read") { x[t] = seen[t] = balance; text = name(t) + " read the balance: " + balance + "."; }
    if (kind === "add") { x[t] += ADD[t]; text = name(t) + " added to its own copy, x is now " + x[t] + "."; }
    if (kind === "write") {
      var lost = seen[t] !== balance;
      balance = x[t];
      text = name(t) + " wrote " + balance + "." + (lost ? " " + name(other) + "’s " + ADD[other] + " was wiped out!" : "");
    }
    if (kind === "free") {
      owner = null; text = name(t) + " released the lock.";
      if (held[other]) { held[other] = false; owner = other; at[other]++; text += " At once " + name(other) + " got it."; }
    }
    if (over(0) && over(1)) {
      var want = START + ADD[0] + ADD[1];
      text += balance === want ? " Done, the balance is " + balance + ", exactly right." : " Done, the balance is " + balance + ", " + (want - balance) + " taka gone.";
    }
    draw(text);
  }
  function reset() {
    balance = START; at = [0, 0]; x = [null, null]; seen = [null, null]; held = [false, false]; owner = now = null;
    $("duo").innerHTML = [0, 1].map(function (t) {
      return "<div><h4>" + name(t) + "<span></span></h4>" + PLAN[op].map(function (k) { return "<p>" + line(k, t) + "</p>"; }).join("") + "</div>";
    }).join("");
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    draw("Who runs first? Choose a thread.");
  }
  // Runs on its own: the order says who should go, and the other one goes if that one cannot.
  function auto(order) {
    reset(); busy = true;
    (function tick() {
      if (over(0) && over(1)) { busy = false; return draw($("status").textContent); }
      var t = order.length ? order.shift() : 0;
      act(can(t) ? t : 1 - t);
      setTimeout(tick, Lesson.calm ? 0 : STEP_MS);
    })();
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && !busy) { op = b.dataset.op; reset(); }
  });
  $("turns").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && !b.disabled) act(Number(b.dataset.t));
  });
  $("autos").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || busy) return;
    if (b.dataset.v === "reset") reset();
    else auto(b.dataset.v === "serial" ? [] : [0, 1, 0, 0, 1, 1]);
  });
  $("opcost").textContent = START + ADD[0] + ADD[1];
  reset();
})();

/* ---------- four places ---------- */
(function () {
  var ROOM = 4, bn = Lesson.bn, items, next, asleep;
  function $(id) { return document.getElementById(id); }
  function draw(text, fresh) {
    $("boxes").innerHTML = new Array(ROOM + 1).join("|").split("|").slice(0, ROOM).map(function (_, i) {
      return i < items.length ? '<span class="' + (items[i] === fresh ? "now" : "") + '">' + items[i] + "</span>" : '<span class="empty"></span>';
    }).join("");
    $("free").textContent = ROOM - items.length;
    $("full").textContent = items.length;
    $("make").disabled = asleep === "producer";
    $("take").disabled = asleep === "consumer";
    $("verdict").textContent = text;
  }
  $("make").addEventListener("click", function () {
    if (items.length === ROOM) { asleep = "producer"; return draw("No empty box. The producer fell asleep, and will wake when the consumer takes one."); }
    var n = next++;
    if (asleep === "consumer") { asleep = null; return draw("The producer put in " + n + ". The consumer woke up and took it at once."); }
    items.push(n);
    draw("The producer put in " + n + ". One empty box fewer, one full box more.", n);
  });
  $("take").addEventListener("click", function () {
    if (!items.length) { asleep = "consumer"; return draw("Nothing to take. The consumer fell asleep, and will wake when the producer puts something in."); }
    var n = items.shift();
    if (asleep === "producer") {
      asleep = null; items.push(next++);
      return draw("The consumer took " + n + ". As soon as a box was free, the producer woke and put in " + items[ROOM - 1] + ".", items[ROOM - 1]);
    }
    draw("The consumer took " + n + ", the one put in earliest. Full boxes left: " + bn(items.length) + ".");
  });
  function start() { items = []; next = 1; asleep = null; draw("All four boxes are empty. Run one of them."); }
  $("clear").addEventListener("click", start);
  start();
})();
