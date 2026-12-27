/* The visuals of the Email, Files and Remote Login lesson: the road of a letter, and which port to open. */

/* ---------- the road of a letter ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Which protocol, what is written, the explanation below.
  var ROAD = [
    ["রিনার app", "To: karim@b.example", "রিনা Send চাপল। তার app করিমকে খোঁজেই না। যায় শুধু নিজের server-এর কাছে।"],
    ["SMTP, 587", "app → mail.a.example", "App login করে চিঠিটি দিয়ে দিল। এখন থেকে রিনার phone বন্ধ থাকলেও চলে।"],
    ["DNS", "b.example MX → mail.b.example", "তার server DNS-কে জিজ্ঞেস করে: b.example-এর চিঠি নেয় কে? উত্তর একটি MX record।"],
    ["SMTP, 25", "mail.a.example → mail.b.example", "এক ডাকঘর থেকে আরেক ডাকঘর। সাড়া না পেলে চিঠি লাইনে থাকে, পরে আবার চেষ্টা হয়।"],
    ["Mailbox", "mail.b.example: karim", "চিঠি করিমের বাক্সে। করিমের phone এখনো কিছু জানে না। SMTP-র কাজ এখানেই শেষ।"],
    ["IMAP, 993", "app ← mail.b.example", "করিম app খুলল, app নতুন চিঠি নিয়ে এল। আনা আরেকটি protocol-এর কাজ: IMAP বা POP3।"]
  ];
  var load = Lesson.stepper(2800, function (n) {
    $("diary").innerHTML = ROAD.slice(0, n + 1).map(function (l, i) { return '<p class="' + (i === n ? "now" : "") + '"><b>' + l[0] + "</b><span>" + l[1] + "</span></p>"; }).join("");
    $("status").textContent = ROAD[n][2];
  });
  load(ROAD.map(function (l, i) { return i; }));
})();

/* ---------- which port ---------- */
Lesson.quiz("কাজটি কী, আর কোন protocol তা করে?", "ঠিক।", {
  ftp: ["21", "আবার ভাবুন। কথা হচ্ছে সাধারণ file আর পুরোনো machine নিয়ে।"],
  ssh: ["22", "আবার ভাবুন। সব যেতে হবে তালা দেওয়া একটি pipe দিয়ে।"],
  web: ["443", "আবার ভাবুন। কথা হচ্ছে web নিয়ে।"],
  smtp: ["587", "আবার ভাবুন। চিঠি পাঠানো হচ্ছে, আনা নয়।"],
  imap: ["993", "আবার ভাবুন। চিঠি পড়া হচ্ছে, পাঠানো নয়।"]
}, [
  ["একটি app নিজের mail server-কে চিঠি দেবে", "smtp", "587 হলো login করা app-এর জন্য। 25 এক server থেকে আরেক server-এ।"],
  ["Phone আর laptop-এ একই mailbox দেখাতে হবে", "imap", "993 হলো TLS-সহ IMAP। চিঠি server-এই থাকে।"],
  ["দূরের একটি Linux server-কে হুকুম দিতে হবে", "ssh", "22 হলো SSH। Telnet হলে 23, কিন্তু সে কিছুই লুকায় না।"],
  ["File নিরাপদে পাঠাতে হবে, একটি connection-এ", "ssh", "SFTP চলে SSH-এর ভেতরে, তাই আবারও 22।"],
  ["পুরোনো একটি machine শুধু সাধারণ FTP চেনে", "ftp", "21 হুকুমের জন্য। File-এর জন্য আরেকটি connection-ও লাগবে।"],
  ["মানুষ website খুলবে, তালাসহ", "web", "443 হলো HTTPS।"]
]);
