/* The visuals of the Virtualization and Cloud lesson: filling a server with VMs, who falls when something breaks,
   who looks after what in the cloud, and one day's bill. */

/* ---------- filling a server ---------- */
(function () {
  var bn = Lesson.bn, at = 0;
  var HAS = [["CPU", 32, "core"], ["RAM", 96, "GB"], ["Disk", 4000, "GB"]];
  // The share of one VM, in the order of HAS.
  var SIZES = [["সাধারণ VM", [4, 16, 500]], ["হিসাবের কাজ", [8, 8, 200]], ["File জমা রাখা", [2, 8, 1000]]];
  function $(id) { return document.getElementById(id); }
  function frames() {
    var need = SIZES[at][1], room = HAS.map(function (h, i) { return Math.floor(h[1] / need[i]); });
    var most = Math.min.apply(null, room), list = [];
    for (var n = 0; n <= most + 1; n++) list.push({ n: Math.min(n, most), stuck: n > most, limit: room.indexOf(most) });
    return list;
  }
  function say(f) {
    var need = SIZES[at][1];
    if (f.stuck) {
      var spare = HAS.map(function (h, i) { return [h[0], h[1] - f.n * need[i], h[2]]; }).filter(function (s) { return s[1]; });
      return "আরেকটির জন্য " + HAS[f.limit][0] + " নেই। অথচ পড়ে আছে " + spare.map(function (s) { return s[0] + " " + bn(s[1]) + " " + s[2]; }).join(", ") + "।";
    }
    if (!f.n) return "Server খালি। প্রতিটি VM নেবে " + HAS.map(function (h, i) { return bn(need[i]) + (i ? " GB " + h[0].replace("Disk", "disk") : " core"); }).join(", ") + "।";
    return bn(f.n) + " নম্বর VM বসল। " + HAS[f.limit][0] + " বাকি " + bn(HAS[f.limit][1] - f.n * need[f.limit]) + " " + HAS[f.limit][2] + "।";
  }
  function draw(f) {
    var need = SIZES[at][1];
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("rack").innerHTML = HAS.map(function (h, i) {
      var html = "";
      for (var k = 1; k <= f.n; k++) html += '<i class="' + (k === f.n && !f.stuck ? "now" : "") + '" style="width:' + need[i] / h[1] * 100 + '%"></i>';
      return "<p><b>" + h[0] + "</b><span>" + bn(f.n * need[i]) + " / " + bn(h[1]) + " " + h[2] + (f.stuck && i === f.limit ? ", শেষ" : "") + "</span></p><div>" + html + "</div>";
    }).join("");
    $("status").textContent = say(f);
    $("opcost").textContent = bn(f.n) + "টি VM";
  }
  $("ops").innerHTML = SIZES.map(function (s) { return '<button type="button">' + s[0] + "</button>"; }).join("");
  var load = Lesson.stepper(900, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(frames()); }
  });
  load(frames());
})();

/* Buttons where exactly one is chosen. Calls draw with its number, now and after each press. */
function choices(id, names, start, draw) {
  var box = document.getElementById(id);
  function pick(n) {
    [].forEach.call(box.children, function (b, i) { b.setAttribute("aria-pressed", i === n); });
    draw(n);
  }
  box.innerHTML = names.map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) pick([].indexOf.call(box.children, b));
  });
  pick(start);
}

/* ---------- who falls ---------- */
(function () {
  // Layers from the top. An array is three separate boxes; text is one box shared by all.
  var APPS = ["App ১", "App ২", "App ৩"], GUESTS = ["Guest OS ১", "Guest OS ২", "Guest OS ৩"];
  var KINDS = [
    { name: "VM, type 1", layers: [APPS, GUESTS, "Hypervisor", "Hardware"], own: true },
    { name: "VM, type 2", layers: [APPS, GUESTS, "Hypervisor", "Host OS", "Hardware"], own: true },
    { name: "Container", layers: [APPS, "Host OS, সবার একটিই kernel", "Hardware"], own: false }
  ];
  var FAULTS = ["App ১", "App ১-এর নিচের kernel", "Hardware"], kind = 0, fault = 1;
  function draw() {
    var k = KINDS[kind], rows = k.layers, last = rows.length - 1;
    function dead(row, column) {
      if (fault === 2) return true;
      if (fault === 0) return row === 0 && column === 0;
      return k.own ? row < 2 && column === 0 : row < 2;
    }
    function box(text, row, column) {
      var off = dead(row, column), start = fault === 2 ? row === last : row === fault && !column;
      return '<span class="' + (start ? "now" : off ? "dead" : "") + '">' + text + (off ? "<small>" + (start ? "গোলমাল" : "থেমেছে") + "</small>" : "") + "</span>";
    }
    document.getElementById("floors").innerHTML = rows.map(function (r, i) {
      return "<div>" + (typeof r === "string" ? box(r, i, 0) : r.map(function (t, c) { return box(t, i, c); }).join("")) + "</div>";
    }).join("");
    document.getElementById("verdict").textContent =
      fault === 0 ? "শুধু সে নিজেই থামল। App-এর ভুল আটকাতে দুটি পদ্ধতিই যথেষ্ট।"
      : fault === 2 ? "আসল computer গেলে তার ওপরের সবাই যায়, যত সুন্দর করেই ভাগ করা হোক। তাই জরুরি জিনিস রাখতে হয় অন্তত দুটি আলাদা server-এ।"
      : !k.own ? "App ১-এর নিজের kernel নেই, আছে সবার একটি। সেটি থামতেই তিনটিই থামল। Container হালকা হওয়ার দাম এটিই।"
      : kind === 1 ? "থামল শুধু প্রথম VM। তবে এখানে নিচে আরেকটি পুরো OS আছে, host। সেটি থামলে সব VM-ই থামত।"
      : "থামল শুধু প্রথম VM। বাকিদের নিজের নিজের kernel, তারা টেরও পায়নি।";
  }
  choices("kinds", KINDS.map(function (k) { return k.name; }), kind, function (n) { kind = n; draw(); });
  choices("faults", FAULTS, fault, function (n) { fault = n; draw(); });
})();

