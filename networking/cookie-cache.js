/* The visuals of the Cookie and Web Cache lesson: a forgetful server, the age of a copy, and choosing Cache-Control. */

/* ---------- a forgetful server ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Each step: [message, from the browser?, browser keeps, server keeps, does the server know you, text]
  var STORIES = [
    ["Cookie আছে", [
      ["", true, "–", "–", "না", "Browser আর server, দুজনের হাতই ফাঁকা।"],
      ["POST /login  name, password", true, "–", "–", "না", "প্রথমবার পুরো পরিচয় দিতে হলো।"],
      ["200  Set-Cookie: id=8f2c", false, "id=8f2c", "8f2c → Rima", "Rima", "মিলেছে। Server খাতায় লিখল, আর টোকেনটি দিয়ে দিল।"],
      ["GET /account  Cookie: id=8f2c", true, "id=8f2c", "8f2c → Rima", "Rima", "Browser নিজে থেকেই টোকেনটি জুড়ে দিল।"],
      ["200  Rima-র হিসাব", false, "id=8f2c", "8f2c → Rima", "Rima", "খাতা দেখে চিনল। Password আর লাগেনি।"],
      ["POST /logout  Cookie: id=8f2c", true, "–", "–", "না", "Server পাতাটি ছিঁড়ে ফেলল। এখন টোকেনটি কারও হাতে থাকলেও অকেজো।"]]],
    ["Cookie নেই", [
      ["", true, "–", "–", "না", "এবার browser cookie রাখতে দেয় না।"],
      ["POST /login  name, password", true, "–", "–", "না", "পরিচয় ঠিক আছে।"],
      ["200  Set-Cookie: id=8f2c", false, "–", "8f2c → Rima", "Rima", "টোকেন এল, কিন্তু browser ফেলে দিল।"],
      ["GET /account", true, "–", "8f2c → Rima", "না", "এক সেকেন্ড পরে এলেন, হাতে টোকেন নেই। Server-এর কাছে আপনি অচেনা।"],
      ["302  /login", false, "–", "8f2c → Rima", "না", "আবার login করতে বলা হলো। এভাবে চলতেই থাকবে।"]]]
  ];
  var load = Lesson.stepper(2600, function (f) {
    $("sides").innerHTML = "<div><h4>Browser</h4><p>" + f[2] + '</p></div><p class="msg ' + (f[0] ? f[1] ? "there" : "back" : "") + '">' + (f[0] || " ") + "</p><div><h4>Server</h4><p>" + f[3] + "</p></div>";
    $("status").textContent = f[5];
    $("opcost").textContent = f[4];
  });
  Lesson.tabs("stories", STORIES.map(function (s) { return s[0]; }), function (i) { load(STORIES[i][1]); });
})();

/* ---------- the age of a copy ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var changed = 0;
  function draw() {
    var age = +$("age").value, fresh = age < 60, bn = Lesson.bn;
    $("trip").innerHTML = Lesson.squares(fresh ? [["Browser cache", "now"], ["Server", "lost"]] : [["Browser cache", changed ? "lost" : "now"], [changed ? "200 + নতুন file" : "304", "seen"], ["Server", changed ? "now" : ""]]);
    $("verdict").textContent = bn(age) + " সেকেন্ড, আর max-age=60। " + (fresh ? "কপি এখনও তাজা। Server-কে জিজ্ঞেসই করা হলো না।" + (changed ? " তাই আপনি দেখছেন পুরোনোটি!" : "") : changed ? "সময় শেষ, তাই জিজ্ঞেস করল। ETag মেলেনি, নতুন file নামল।" : "সময় শেষ, তাই জিজ্ঞেস করল। ETag মিলেছে, file আর নামেনি, কপিটিই আরও ৬০ সেকেন্ড চলবে।");
  }
  Lesson.tabs("changed", ["File একই আছে", "Server-এ বদলে গেছে"], function (i) { changed = i; draw(); });
  $("age").addEventListener("input", draw);
})();

/* ---------- choosing Cache-Control ---------- */
Lesson.quiz("কতবার বদলায়? সবার জন্য একই?", "ঠিক।", {
  long: ["max-age=31536000", "আবার ভাবুন। এই নামের file কি কখনো বদলাবে?"],
  ask: ["no-cache", "আবার ভাবুন। যেকোনো সময় বদলাতে পারে, তবে কপি রাখতে দোষ নেই।"],
  mine: ["private, max-age=60", "আবার ভাবুন। নিজের browser-এ থাকলে ক্ষতি নেই, কিন্তু সবার cache-এ?"],
  never: ["no-store", "আবার ভাবুন। এটি disk-এ পড়ে থাকলে কি বিপদ?"]
}, [
  ["logo.v3.png, বদলালে নামও বদলে v4 হবে", "long", "এই নামের file চিরকাল একই। এক বছর রাখলেও ক্ষতি নেই।"],
  ["খবরের site-এর প্রথম পাতা", "ask", "কপি রাখুক, তবে প্রতিবার জিজ্ঞেস করুক। না বদলালে 304, তাতেই সময় বাঁচে।"],
  ["আপনার profile-এর ছবি আর নামসহ menu", "mine", "একেকজনের একেক রকম, তাই শুধু নিজের browser-এ।"],
  ["ব্যাংকের হিসাব বিবরণী", "never", "Cyber cafe-র computer-এ পড়ে থাকলে পরের জন দেখে ফেলবে। একদম রাখবে না।"]
]);
