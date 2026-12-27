/* The visuals of the Cookie and Web Cache lesson: a forgetful server, the age of a copy, and choosing Cache-Control. */

/* ---------- a forgetful server ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Each step: [message, from the browser?, browser keeps, server keeps, does the server know you, text]
  var STORIES = [
    ["With a cookie", [
      ["", true, "–", "–", "No", "The hands of both browser and server are empty."],
      ["POST /login  name, password", true, "–", "–", "No", "The first time you had to say fully who you are."],
      ["200  Set-Cookie: id=8f2c", false, "id=8f2c", "8f2c → Rima", "Rima", "It matched. The server wrote it in the book and gave you the token."],
      ["GET /account  Cookie: id=8f2c", true, "id=8f2c", "8f2c → Rima", "Rima", "The browser added the token by itself."],
      ["200  Rima’s account", false, "id=8f2c", "8f2c → Rima", "Rima", "It looked in the book and knew you. No password was needed."],
      ["POST /logout  Cookie: id=8f2c", true, "–", "–", "No", "The server tore out the page. Now the token is useless even if someone has it."]]],
    ["No cookie", [
      ["", true, "–", "–", "No", "This time the browser does not let cookies be kept."],
      ["POST /login  name, password", true, "–", "–", "No", "The name and password are right."],
      ["200  Set-Cookie: id=8f2c", false, "–", "8f2c → Rima", "Rima", "The token arrived, but the browser threw it away."],
      ["GET /account", true, "–", "8f2c → Rima", "No", "You came one second later without a token. To the server you are a stranger."],
      ["302  /login", false, "–", "8f2c → Rima", "No", "You are told to log in again. It will go on like this forever."]]]
  ];
  var load = Lesson.stepper(2600, function (f) {
    $("sides").innerHTML = "<div><h4>Browser</h4><p>" + f[2] + '</p></div><p class="msg ' + (f[0] ? f[1] ? "there" : "back" : "") + '">' + (f[0] || " ") + "</p><div><h4>Server</h4><p>" + f[3] + "</p></div>";
    $("status").textContent = f[5];
    $("opcost").textContent = f[4] === "No" ? "nobody" : f[4];
  });
  Lesson.tabs("stories", STORIES.map(function (s) { return s[0]; }), function (i) { load(STORIES[i][1]); });
})();

/* ---------- the age of a copy ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var changed = 0;
  function draw() {
    var age = +$("age").value, fresh = age < 60, bn = Lesson.bn;
    $("trip").innerHTML = Lesson.squares(fresh ? [["Browser cache", "now"], ["Server", "lost"]] : [["Browser cache", changed ? "lost" : "now"], [changed ? "200 + new file" : "304", "seen"], ["Server", changed ? "now" : ""]]);
    $("verdict").textContent = bn(age) + " seconds, and max-age=60. " + (fresh ? "The copy is still fresh. The server was not even asked." + (changed ? " So you are looking at the old one!" : "") : changed ? "Time is up, so it asked. The ETag did not match, and the new file came down." : "Time is up, so it asked. The ETag matched, so the file did not come again. The same copy is good for 60 more seconds.");
  }
  Lesson.tabs("changed", ["The file is the same", "It changed on the server"], function (i) { changed = i; draw(); });
  $("age").addEventListener("input", draw);
})();

/* ---------- choosing Cache-Control ---------- */
Lesson.quiz("How often does it change? Is it the same for everyone?", "Right.", {
  long: ["max-age=31536000", "Think again. Will a file with this name ever change?"],
  ask: ["no-cache", "Think again. It can change at any time, but keeping a copy does no harm."],
  mine: ["private, max-age=60", "Think again. It does no harm in your own browser, but in a cache for everyone?"],
  never: ["no-store", "Think again. Is it dangerous if this is left on the disk?"]
}, [
  ["logo.v3.png, which becomes v4 when it changes", "long", "A file with this name is the same forever. Keeping it for a year does no harm."],
  ["The front page of a news site", "ask", "Let it keep a copy, but ask every time. If nothing changed it is a 304, and that alone saves time."],
  ["A menu with your profile picture and name", "mine", "It is different for each person, so only in your own browser."],
  ["A bank statement", "never", "If it is left on a computer in a cyber cafe, the next person will see it. Do not keep it at all."]
]);
