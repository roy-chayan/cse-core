/* The visuals of the Software Quality lesson: matching complaints to qualities, and counting function points. */

/* ---------- complaints and qualities ---------- */
Lesson.quiz("অভিযোগটি আসলে কোন জিনিসের অভাব?", "ঠিক।", {
  function: ["Functional suitability", "আবার ভাবুন। যা দরকার, সেটাই তো নেই।"],
  speed: ["Performance", "আবার ভাবুন। কাজ হয়, কিন্তু কতক্ষণে?"],
  trust: ["Reliability", "আবার ভাবুন। আজ চলে, কাল চলে না।"],
  use: ["Usability", "আবার ভাবুন। যন্ত্রের নয়, মানুষের অসুবিধা।"],
  safe: ["Security", "আবার ভাবুন। যার দেখার কথা নয়, সে দেখছে।"],
  change: ["Maintainability", "আবার ভাবুন। কষ্টটি কার, ব্যবহারকারীর না developer-এর?"]
}, [
  ["মাসের প্রথম দিনে report আসতে দশ মিনিট লাগে।", "speed", "ফল ঠিক, কিন্তু চাপ বাড়লে ধীর। Load test-এ ধরা পড়ত।"],
  ["সপ্তাহে একবার নিজে থেকে বন্ধ হয়ে যায়।", "trust", "কতক্ষণ পরপর থামে (MTBF) আর কত দ্রুত ফেরে (MTTR), তা দিয়ে মাপে।"],
  ["নতুন কর্মচারী তিন দিনেও ঋণের form খুঁজে পায় না।", "use", "কাজটি আছে, কিন্তু খুঁজে পাওয়া কঠিন।"],
  ["URL-এ নম্বর বদলালে অন্যের হিসাব দেখা যায়।", "safe", "অনুমতি যাচাই হয়নি। কেনার আগেই এমন test করা চাই।"],
  ["সুদের হার বদলাতে ৪০টি file-এ হাত দিতে হয়।", "change", "একটি নিয়ম এক জায়গায় থাকা উচিত ছিল।"],
  ["কৃষিঋণের হিসাব করাই যায় না, অথচ সেটাই দরকার ছিল।", "function", "চাহিদার তালিকা ধরে মেলালে আগেই ধরা পড়ত।"]
]);

/* ---------- counting function points ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var bn = Lesson.bn, ROWS = [["Input", 6, 4, "বই যোগ, সদস্য যোগ, ধার, ফেরত, জরিমানা, বদল। ব্যবহারকারী যা ঢোকায়।"], ["Output", 4, 5, "মাসের report, রসিদ, বকেয়ার চিঠি, তালিকা। হিসাব করে যা বের হয়।"], ["Inquiry", 5, 4, "বই আছে কি না, কার কাছে? শুধু দেখা, হিসাব নেই।"], ["Internal file", 4, 10, "বই, সদস্য, ধার, জরিমানা। নিজের ভেতরে রাখা তথ্য।"], ["Interface", 1, 7, "বিশ্ববিদ্যালয়ের ছাত্র-তালিকা। অন্য system-এর তথ্য, শুধু পড়ে।"]];
  var load = Lesson.stepper(2200, function (n) {
    var sum = 0;
    $("points").innerHTML = ROWS.map(function (r, i) {
      if (i <= n) sum += r[1] * r[2];
      return '<p class="' + (i === n ? "now" : i < n ? "past" : "") + '"><strong>' + r[0] + "</strong><span>" + r[1] + " × " + r[2] + "</span><b>" + (i <= n ? r[1] * r[2] : "") + "</b></p>";
    }).join("");
    $("status").textContent = n < 0 ? "পাঁচ রকম জিনিস গোনা হয়। প্রতিটির একটি ওজন, গড় জটিলতা ধরে।" : ROWS[n][3];
    $("opcost").textContent = bn(sum) + " UFP";
  });
  load([-1, 0, 1, 2, 3, 4]);
})();
