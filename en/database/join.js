/* The two visuals of the JOIN lesson: joining two tables row by row, and how much work a join takes. */

/* ---------- joining, row by row ---------- */
(function () {
  var CUSTOMERS = [[1, "Rina"], [2, "Karim"], [3, "Mita"]], ENDING = [" has", " has", " has"];
  var ORDERS = [[101, 1, "pen"], [102, 1, "book"], [103, 2, "bag"], [104, null, "cap"]];
  var KINDS = ["INNER", "LEFT", "RIGHT", "FULL"];
  var kind = "INNER", load;
  function $(id) { return document.getElementById(id); }

  function build() {
    var frames = [], out = [], used = [];
    var keepLeft = kind === "LEFT" || kind === "FULL", keepRight = kind === "RIGHT" || kind === "FULL";
    // left and right: the rows being looked at now; fresh: how many result rows this step added
    function add(left, right, fresh, text) { frames.push({ left: left, right: right, used: used.slice(), out: out.slice(), fresh: fresh, text: text }); }
    add(-1, [], 0, "The condition for matching: the order’s customer_id equals the customer’s id.");
    CUSTOMERS.forEach(function (c, i) {
      var found = [];
      ORDERS.forEach(function (o, k) { if (o[1] === c[0]) { found.push(k); used.push(k); out.push([c[1], o[2]]); } });
      if (found.length) return add(i, found, found.length, c[1] + ENDING[i] + (found.length === 1 ? " 1 order, so the answer gets 1 row." : " " + found.length + " orders, so the answer gets " + found.length + " rows."));
      if (keepLeft) out.push([c[1], null]);
      add(i, [], keepLeft ? 1 : 0, c[1] + ENDING[i] + " no order. " + (keepLeft ? kind + " JOIN still keeps the row, with NULL in the empty place." : kind + " JOIN leaves this row out."));
    });
    ORDERS.forEach(function (o, k) {
      if (used.indexOf(k) >= 0) return;
      if (keepRight) out.push([null, o[2]]);
      add(-1, [k], keepRight ? 1 : 0, "Order " + o[0] + " has no known customer. " + (keepRight ? kind + " JOIN still keeps it, with NULL for the name." : kind + " JOIN leaves this row out."));
    });
    add(-1, [], 0, "Done. " + kind + " JOIN gives " + out.length + " rows.");
    return frames;
  }
  function draw(f) {
    $("tables").innerHTML =
      Lesson.sheet("customers", ["id", "name"], CUSTOMERS, function (r) { return r === f.left ? "now" : ""; }) +
      Lesson.sheet("orders", ["id", "customer_id", "item"], ORDERS, function (r) { return f.right.indexOf(r) >= 0 ? "now" : f.used.indexOf(r) >= 0 ? "seen" : ""; }) +
      Lesson.sheet("Answer", ["name", "item"], f.out, function (r) { return r >= f.out.length - f.fresh ? "now" : ""; });
    $("status").textContent = f.text;
    $("opcost").textContent = f.out.length;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === kind); });
    $("query").innerHTML = ["SELECT c.name, o.item", "FROM customers AS c", kind + " JOIN orders AS o", "&nbsp; ON o.customer_id = c.id"].map(function (l) { return '<p class="past">' + l + "</p>"; }).join("");
    load(build());
  }
  load = Lesson.stepper(1900, draw);
  $("ops").innerHTML = KINDS.map(function (k) { return '<button type="button" data-op="' + k + '">' + k + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { kind = b.dataset.op; start(); }
  });
  start();
})();

/* ---------- how much work ---------- */
(function () {
  var SIZES = [10, 1000, 100000], PER_SECOND = 1e7;
  function $(id) { return document.getElementById(id); }
  function count(n) { return n.toLocaleString("en-US"); }
  function time(n) {
    var s = n / PER_SECOND;
    return s < 0.001 ? "less than a millisecond" : s < 1 ? "about " + Math.round(s * 1000) + " milliseconds" : s < 60 ? "about " + Math.round(s) + " seconds" : "about " + Math.round(s / 60) + " minutes";
  }
  $("sizes").innerHTML = SIZES.map(function (n) { return '<button type="button" data-n="' + n + '">' + count(n) + "</button>"; }).join("");
  function draw(n) {
    var orders = n * 5, ways = [["Everyone with everyone", n * orders], ["With a hash table", n + orders]];
    $("work").innerHTML = ways.map(function (w) {
      return "<p><span>" + w[0] + "</span><b>" + count(w[1]) + '</b><span class="track"><i style="width:max(3px,' + 100 * w[1] / ways[0][1] + '%)"></i></span></p>';
    }).join("");
    $("took").textContent = "Customers: " + count(n) + ", orders: " + count(orders) + ". The first way takes " + time(ways[0][1]) + ", the second way " + time(ways[1][1]) + ".";
    document.querySelectorAll("#sizes button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.n) === n); });
  }
  $("sizes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.n));
  });
  draw(1000);
})();
