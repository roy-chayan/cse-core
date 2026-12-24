/* The visual of the Man in the Middle lesson: a key exchange with and without someone in between. */

(function () {
  function $(id) { return document.getElementById(id); }
  // Each step: [what each of the three holds, the message between them, what Mallory knows, text]
  var SCENES = [
    ["Only listening", [
      [["secret 6", "", "secret 15"], ["", ""], "p = 23, g = 5", "Rahim and Karim each chose a secret number of their own. Mallory is only listening."],
      [["secret 6", "8", "secret 15"], ["8 →", "8 →"], "8", "Rahim sent 5⁶ mod 23 = 8."],
      [["secret 6", "8, 19", "secret 15"], ["← 19", "← 19"], "8, 19", "Karim sent 5¹⁵ mod 23 = 19."],
      [["key 2", "8, 19", "key 2"], ["", ""], "8, 19", "19⁶ mod 23 = 2, and 8¹⁵ mod 23 = 2. The same key! Getting 2 from only 8 and 19 is close to impossible when the numbers are big."]]],
    ["In between, changing things", [
      [["secret 6", "secret 13", "secret 15"], ["", ""], "own 13", "Now Mallory has a secret number too."],
      [["secret 6", "stopped 8", "secret 15"], ["8 →", "21 →"], "8", "Mallory stopped Rahim’s 8 and gave Karim 5¹³ mod 23 = 21 instead."],
      [["secret 6", "8, 19", "secret 15"], ["← 21", "← 19"], "8, 19", "Mallory stopped Karim’s 19 too, and gave Rahim 21 as well."],
      [["key 18", "18 and 7", "key 7"], ["", ""], "both keys", "Rahim’s key is 18, Karim’s is 7. Mallory has both."],
      [["“send 500”", "read, changed", "“send 5000”"], ["with 18 →", "with 7 →"], "everything", "Mallory opened it with 18, read it, changed it, locked it again with 7 and sent it. Neither of the two noticed."]]],
    ["With a signature", [
      [["8 + sign", "secret 13", "secret 15"], ["", ""], "own 13", "Now Rahim signed the number."],
      [["8 + sign", "stopped 8", "secret 15"], ["8 + sign →", "21 + ? →"], "8", "Mallory wants to give 21 in place of 8, but cannot forge Rahim’s signature."],
      [["", "caught", "talk stopped"], ["", ""], "nothing", "Karim checked the signature with the certificate. It did not match, so the connection was cut. In a browser this is that red warning."]]]
  ];
  var WHO = ["Rahim", "Mallory", "Karim"];
  var load = Lesson.stepper(2800, function (f) {
    $("middleman").innerHTML = WHO.map(function (w, i) {
      return '<div class="' + (i === 1 ? "mid" : "") + '"><h4>' + w + "</h4><p>" + (f[0][i] || "–") + "</p></div>" + (i < 2 ? '<b class="' + (f[1][i] ? "on" : "") + '">' + (f[1][i] || " ") + "</b>" : "");
    }).join("");
    $("status").textContent = f[3];
    $("opcost").textContent = f[2];
  });
  Lesson.tabs("scenes", SCENES.map(function (s) { return s[0]; }), function (i) { load(SCENES[i][1]); });
})();
