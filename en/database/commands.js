/* The visuals of the SQL Commands lesson: a shop's first day in ten commands, and choosing a data type. */

/* ---------- a shop's first day ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var GROUPS = ["DDL", "DML", "DQL", "TCL", "DCL"], A = ["name", "price"], B = ["name", "price", "stock"];
  // The command, its group, the columns (null: no table), the rows, the marked cells, how many rows are safe, and what happened.
  var FRAMES = [
    ["CREATE TABLE item (name VARCHAR(50), price INT);", 0, A, [], "", 0, "The carpenter built the shelf. There are columns, but no goods."],
    ["INSERT INTO item VALUES ('Rice', 60);", 1, A, [["Rice", 60]], "0", 0, "The first goods are on the shelf. But not final yet."],
    ["INSERT INTO item VALUES ('Dal', 110);", 1, A, [["Rice", 60], ["Dal", 110]], "1", 0, "The second too. For now only you can see them."],
    ["COMMIT;", 3, A, [["Rice", 60], ["Dal", 110]], "", 2, "Two rows are final. Now they stay even if the power goes."],
    ["UPDATE item SET price = 6;", 1, A, [["Rice", 6], ["Dal", 6]], "01", 2, "Oh no! You forgot the WHERE, and every price became 6."],
    ["ROLLBACK;", 3, A, [["Rice", 60], ["Dal", 110]], "", 2, "Everything after the last COMMIT is cancelled. The old prices are back."],
    ["SELECT name FROM item WHERE price > 100;", 2, A, [["Rice", 60], ["Dal", 110]], "1", 2, "It only read: Dal. The table is just as it was."],
    ["ALTER TABLE item ADD stock INT;", 0, B, [["Rice", 60, null], ["Dal", 110, null]], "", 2, "A new column in the structure. For the old rows its value is still NULL."],
    ["GRANT SELECT ON item TO salesman;", 4, B, [["Rice", 60, null], ["Dal", 110, null]], "", 2, "The salesman can look now, but not change anything."],
    ["DROP TABLE item;", 0, null, [], "", 0, "The shelf itself is broken. No structure, no rows."]
  ];
  var load = Lesson.stepper(2600, function (f) {
    $("groups").innerHTML = Lesson.squares(GROUPS.map(function (g, i) { return [g, i === f[1] ? "now" : ""]; }));
    $("command").textContent = f[0];
    $("shop").innerHTML = f[2] ? Lesson.sheet("item", f[2], f[3], function (r) { return f[4].indexOf(r) >= 0 ? "now" : ""; }) : "<p>There is no table.</p>";
    $("status").textContent = f[6];
    $("opcost").textContent = Lesson.bn(f[5]) + "";
  });
  load(FRAMES);
})();

/* ---------- choosing a data type ---------- */
Lesson.quiz("Will you add or subtract it? Same length? Must it be exact?", "Right.", {
  INT: ["INT", "Think again. That is for things you count, with no fractions."],
  DECIMAL: ["DECIMAL", "Think again. That is for when not even one coin may go wrong."],
  CHAR: ["CHAR", "Think again. Does the length ever change?"],
  VARCHAR: ["VARCHAR", "Think again. Do you add or subtract it? Is the length always the same?"],
  DATE: ["DATE", "Think again. That is for comparing earlier and later, and it knows about months."]
}, [
  ["Money in a bank account, for example 1520.75", "DECIMAL", "Money must be exact. With FLOAT a sum may drift a little."],
  ["Email address", "VARCHAR", "Text, and everyone’s has a different length."],
  ["The two-letter code of a country, for example BD", "CHAR", "Always exactly two letters, so CHAR(2)."],
  ["How many items are in the store room", "INT", "A whole number, and you do add and subtract it."],
  ["A mobile number, for example 01711000000", "VARCHAR", "You never add or subtract it, and INT would lose the 0 at the start."],
  ["The day of admission", "DATE", "With DATE it is easy to find “who joined last month”."]
]);