/* ---------- who looks after what ---------- */
(function () {
  var LAYERS = ["Data, আর কে ঢুকবে", "App", "Runtime আর library", "Operating system", "Virtualization", "Server, disk, network", "ঘর, বিদ্যুৎ, পাহারা"];
  // How many layers, from the top, stay with you.
  var PLANS = [
    ["নিজের server", 7, "সব আপনার। পুরো নিয়ন্ত্রণ, আর রাত তিনটায় disk নষ্ট হলে ফোনটিও আপনার।"],
    ["IaaS", 4, "খালি ঘর ভাড়া। VM পাবেন, কিন্তু OS-এর update আর patch আপনাকেই দিতে হবে।"],
    ["PaaS", 2, "সাজানো ঘর। আপনি দেন code, বাকিটা provider চালায়। বিনিময়ে তাদের দেওয়া ভাষা আর নিয়মে চলতে হয়।"],
    ["SaaS", 1, "হোটেল। Browser খুলে ব্যবহার, update-এর চিন্তা নেই। তবু password আর কাকে কী দেখাবেন, সেটি আপনার হাতেই।"]
  ];
  choices("plans", PLANS.map(function (p) { return p[0]; }), 1, function (n) {
    document.getElementById("duty").innerHTML = LAYERS.map(function (l, i) {
      var you = i < PLANS[n][1];
      return '<li class="' + (you ? "yours" : "") + '"><b>' + l + "</b><span>" + (you ? "আপনি" : "Provider") + "</span></li>";
    }).join("");
    document.getElementById("answer").textContent = PLANS[n][2];
  });
})();

/* ---------- one day's bill: the same numbers as bill() in the Python part ---------- */
(function () {
  var bn = Lesson.bn, OWN = 1, CLOUD = 2;
  function times(n, value) { return Array.apply(null, Array(n)).map(function () { return value; }); }
  var DAYS = [
    ["সমান ভিড়", times(24, 4), "Server কখনো বসে নেই, তাই ভাড়ার বাড়তি দামটুকুই লোকসান। নিজেরটিই সস্তা।"],
    ["অফিসের দিন", times(8, 1).concat(3, times(8, 8), 4, times(6, 1)), "রাতে আট ভাগের সাত ভাগ বসে থাকে। Cloud একটু সস্তা, তবে তফাত কম। এখানে অন্য প্রশ্নগুলোই ঠিক করবে।"],
    ["ফল প্রকাশ", times(10, 1).concat(20, 16, 8, 4, times(10, 1)), "এক ঘণ্টার ভিড়ের জন্য ২০টি server কেনা, বাকি দিন ঘুমায়। Cloud অনেক সস্তা।"]
  ];
  choices("days", DAYS.map(function (d) { return d[0]; }), 2, function (n) {
    var need = DAYS[n][1], top = Math.max.apply(null, need), used = need.reduce(function (a, b) { return a + b; }, 0);
    var own = top * 24 * OWN, cloud = used * CLOUD, most = Math.max(own, cloud);
    document.getElementById("hours").innerHTML = "<p>কেনা ক্ষমতা: " + bn(top) + "টি server</p><div>" + need.map(function (v) { return '<i style="height:' + v / top * 100 + '%"></i>'; }).join("") +
      "</div><p><span>রাত ১২টা</span><span>দুপুর ১২টা</span><span>রাত ১২টা</span></p>";
    document.getElementById("bill").innerHTML = [["নিজের", own], ["Cloud", cloud]].map(function (b) {
      return "<p><span>" + b[0] + '</span><i style="width:' + b[1] / most * 100 + '%"></i><b>' + bn(b[1]) + " একক</b></p>";
    }).join("");
    document.getElementById("clue").textContent = DAYS[n][2];
  });
})();
