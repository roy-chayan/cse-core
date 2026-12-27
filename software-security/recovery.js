/* The visuals of the Backup and Disaster Recovery lesson: one week of tapes, and choosing a second site. */

/* ---------- one week of tapes ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var DAYS = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি"], NEW = [100, 5, 8, 4, 6, 7], bn = Lesson.bn, METHODS = ["Full", "Differential", "Incremental"], at = 0;
  function size(m, d) { return m === 0 || d === 0 ? 100 : m === 2 ? NEW[d] : NEW.slice(1, d + 1).reduce(function (a, b) { return a + b; }, 0); }
  function needed(m, d) { return m === 0 ? d === 5 : m === 1 ? d === 0 || d === 5 : true; }
  var load = Lesson.stepper(1800, function (n) {
    var total = 0, crash = n === 6;
    $("tapes").innerHTML = DAYS.map(function (day, d) {
      var gb = size(at, d), done = d <= n;
      if (done) total += gb;
      return '<p class="' + (crash ? needed(at, d) ? "now" : "spare" : d === n ? "now" : done ? "past" : "") + '"><strong>' + day + '</strong><span><i style="width:' + (done ? Math.max(gb, 2) : 0) + '%"></i></span><b>' + (done ? gb + " GB" : "") + "</b></p>";
    }).join("");
    $("status").textContent = n < 0 ? "শনিবার থেকে শুরু। মোট data ১০০ GB, রোজ সামান্য বদলায়।" : crash ? "শুক্রবার সকালে disk গেল! ফেরাতে লাগবে " + ["শুধু বৃহস্পতিবারেরটি।", "শনিবারের full, আর বৃহস্পতিবারেরটি।", "শনিবারের full, তারপর রবি থেকে বৃহস্পতি, একটির পর একটি।"][at]
      : n === 0 ? "প্রথম রাতে সব পদ্ধতিতেই পুরোটা।" : ["আবার পুরো ১০০ GB, যদিও বদলেছে মোটে " + bn(NEW[n]) + "।", "শনিবারের পর থেকে যা যা বদলেছে, সব আবার: " + bn(size(1, n)) + " GB।", "শুধু আজকের বদলটুকু: " + bn(NEW[n]) + " GB।"][at];
    $("opcost").textContent = bn(total) + " GB";
  });
  Lesson.tabs("methods", METHODS, function (i) { at = i; load([-1, 0, 1, 2, 3, 4, 5, 6]); });
})();

/* ---------- choosing a second site ---------- */
Lesson.quiz("কতক্ষণ বন্ধ থাকা যাবে? কতটুকু হারানো যাবে?", "ঠিক।", {
  hot: ["Hot site", "আবার ভাবুন। কয়েক মিনিট বন্ধ থাকলেই বড় ক্ষতি।"],
  warm: ["Warm site", "আবার ভাবুন। কয়েক ঘণ্টা চলবে, তবে কয়েক দিন নয়।"],
  cold: ["Cold site", "আবার ভাবুন। কয়েক দিন দেরি হলেও কি কারও ক্ষতি?"]
}, [
  ["ATM আর card-এর লেনদেন। RPO প্রায় শূন্য, RTO ৫ মিনিট।", "hot", "প্রতিটি লেনদেন একই সঙ্গে দ্বিতীয় জায়গায়ও লেখা হয়।"],
  ["অফিসের email। RPO এক দিন, RTO ৮ ঘণ্টা।", "warm", "যন্ত্র তৈরি থাকে, গত রাতের backup তুলে চালু করা যায়।"],
  ["২০১০ সালের পুরোনো কাগজের scan। RTO দুই সপ্তাহ।", "cold", "এর জন্য সব সময় চালু যন্ত্র রাখা অকারণ খরচ।"],
  ["Mobile app-এ টাকা পাঠানো। RTO ১০ মিনিট।", "hot", "দশ মিনিটে যন্ত্র আনা বা data তোলার সময় নেই, আগে থেকেই চালু থাকতে হবে।"]
]);
