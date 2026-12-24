/* The three visuals of the SDLC lesson: the same twelve weeks in three orders, what a late change costs, and choosing a model. */

/* ---------- the plans: [part, kind of work] for each week ---------- */
var PLANS = (function () {
  var parts = [0, 1, 2], all = [], each = [], rest = [];
  "RDCT".split("").forEach(function (w) { parts.forEach(function (p) { all.push([p, w]); }); });
  parts.forEach(function (p) { "RDCT".split("").forEach(function (w) { each.push([p, w]); if (w !== "R") rest.push([p, w]); }); });
  function plan(name, weeks, together, start) {
    return { name: name, weeks: weeks, start: start,
      // The week after which the user has this part.
      seen: parts.map(function (p) { return together ? 12 : weeks.findIndex(function (k) { return k[0] === p && k[1] === "T"; }) + 1; }) };
  }
  return {
    parts: ["Search books", "Lend and return", "Fines"],
    models: [
      plan("Waterfall", all, true, "First the requirements of all parts, then all the design, then all the code, and all the tests last."),
      plan("Incremental", all.slice(0, 3).concat(rest), false, "All the requirements at the start, together. Then design, code and test one part at a time, and release it at once."),
      plan("Agile", each, false, "Take one part and finish all four kinds of work, then the next part. Here every four weeks are one sprint.")
    ]
  };
})();

/* ---------- the same twelve weeks in three orders ---------- */
(function () {
  var bn = Lesson.bn, WORK = { R: "requirement", D: "design", C: "code", T: "test" }, at = 0;
  function $(id) { return document.getElementById(id); }
  function tell(model, week) {
    if (!week) return model.start;
    var job = model.weeks[week - 1], out = model.seen.filter(function (s) { return s === week; }).length;
    return "Week " + bn(week) + ": “" + PLANS.parts[job[0]] + "”, " + WORK[job[1]] + ". " +
      (out === 3 ? "All three parts reach the users together, for the first time." : out ? "The part is now in the users’ hands." : job[1] === "T" ? "The part is ready, but everything will be released together." : "");
  }
  function draw(week) {
    var model = PLANS.models[at];
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("weeks").innerHTML = PLANS.parts.map(function (name, p) {
      var has = model.seen[p] <= week;
      return '<div><p class="' + (has ? "has" : "") + '"><b>' + name + "</b><span>" + (has ? "in hand" : "comes in week " + bn(model.seen[p]) + "") + '</span></p><div aria-hidden="true">' +
        model.weeks.map(function (k, i) { return k[0] !== p ? "<i></i>" : '<i class="' + (i + 1 === week ? "now" : i < week ? "done" : "plan") + '">' + k[1] + "</i>"; }).join("") + "</div></div>";
    }).join("") + '<div class="count" aria-hidden="true">' + model.weeks.map(function (k, i) { return "<small>" + bn(i + 1) + "</small>"; }).join("") + "</div>";
    $("status").textContent = tell(model, week);
    $("opcost").textContent = bn(model.seen.filter(function (s) { return s <= week; }).length) + " / " + bn(3) + " parts";
  }
  $("ops").innerHTML = PLANS.models.map(function (m) { return '<button type="button">' + m.name + "</button>"; }).join("");
  var load = Lesson.stepper(1100, draw), weeks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(weeks); }
  });
  load(weeks);
})();

