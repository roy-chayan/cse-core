/* The visuals of the Email, Files and Remote Login lesson: the road of a letter, and which port to open. */

/* ---------- the road of a letter ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Which protocol, what is written, the explanation below.
  var ROAD = [
    ["Rina’s app", "To: karim@b.example", "Rina presses Send. Her app does not look for Karim at all. It goes only to its own server."],
    ["SMTP, 587", "app → mail.a.example", "The app logs in and hands over the letter. From here on Rina’s phone may be switched off."],
    ["DNS", "b.example MX → mail.b.example", "Her server asks DNS: who takes the letters of b.example? The answer is an MX record."],
    ["SMTP, 25", "mail.a.example → mail.b.example", "One post office to another. If it does not answer, the letter waits in a queue and is tried again."],
    ["Mailbox", "mail.b.example: karim", "The letter is in Karim’s box. Karim’s phone still knows nothing. SMTP’s work ends here."],
    ["IMAP, 993", "app ← mail.b.example", "Karim opens the app, and it brings the new letters. Bringing is another protocol: IMAP or POP3."]
  ];
  var load = Lesson.stepper(2800, function (n) {
    $("diary").innerHTML = ROAD.slice(0, n + 1).map(function (l, i) { return '<p class="' + (i === n ? "now" : "") + '"><b>' + l[0] + "</b><span>" + l[1] + "</span></p>"; }).join("");
    $("status").textContent = ROAD[n][2];
  });
  load(ROAD.map(function (l, i) { return i; }));
})();

/* ---------- which port ---------- */
Lesson.quiz("What is the work, and which protocol does it?", "Right.", {
  ftp: ["21", "Think again. It is about plain files, and an old machine."],
  ssh: ["22", "Think again. Everything must go through one locked pipe."],
  web: ["443", "Think again. It is about the web."],
  smtp: ["587", "Think again. The letter is being sent, not collected."],
  imap: ["993", "Think again. The letters are being read, not sent."]
}, [
  ["An app hands a letter to its own mail server", "smtp", "587 is for apps that log in. 25 is for one server to another."],
  ["A phone and a laptop must show the same mailbox", "imap", "993 is IMAP with TLS. The letters stay on the server."],
  ["You must give orders to a Linux server far away", "ssh", "22 is SSH. Telnet would be 23, but it hides nothing."],
  ["Files must be sent safely, over one connection", "ssh", "SFTP runs inside SSH, so it is 22 again."],
  ["An old machine knows only plain FTP", "ftp", "21 is for the orders. The files need another connection as well."],
  ["People must open the website, with the lock", "web", "443 is HTTPS."]
]);
