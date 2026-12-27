/* The two visuals of the SQL lesson: a query step by step, and comparing with NULL. */

/* ---------- a query, step by step ---------- */
(function () {
  var HEAD = ["id", "city", "item", "amount"];
  var SALES = [[1, "Dhaka", "pen", 120], [2, "Dhaka", "book", 450], [3, "Khulna", "pen", 80], [4, "Khulna", "bag", 900], [5, "Sylhet", "pen", 60], [6, "Dhaka", "bag", 700], [7, "Sylhet", "book", 300], [8, "Khulna", "book", 250]];
  var LINES = [
    ["SELECT city, SUM(amount) AS total", "FROM sales", "WHERE amount >= 100", "GROUP BY city", "HAVING SUM(amount) > 500", "ORDER BY total DESC", "LIMIT 1"],
    ["SELECT item, amount", "FROM sales", "WHERE city = 'Dhaka'", "ORDER BY amount DESC", "LIMIT 2"]
  ];
  var op = 0, load;
  function $(id) { return document.getElementById(id); }
  function column(k) { return function (r) { return r[k]; }; }

  function build() {
    var frames = [];
    // left: how many rows are still in hand after this step
    function add(line, name, head, rows, left, text, mark) { frames.push({ line: line, name: name, head: head, rows: rows, left: left, text: text, mark: mark }); }
    function crossed(rows, keep) { return function (r) { return keep(rows[r]) ? "" : "gone"; }; }
    add(1, "sales", HEAD, SALES, SALES.length, "FROM: first take the whole table in hand.");
    var keep = op ? function (r) { return r[1] === "Dhaka"; } : function (r) { return r[3] >= 100; };
    var rows = SALES.filter(keep);
    add(2, "sales", HEAD, SALES, rows.length, op ? "WHERE: only the rows from Dhaka are left." : "WHERE: look at each row and drop the small sales.", crossed(SALES, keep));
    if (op) {
      var two = rows.map(function (r) { return [r[2], r[3]]; });
      add(0, "Answer", ["item", "amount"], two, two.length, "SELECT: now it is decided which columns to show.");
      two = two.slice().sort(function (a, b) { return b[1] - a[1]; });
      add(3, "Answer", ["item", "amount"], two, two.length, "ORDER BY: from large to small.");
      add(4, "Answer", ["item", "amount"], two, 2, "LIMIT: the first two. This is the answer.", function (r) { return r < 2 ? "seen" : "gone"; });
      return frames;
    }
    rows = rows.slice().sort(function (a, b) { return a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : a[0] - b[0]; });
    var names = rows.map(column(1)).filter(function (c, i, all) { return all.indexOf(c) === i; });
    add(3, "Groups by city", HEAD, rows, names.length, "GROUP BY: rows of the same city go in one group. From here on each group becomes one row.", function (r) { return names.indexOf(rows[r][1]) % 2 ? "" : "seen"; });
    var sums = names.map(function (n) {
      return [n, rows.filter(function (r) { return r[1] === n; }).map(column(3)).reduce(function (a, b) { return a + b; }, 0)];
    });
    var big = sums.filter(function (s) { return s[1] > 500; });
    add(4, "The sum of each group", ["city", "SUM(amount)"], sums, big.length, "HAVING: look at the sum of each group and drop the small groups.", crossed(sums, function (s) { return s[1] > 500; }));
    add(0, "Answer", ["city", "total"], big, big.length, "SELECT: only now are the columns chosen, and the sum is given the name total.");
    big = big.slice().sort(function (a, b) { return b[1] - a[1]; });
    add(5, "Answer", ["city", "total"], big, big.length, "ORDER BY: the name total is known now, because SELECT is done.");
    add(6, "Answer", ["city", "total"], big, 1, "LIMIT: only the first one. The most sales are in " + big[0][0] + ".", function (r) { return r < 1 ? "seen" : "gone"; });
    return frames;
  }
  function draw(f) {
    $("query").innerHTML = LINES[op].map(function (l, i) { return '<p class="' + (i === f.line ? "now" : f.past.indexOf(i) >= 0 ? "past" : "") + '">' + l + "</p>"; }).join("");
    $("stage").innerHTML = Lesson.sheet(f.name, f.head, f.rows, f.mark);
    $("status").textContent = f.text;
    $("opcost").textContent = f.left;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === op); });
    var frames = build();
    frames.forEach(function (f, i) { f.past = frames.slice(0, i).map(function (g) { return g.line; }); });
    load(frames);
  }
  load = Lesson.stepper(2200, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- comparing with NULL ---------- */
(function () {
  var PEOPLE = [["Rina", "017"], ["Karim", null], ["Mita", "018"]];
  // true, false, or null when nobody knows
  function equal(a, b) { return a === null || b === null ? null : a === b; }
  function not(x) { return x === null ? null : !x; }
  function or(a, b) { return a || b ? true : a === null || b === null ? null : false; }
  var CONDITIONS = [
    ["phone = '017'", function (p) { return equal(p, "017"); }, "For Karim the answer is “I do not know”, so Karim is left out."],
    ["phone <> '017'", function (p) { return not(equal(p, "017")); }, "Karim did not come! That the phone is not 017 cannot be said for sure either."],
    ["phone = '017' OR phone <> '017'", function (p) { return or(equal(p, "017"), not(equal(p, "017"))); }, "It sounds as if everyone should come, yet Karim is left out."],
    ["phone = NULL", function (p) { return equal(p, null); }, "Nothing is “equal” to NULL, not even NULL itself. So nobody comes."],
    ["phone IS NULL", function (p) { return p === null; }, "This is the right way."]
  ];
  function $(id) { return document.getElementById(id); }
  $("conditions").innerHTML = CONDITIONS.map(function (c, i) { return '<button type="button" data-v="' + i + '">' + c[0].replace("<>", "&lt;&gt;") + "</button>"; }).join("");
  function draw(i) {
    var c = CONDITIONS[i], results = PEOPLE.map(function (p) { return c[1](p[1]); });
    $("nulls").innerHTML = Lesson.sheet("person", ["name", "phone", "result"], PEOPLE.map(function (p, r) {
      return [p[0], p[1], results[r] === null ? "not known" : results[r] ? "true" : "false"];
    }), function (r) { return results[r] ? "now" : ""; });
    document.querySelectorAll("#conditions button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === i); });
    var n = results.filter(Boolean).length;
    $("verdict").textContent = "Rows in the answer: " + n + ". " + c[2];
  }
  $("conditions").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(1);
})();

/* ---------- a question inside a question ---------- */
(function () {
  var ASKS = [
    ["The table", "SELECT * FROM staff;\n\nname   dept  pay\nRina   IT    60\nKarim  IT    45\nMita   Loan  50\nTareq  Loan  40\nSumi   HR    35", "Five people, three departments. The pay is in thousands of taka."],
    ["Above the average", "SELECT name, pay FROM staff\nWHERE pay > (SELECT AVG(pay)\n             FROM staff);\n\ninner: 46\n\nname  pay\nRina  60\nMita  50", "First the inner query: the average is 46. Then the outer one compares each row with 46."],
    ["Second highest", "SELECT MAX(pay) FROM staff\nWHERE pay < (SELECT MAX(pay)\n             FROM staff);\n\ninner: 60\n\nMAX(pay)\n50", "Of those below the highest, take the highest. That is the second."],
    ["From a list", "SELECT name, dept FROM staff\nWHERE dept IN (SELECT dept\n               FROM staff\n               GROUP BY dept\n               HAVING COUNT(*) > 1);\n\ninner: IT, Loan\n\nname   dept\nRina   IT\nKarim  IT\nMita   Loan\nTareq  Loan", "The inner query gives a list: departments with more than one person. HR has only Sumi, so it is left out."],
    ["Best paid in each department", "SELECT name, dept, pay FROM staff s\nWHERE pay = (SELECT MAX(pay)\n             FROM staff\n             WHERE dept = s.dept);\n\nname  dept  pay\nRina  IT    60\nMita  Loan  50\nSumi  HR    35", "For each row the inner query runs again, with that row’s department. Whoever has their department’s highest pay stays."]
  ];
  Lesson.tabs("subs", ASKS.map(function (a) { return a[0]; }), function (i) {
    document.getElementById("sub-out").textContent = ASKS[i][1];
    document.getElementById("sub-say").textContent = ASKS[i][2];
  });
})();