/* ---------- what a late change costs ---------- */
(function () {
  var bn = Lesson.bn, part = 2;
  function $(id) { return document.getElementById(id); }
  $("parts").innerHTML = PLANS.parts.map(function (p) { return '<button type="button">' + p + "</button>"; }).join("");
  $("lost").innerHTML = PLANS.models.map(function (m) { return "<p><span>" + m.name + "</span><i></i><b></b></p>"; }).join("");
  function draw() {
    var week = Number($("when").value), agile = PLANS.models[2];
    var lost = PLANS.models.map(function (m) { return m.weeks.slice(0, week).filter(function (k) { return k[0] === part; }).length; });
    [].forEach.call($("parts").children, function (b, i) { b.setAttribute("aria-pressed", i === part); });
    $("whenout").textContent = "The end of week " + bn(week);
    [].forEach.call($("lost").children, function (row, i) {
      row.children[1].style.width = lost[i] * 25 + "%";
      row.children[2].textContent = lost[i] ? bn(lost[i]) + (lost[i] === 1 ? " week" : " weeks") : "none";
    });
    $("verdict").textContent = lost[0] + lost[1] + lost[2] === 0 ? "Nobody has touched this part yet. Changing it costs nothing."
      : lost[2] === 0 ? "In agile the turn of this part has not come, so nothing is wasted. The others had worked ahead, and that is what was lost."
      : lost[2] < 4 ? "In agile the sprint of this very part is going on, so only the half-done work is lost."
      : week === agile.seen[part] ? "In agile the users have just got this part and complained. Four weeks are lost, but the mistake was caught as soon as they had it in hand."
      : "In agile too the whole part must be done again. But the users had it in hand at the end of week " + bn(agile.seen[part]) + ", and the complaint should have come then. With waterfall they first see it at the end of week " + bn(12) + ".";
  }
  $("parts").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { part = [].indexOf.call($("parts").children, b); draw(); }
  });
  $("when").addEventListener("input", draw);
  draw();
})();

/* ---------- choosing a model ---------- */
(function () {
  // The job, the best model, why, and sometimes a second model that is also fair, with its reason.
  var CASES = [
    ["A university library system. What is needed is mostly known. The authorities want it part by part, and the users will give opinions after each release.", "incremental", "The most needed part starts first, and opinions on one part help the next.", "agile", "Taking opinions in every round is the heart of agile too. But the requirements are mostly known, so incremental is the simplest answer."],
    ["Accounts software for the government. The rules are written in law, everything is fixed in the contract, and nothing will change halfway.", "waterfall", "The requirements are fixed and written down. Going step by step makes it easy to keep account of time and cost."],
    ["An app of a new kind. Nobody knows what people will want. Every two weeks it will be shown to users to decide what comes next.", "agile", "The requirements are unknown, so building in small rounds, showing and learning is the best way."],
    ["Rebuilding the huge main system of a bank. It costs a lot, the technology is unfamiliar, and a mistake does great harm. The risk must be measured before each step.", "spiral", "Every round begins by measuring the risk, with a prototype if needed. If the danger is big, you can stop right there."],
    ["An online shop. All the requirements are known, but it must reach the market before a rival. With only the buying part, the business can start.", "incremental", "The buying part is released first, and reviews and coupons are added later. The business did not have to wait."],
    ["The controller of a factory machine. The machine is ready and the requirements fixed. The software goes in once, and changing it later is nearly impossible.", "waterfall", "There is no chance to release in parts, and the requirements will not change. It is best to finish each step perfectly. A V-model would be better still."]
  ];
  var HINTS = {
    waterfall: "Think again. Will the requirements change here? Is there any need to release in parts?",
    incremental: "Think again. The requirements are known. So what is needed soon, all of it or one part?",
    spiral: "Think again. What is the biggest fear here, and which model measures it right at the start?",
    agile: "Think again. Can anybody say right now what will be needed?"
  };
  var at = 0, picked = null;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CASES[at];
    $("case").textContent = c[0];
    document.querySelectorAll("#kinds button").forEach(function (k) { k.setAttribute("aria-pressed", k.dataset.v === picked); });
    $("answer").textContent = picked === null ? "How well are the requirements known, and how much harm does a mistake do?"
      : picked === c[1] ? "Right. " + c[2]
      : picked === c[3] ? "This works too. " + c[4]
      : HINTS[c[1]];
  }
  $("kinds").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { picked = b.dataset.v; draw(); }
  });
  $("more").addEventListener("click", function () { at = (at + 1) % CASES.length; picked = null; draw(); });
  draw();
})();
