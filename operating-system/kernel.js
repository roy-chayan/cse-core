/* The two visuals of the Kernel lesson: reading a file in three kinds of kernel, and what one crash takes down. */

/* ---------- reading a file ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var INSIDE = [
    ["core", "এখানে system call এল। Kernel দেখল file পড়ার কাজ, আর নিজেরই ভেতরের file system-কে ডাকল।"],
    ["files", "সাধারণ একটি function call, দেয়াল পার হতে হয়নি। File system বের করল data কোন block-এ।"],
    ["driver", "আবারও function call। Disk driver block-টি চাইল।"],
    ["disk", "Disk পড়ে memory-তে রেখে দিল, তারপর interrupt দিয়ে জানাল।"],
    ["app", "Data নিয়ে user mode-এ ফেরা। ঢোকা একবার, বেরোনো একবার।"]
  ];
  // where: the side each part lives on. walk: the parts visited in order, with what happens there.
  var KINDS = [
    { name: "Monolithic", where: { files: "kernel", driver: "kernel" }, walk: INSIDE },
    { name: "Microkernel", where: { files: "user", driver: "user" }, walk: [
      ["core", "App বার্তা দিল। Kernel নিজে file চেনে না, শুধু বার্তাটি file server-কে পৌঁছে দেবে।"],
      ["files", "File server একটি সাধারণ process, থাকে user mode-এ। সে বের করল data কোন block-এ।"],
      ["core", "File server-এর নতুন বার্তা, disk driver-এর জন্য। আবার kernel হয়ে।"],
      ["driver", "Driver-ও আলাদা process। শুধু disk-টুকু ছোঁয়ার অনুমতি তার আছে।"],
      ["disk", "Disk পড়ে memory-তে রেখে দিল।"],
      ["core", "Driver-এর উত্তর, kernel হয়ে ফেরত।"],
      ["files", "File server উত্তর পেল, এবার app-কে জানাবে।"],
      ["core", "শেষ বার্তাটিও kernel-এর হাত ঘুরে।"],
      ["app", "Data এল। কাজ একই, কিন্তু দেয়াল পার হতে হলো অনেক বেশি।"]] },
    { name: "Hybrid", where: { files: "kernel", driver: "kernel" }, extra: "USB driver", walk: INSIDE.slice(0, 4).concat([["app", "File পড়ার পথটি monolithic-এর মতোই ছোট। তবে কিছু driver আর service বাইরে, user mode-এ।"]]) }
  ];
  var NAMES = { app: "App", files: "File system", driver: "Disk driver", core: "মূল অংশ", disk: "Disk" }, at = 0;

  function side(kind, part) { return part === "app" ? "user" : part === "core" ? "kernel" : kind.where[part]; }
  function frames(kind) {
    var list = [{ part: "app", text: "App একটি file পড়তে চায়। নিজে disk ছুঁতে পারে না, তাই kernel-কে বলতে হবে।", crossed: 0 }], here = "user", crossed = 0;
    kind.walk.forEach(function (step) {
      var next = side(kind, step[0]);
      if (next && next !== here) { crossed++; here = next; }
      list.push({ part: step[0], text: step[1], crossed: crossed });
    });
    return list;
  }
  function draw(f) {
    var kind = KINDS[at];
    function box(part) { return '<span class="' + (f.part === part ? "now" : "") + '">' + NAMES[part] + "</span>"; }
    function row(name, mode) {
      return '<div class="' + mode + '"><b>' + name + "</b>" + (mode === "user" ? box("app") : box("core")) + ["files", "driver"].map(function (p) {
        if (side(kind, p) === mode) return box(p);
        return mode === "user" && p === "driver" && kind.extra ? '<span class="idle">' + kind.extra + "</span>" : '<i aria-hidden="true"></i>';
      }).join("") + "</div>";
    }
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("zones").innerHTML = row("User mode", "user") + row("Kernel mode", "kernel") + '<div class="metal"><b>Hardware</b><i></i><i></i>' + box("disk") + "</div>";
    $("status").textContent = f.text;
    $("opcost").textContent = Lesson.bn(f.crossed) + " বার";
  }
  $("ops").innerHTML = KINDS.map(function (k) { return '<button type="button">' + k.name + "</button>"; }).join("");
  var load = Lesson.stepper(1500, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(frames(KINDS[at])); }
  });
  load(frames(KINDS[at]));
})();

/* ---------- one crash ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // outside: the numbers of the parts that run in user mode, besides the two apps.
  var TYPES = [{ name: "Monolithic", outside: [] }, { name: "Microkernel", outside: [2, 3, 4] }, { name: "Hybrid", outside: [2] }];
  var PARTS = ["Browser", "গানের app", "USB driver", "Disk driver", "File system", "মূল অংশ"], type = 0, fault = 3;

  function draw() {
    function outside(i) { return i < 2 || TYPES[type].outside.indexOf(i) >= 0; }
    var all = !outside(fault);
    [].forEach.call($("types").children, function (b, i) { b.setAttribute("aria-pressed", i === type); });
    [].forEach.call($("faults").children, function (b, i) { b.setAttribute("aria-pressed", i === fault); });
    $("fates").innerHTML = PARTS.map(function (p, i) {
      var fate = all ? "থেমে গেছে" : i !== fault ? "চলছে" : i < 2 ? "বন্ধ" : "আবার চালু";
      return '<li class="' + (i === fault ? "now" : all ? "dead" : "") + '"><b>' + p + "</b><small>" + (outside(i) ? "user mode" : "kernel mode") + "</small><span>" + fate + "</span></li>";
    }).join("");
    $("verdict").textContent = all
      ? PARTS[fault] + " চলছিল kernel mode-এ, " + (fault === 5 ? "আর এটি ছাড়া কারও চলার উপায় নেই। সব ধরনের kernel-এই তা-ই।" : "বাকি সবার সঙ্গে একই memory-তে। তাই তার ভুলে পুরো computer থেমে যেতে পারে।")
      : fault < 2 ? "App চলে user mode-এ, নিজের আলাদা memory-তে। তাই যে kernel-ই হোক, শুধু সে-ই বন্ধ হলো।"
      : PARTS[fault] + " এখানে আলাদা একটি process। " + (fault === 2 ? "USB যন্ত্রটি একটু থামল, বাকিরা টেরই পেল না।" : "যারা file চাইছিল তারা একটু অপেক্ষা করবে, তারপর আবার চলবে।");
  }
  function buttons(id, names, change) {
    $(id).innerHTML = names.map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
    $(id).addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { change([].indexOf.call($(id).children, b)); draw(); } });
  }
  buttons("types", TYPES.map(function (t) { return t.name; }), function (i) { type = i; });
  buttons("faults", PARTS, function (i) { fault = i; });
  draw();
})();
