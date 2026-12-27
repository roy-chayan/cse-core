/* The visual of the Blockchain lesson: changing one page of a chained ledger. */

(function () {
  function $(id) { return document.getElementById(id); }
  // A toy hash of four letters, only to show how the pages hang together.
  function hash(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    return ((h ^ h >>> 16) & 65535).toString(16).padStart(4, "0");
  }
  var DATA = ["Rima → Karim 500", "Karim → Tuli 200", "Tuli → Rima 50"], CHANGED = "Karim → Tuli 9000";
  function chain(data, fix) {
    var honest = "0000", prev = "0000";
    return data.map(function (d, i) {
      honest = i ? hash(DATA[i - 1] + honest) : "0000";
      var b = { data: d, prev: i <= fix ? prev : honest };
      b.own = hash(b.data + b.prev); prev = b.own;
      return b;
    });
  }
  var bad = [DATA[0], CHANGED, DATA[2]], good = chain(DATA, 9), one = chain(bad, 1), all = chain(bad, 9);
  // Each step: [blocks, marked block, broken links, everyone else's copy matches?, text]
  var PLANS = [
    ["শুধু block 2 বদলাল", [[good, -1, "", "আসল খাতা। প্রতিটি block-এর “আগের” ঘর আগের block-এর hash-এর সমান।"], [one, 1, "", "চোর ২০০-কে ৯০০০ করল। সঙ্গে সঙ্গে block 2-এর নিজের hash বদলে গেল।"], [one, 2, "2", "Block 3-এর “আগের” ঘরে এখনও পুরোনো hash। মিলছে না, ধরা পড়ল।"]]],
    ["পরেরগুলোও ঠিক করল", [[one, 2, "2", "চোর এবার block 3-ও বদলাবে।"], [all, 2, "", "Block 3-এর “আগের” আর নিজের hash আবার হিসাব। শিকল এখন মিলছে! তবে প্রতিটিতে নতুন করে mining লাগল।"], [all, 0, "copy", "কিন্তু বাকি হাজার জনের কপিতে শেষ hash অন্য। বেশির ভাগের কপিই সত্যি, চোরেরটি বাতিল।"]]]
  ];
  var load = Lesson.stepper(2900, function (f) {
    $("blocks").innerHTML = f[0].map(function (b, i) {
      return '<div class="' + (f[1] === i && f[2] !== "copy" ? "now" : "") + (f[2] === String(i) ? " snapped" : "") + '"><h4>Block ' + (i + 1) + "</h4><p>" + b.data + "</p><p><small>আগের</small> <b>" + b.prev + "</b></p><p><small>নিজের</small> <b>" + b.own + "</b></p></div>";
    }).join("") + (f[2] === "copy" ? '<p class="others">অন্যদের কপিতে শেষ hash: <b>' + good[2].own + "</b></p>" : "");
    $("status").textContent = f[3];
    $("opcost").textContent = f[2] === "copy" ? "সবার সঙ্গে" : f[2] ? "block 3" : "কিছু না";
  });
  Lesson.tabs("thief", PLANS.map(function (p) { return p[0]; }), function (i) { load(PLANS[i][1]); });
})();

/* ---------- which road the money takes ---------- */
Lesson.quiz("কত টাকা, কয়টি, কত তাড়া, আর কোন দেশে?", "ঠিক।", {
  npsb: ["NPSB", "আবার ভাবুন। অঙ্ক ছোট, আর চাই এই মুহূর্তে।"],
  beftn: ["BEFTN", "আবার ভাবুন। একসঙ্গে অনেক payment, আর কয়েক ঘণ্টায় কিছু যায় আসে না।"],
  rtgs: ["BD-RTGS", "আবার ভাবুন। অঙ্ক বড়, আর মেটাতে হবে সঙ্গে সঙ্গে।"],
  swift: ["SWIFT", "আবার ভাবুন। ওপাশের ব্যাংক অন্য দেশে।"]
}, [
  ["4,000 কর্মীর বেতন, কাল সকালে", "beftn", "সব একটি file-এ দল বেঁধে যায়, খরচও কম।"],
  ["জমির দাম 50 লাখ টাকা, এক ঘণ্টার মধ্যে", "rtgs", "অঙ্ক সীমার ওপরে, আর প্রতিটি একা একা সঙ্গে সঙ্গে মেটে।"],
  ["আরেক ব্যাংকে বন্ধুর হিসাবে 500 টাকা, এখনই", "npsb", "মুহূর্তে পৌঁছায়, যেকোনো সময়।"],
  ["অন্য ব্যাংকের ATM থেকে টাকা তোলা", "npsb", "Switch আপনার ব্যাংককে জিজ্ঞেস করে, যথেষ্ট টাকা আছে কি না।"],
  ["জার্মানির এক যন্ত্র নির্মাতাকে দাম দেওয়া", "swift", "SWIFT বার্তা ওখানকার ব্যাংককে জানায়। টাকা যায় ব্যাংকগুলোর একে অন্যের কাছে রাখা হিসাব দিয়ে।"]
]);
