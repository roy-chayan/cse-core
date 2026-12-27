/* The visuals of the SQL Commands lesson: a shop's first day in ten commands, and choosing a data type. */

/* ---------- a shop's first day ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var GROUPS = ["DDL", "DML", "DQL", "TCL", "DCL"], A = ["name", "price"], B = ["name", "price", "stock"];
  // The command, its group, the columns (null: no table), the rows, the marked cells, how many rows are safe, and what happened.
  var FRAMES = [
    ["CREATE TABLE item (name VARCHAR(50), price INT);", 0, A, [], "", 0, "মিস্ত্রি তাক বানাল। Column আছে, মাল নেই।"],
    ["INSERT INTO item VALUES ('Rice', 60);", 1, A, [["Rice", 60]], "0", 0, "প্রথম মাল উঠল। তবে এখনও পাকা নয়।"],
    ["INSERT INTO item VALUES ('Dal', 110);", 1, A, [["Rice", 60], ["Dal", 110]], "1", 0, "দ্বিতীয়টিও। আপাতত শুধু আপনিই দেখছেন।"],
    ["COMMIT;", 3, A, [["Rice", 60], ["Dal", 110]], "", 2, "দুটি row পাকা হলো। এখন বিদ্যুৎ গেলেও থাকবে।"],
    ["UPDATE item SET price = 6;", 1, A, [["Rice", 6], ["Dal", 6]], "01", 2, "আহা! WHERE দিতে ভুলে গেছেন, সব দাম ৬ হয়ে গেল।"],
    ["ROLLBACK;", 3, A, [["Rice", 60], ["Dal", 110]], "", 2, "শেষ COMMIT-এর পরের সব বাতিল। আগের দাম ফিরল।"],
    ["SELECT name FROM item WHERE price > 100;", 2, A, [["Rice", 60], ["Dal", 110]], "1", 2, "শুধু পড়া হলো: Dal। Table যেমন ছিল তেমনই।"],
    ["ALTER TABLE item ADD stock INT;", 0, B, [["Rice", 60, null], ["Dal", 110, null]], "", 2, "গঠনে নতুন column। পুরোনো row-তে তার মান এখনও NULL।"],
    ["GRANT SELECT ON item TO salesman;", 4, B, [["Rice", 60, null], ["Dal", 110, null]], "", 2, "Salesman এখন দেখতে পারবে, বদলাতে পারবে না।"],
    ["DROP TABLE item;", 0, null, [], "", 0, "তাকটিই ভেঙে ফেলা হলো। গঠনও নেই, row-ও নেই।"]
  ];
  var load = Lesson.stepper(2600, function (f) {
    $("groups").innerHTML = Lesson.squares(GROUPS.map(function (g, i) { return [g, i === f[1] ? "now" : ""]; }));
    $("command").textContent = f[0];
    $("shop").innerHTML = f[2] ? Lesson.sheet("item", f[2], f[3], function (r) { return f[4].indexOf(r) >= 0 ? "now" : ""; }) : "<p>কোনো table নেই।</p>";
    $("status").textContent = f[6];
    $("opcost").textContent = Lesson.bn(f[5]) + "টি";
  });
  load(FRAMES);
})();

/* ---------- choosing a data type ---------- */
Lesson.quiz("যোগ-বিয়োগ হবে? দৈর্ঘ্য সমান? হুবহু লাগবে?", "ঠিক।", {
  INT: ["INT", "আবার ভাবুন। এটি গোনার জিনিস, আর ভগ্নাংশ নেই।"],
  DECIMAL: ["DECIMAL", "আবার ভাবুন। এক পয়সাও এদিক-ওদিক হলে চলবে না।"],
  CHAR: ["CHAR", "আবার ভাবুন। দৈর্ঘ্য কি কখনো বদলায়?"],
  VARCHAR: ["VARCHAR", "আবার ভাবুন। এটি দিয়ে কি যোগ-বিয়োগ হয়? দৈর্ঘ্য কি সমান?"],
  DATE: ["DATE", "আবার ভাবুন। আগে-পরে তুলনা করতে হবে, আর মাসের হিসাবও জানতে হবে।"]
}, [
  ["ব্যাংক হিসাবের জমা টাকা, যেমন 1520.75", "DECIMAL", "টাকার হিসাব হুবহু চাই। FLOAT-এ যোগফল একটু সরে যেতে পারে।"],
  ["Email address", "VARCHAR", "Text, আর একেকজনের দৈর্ঘ্য একেক রকম।"],
  ["দেশের দুই অক্ষরের code, যেমন BD", "CHAR", "সব সময় ঠিক দুই অক্ষর, তাই CHAR(2)।"],
  ["গুদামে কয়টি মাল আছে", "INT", "পূর্ণ সংখ্যা, আর যোগ-বিয়োগ হয়।"],
  ["মোবাইল নম্বর, যেমন 01711000000", "VARCHAR", "এর যোগ-বিয়োগ হয় না, আর INT রাখলে শুরুর 0 হারাত।"],
  ["ভর্তির দিন", "DATE", "DATE রাখলে “গত মাসে কারা ভর্তি হলো” সহজে বের হয়।"]
]);
