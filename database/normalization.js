/* The two visuals of the Normalization lesson: splitting a table step by step, and what goes wrong without it. */

/* ---------- from one messy table to three clean ones ---------- */
(function () {
  // roll, course, grade
  var TAKEN = [[1, "NET", "A"], [1, "DB", "B"], [2, "NET", "B"], [3, "OS", "A"], [3, "NET", "A"]];
  var TEACHER = { NET: "Karim", DB: "Karim", OS: "Mita" };
  var FORMS = ["এলোমেলো", "1NF", "2NF", "3NF"];
  var NOTES = [
    "এক ঘরে কয়েকটি course। একটি খুঁজতে বা বদলাতে লেখা কাটাকুটি করতে হয়।",
    "এক ঘরে এক মান। কিন্তু teacher আর phone বারবার লেখা, কারণ এগুলো roll-এর নয়, course-এর তথ্য।",
    "Course-এর তথ্য আলাদা table-এ। তবু Karim দুটি course পড়ান, তাই তাঁর ফোন দুবার।",
    "Teacher-এর তথ্যও আলাদা। প্রতিটি কথা এখন ঠিক এক জায়গায়।"
  ];
  var form = 0, changed = 0;
  function $(id) { return document.getElementById(id); }

  // The tables of one form. phone(teacher) is called once for every place a phone number is stored.
  function tables(phone) {
    function full(t) { return [t[0], t[1], TEACHER[t[1]], phone(TEACHER[t[1]]), t[2]]; }
    var courses = ["NET", "DB", "OS"];
    if (form === 0) return [["registrations", ["roll", "courses"], [1, 2, 3].map(function (roll) {
      return [roll, TAKEN.filter(function (t) { return t[0] === roll; }).map(function (t) { return full(t).slice(1).join(" "); }).join(", ")];
    }), 1]];
    if (form === 1) return [["registrations", ["roll", "course", "teacher", "phone", "grade"], TAKEN.map(full), 3]];
    if (form === 2) return [["registrations", ["roll", "course", "grade"], TAKEN], ["courses", ["course", "teacher", "phone"], courses.map(function (c) { return [c, TEACHER[c], phone(TEACHER[c])]; }), 2]];
    return [["registrations", ["roll", "course", "grade"], TAKEN], ["courses", ["course", "teacher"], courses.map(function (c) { return [c, TEACHER[c]]; })], ["teachers", ["teacher", "phone"], ["Karim", "Mita"].map(function (t) { return [t, phone(t)]; }), 1]];
  }
  function draw() {
    var places = 0;
    var list = tables(function (teacher) {
      if (teacher !== "Karim") return "018";
      places++;
      return places <= changed ? "019" : "017";
    });
    $("tables").innerHTML = list.map(function (t) {
      return Lesson.sheet(t[0], t[1], t[2], function (r, k) { return k === t[3] && /017|019/.test(t[2][r][k]) ? /017/.test(t[2][r][k]) ? "now" : "seen" : ""; });
    }).join("");
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === form); });
    $("status").textContent = !changed ? NOTES[form] :
      changed < places ? "Database-এ এখন Karim-এর দুটি নম্বর, 017 আর 019। কোনটি ঠিক, দেখে বোঝার উপায় নেই। বাকি " + (places - changed) + " জায়গা।" :
      places === 1 ? "এক জায়গায় বদলেই কাজ শেষ। ভুল হওয়ার সুযোগই নেই।" : "সব জায়গায় বদলেছে, " + places + " বারে। একটিও বাদ পড়লে ভুল থেকে যেত।";
    $("opcost").textContent = places;
    $("change").disabled = changed === places;
    $("undo").disabled = !changed;
  }
  $("ops").innerHTML = FORMS.map(function (f, i) { return '<button type="button" data-op="' + i + '">' + f + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { form = Number(b.dataset.op); changed = 0; draw(); }
  });
  $("change").addEventListener("click", function () { changed++; draw(); });
  $("undo").addEventListener("click", function () { changed = 0; draw(); });
  draw();
})();

/* ---------- the three kinds of trouble ---------- */
(function () {
  var HEAD = ["roll", "course", "teacher", "phone"];
  var ROWS = [[1, "NET", "Karim", "017"], [2, "NET", "Karim", "017"], [3, "OS", "Mita", "018"]];
  var TROUBLES = [
    ["বদলানো", [[1, "NET", "Karim", "019"], ROWS[1], ROWS[2]], function (r, k) { return r < 2 && k === 3 ? "now" : ""; }, "Update anomaly: একটি row বদলেছে, আরেকটি বাদ পড়েছে। একই মানুষের দুই নম্বর।"],
    ["যোগ করা", ROWS.concat([[null, "AI", "Rafi", "016"]]), function (r) { return r === 3 ? "now" : ""; }, "Insert anomaly: নতুন course AI খোলা হলো, কিন্তু কেউ এখনো নেয়নি। roll ছাড়া row রাখা যায় না, তাই course-টির কথা লেখার জায়গাই নেই।"],
    ["মোছা", ROWS, function (r) { return r === 2 ? "gone" : ""; }, "Delete anomaly: roll 3 course ছাড়ল, row মুছল। সঙ্গে মুছে গেল Mita যে OS পড়ান, সেই তথ্য আর তাঁর ফোনও।"]
  ];
  function $(id) { return document.getElementById(id); }
  $("troubles").innerHTML = TROUBLES.map(function (t, i) { return '<button type="button" data-v="' + i + '">' + t[0] + "</button>"; }).join("");
  function draw(i) {
    var t = TROUBLES[i];
    $("trouble").innerHTML = Lesson.sheet("registrations", HEAD, t[1], t[2]);
    $("verdict").textContent = t[3];
    document.querySelectorAll("#troubles button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === i); });
  }
  $("troubles").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(0);
})();
