/* The visuals of the NLP, RAG and AI Agents lesson: taking a sentence apart, search by meaning, the RAG pipeline, an agent at work, joints with and without MCP, and who should decide. */

/* ---------- a sentence taken apart ---------- */
(function () {
  var STEPS = [
    ["Tokenization", "She was running to the banks in Dhaka.\n\n[She] [was] [running] [to] [the]\n[banks] [in] [Dhaka] [.]", "The text is cut into tokens. A large model cuts even smaller, and a long word may become two or three pieces."],
    ["Stop words", "[running] [banks] [Dhaka]", "Words that are in every sentence are dropped. That is good for finding a subject, bad for meaning: “not good” would lose its “not”."],
    ["Lemmatization", "running -> run\nbanks   -> bank\nDhaka   -> Dhaka", "Each word goes back to its dictionary form. Stemming does the same more roughly, only by cutting the end."],
    ["POS tagging", "She     pronoun\nrunning verb\nbanks   noun\nDhaka   proper noun", "Which word does which job in the sentence. “Bank” may be a noun or a verb, and the neighbours tell which."],
    ["Named entity", "Dhaka   PLACE", "Names, places, dates and amounts are picked out. This is how a form is filled from a letter."],
    ["Embedding", "bank  -> [0.12, -0.80, 0.33, ...]\nmoney -> [0.15, -0.74, 0.29, ...]\nfish  -> [-0.61, 0.20, 0.05, ...]", "Each word becomes a list of numbers. Bank and money are near, fish is far. The numbers here are made up."]
  ];
  Lesson.tabs("steps", STEPS.map(function (s) { return s[0]; }), function (i) {
    document.getElementById("step-out").textContent = STEPS[i][1];
    document.getElementById("step-say").textContent = STEPS[i][2];
  });
})();

/* ---------- near in meaning ---------- */
(function () {
  // The numbers stand for: card, loan, danger.
  var PAGES = [["Blocking a debit card", [9, 0, 7]], ["Applying for a new card", [9, 1, 0]], ["Home loan interest", [0, 9, 1]], ["If a loan payment is late", [0, 8, 6]], ["Reporting fraud", [3, 1, 9]]],
    ASKS = [["My purse was stolen", [6, 0, 8], "Not one word is the same, and still the right page is first. An ordinary word search would have found nothing."], ["Can I pay my instalment next month?", [0, 8, 5], "“Instalment” and “loan payment” are different words, but their meanings stand side by side."], ["I want a second card", [9, 0, 1], "The word “card” is in two pages. The meaning tells which of them you want."]];
  function long(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }
  function near(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0) / long(a) / long(b); }
  function words(t) { return t.toLowerCase().match(/[a-z]{2,}/g); }
  Lesson.tabs("asks-of", ASKS.map(function (a) { return a[0]; }), function (i) {
    var ask = ASKS[i], mine = words(ask[0]);
    document.getElementById("nearest").innerHTML = PAGES.map(function (p) { return [p[0], near(ask[1], p[1]), words(p[0]).filter(function (w) { return mine.indexOf(w) >= 0; }).length]; })
      .sort(function (a, b) { return b[1] - a[1]; })
      .map(function (p, k) { return "<p><b>" + (k + 1) + "</b><span>" + p[0] + "</span><i>same words: " + p[2] + "</i><i>" + p[1].toFixed(2) + "</i></p>"; }).join("");
    document.getElementById("near-say").textContent = ask[2];
  });
})();

/* ---------- the RAG pipeline ---------- */
Lesson.sketch(document.getElementById("pipe"), [
  [66, 44, 112, 50, "Papers"], [230, 44, 120, 50, "Pieces"], [394, 44, 112, 50, "Vector", "", "embedding"], [394, 146, 122, 56, "Vector DB", "seen"],
  [66, 146, 112, 50, "Question"], [230, 146, 120, 50, "Vector", "", "embedding"], [394, 248, 122, 50, "Nearest"], [230, 248, 120, 50, "LLM", "now"], [66, 248, 112, 50, "Answer"]
], [["M124 44H164", "to"], ["M292 44H332", "to"], ["M394 71V112", "to"], ["M124 146H164", "to"], ["M292 146H327", "to"], ["M394 176V217", "to"], ["M331 248H296", "to"], ["M168 248H128", "to"], ["M108 173L178 219", "to dash"]]);

/* ---------- an agent at work ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Who, what is written, class, the explanation below.
  var LINES = [
    ["Goal", "Find out why transfer 7001 failed, and tell the customer.", "", "The agent is given a goal, not a question. Nobody has said which steps to take."],
    ["Model", "get_transfer(7001)", "", "Think: first I must see the transfer. The model writes which tool it wants. It cannot run it."],
    ["Tool", '{"status": "failed", "code": "E51"}', "back", "The harness ran the tool and put the result in front of the model."],
    ["Model", 'search_rules("E51")', "", "Look and think again: there is a code, but what does it mean? So it searches the rule papers. This is RAG, used as a tool."],
    ["Tool", "E51: the daily limit is over", "back", "Now it knows the reason. It did not have to guess."],
    ["Model", "send_reply(\"The daily limit is over. Try tomorrow.\")", "", "It wants to write to a customer. This goes outside the bank."],
    ["Harness", "Waiting for an officer to approve", "stop", "The harness stopped it. Sending is on the list of risky work, so a person must say yes."],
    ["Officer", "Approved, sent", "", "The goal is reached, and the loop ends. All of it stays in the log."]
  ];
  var load = Lesson.stepper(2800, function (n) {
    $("diary").innerHTML = LINES.slice(0, n + 1).map(function (l, i) { return '<p class="' + l[2] + (i === n ? " now" : "") + '"><b>' + l[0] + "</b><span>" + l[1] + "</span></p>"; }).join("");
    $("status").textContent = LINES[n][3];
    $("opcost").textContent = LINES.slice(0, n + 1).filter(function (l) { return l[0] === "Tool"; }).length;
  });
  load(LINES.map(function (l, i) { return i; }));
})();

/* ---------- joints with and without MCP ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function show() {
    var a = Number($("apps").value), t = Number($("tools").value);
    $("joints").textContent = "One by one: " + a + " × " + t + " = " + a * t + " joints. With MCP: " + a + " + " + t + " = " + (a + t) + "." + (a * t <= a + t ? " With so few, MCP saves nothing yet." : " One new tool now needs " + a + " joints the old way, and only 1 with MCP.");
  }
  $("apps").addEventListener("input", show); $("tools").addEventListener("input", show); show();
})();

/* ---------- who should decide ---------- */
Lesson.quiz("What happens if it is wrong? Can it be undone?", "Right.", {
  alone: ["Agent alone", "Think again. No fixed formula can do this. And it changes nothing and sends nothing out, so asking a person every time would only tire them."],
  ask: ["A person approves", "Think again. A mistake here is hard to undo, or it touches a customer."],
  code: ["Ordinary code", "Think again. The steps are always the same and the answer must be exact."]
}, [
  ["Finding the right rule paper for a question", "alone", "It only reads. If it is wrong, one can look again."],
  ["Sending 50,000 taka to an account", "ask", "Money that has gone is hard to bring back. A person says yes, and the limit is in the code too."],
  ["Working out the monthly interest on every account", "code", "One formula, a million times, exact to the paisa. A language model has no place here."],
  ["Making a draft reply to a complaint", "alone", "A draft is only a draft. Sending it is another matter, and there a person looks first."],
  ["Closing a customer’s account", "ask", "It is about a person’s money and rights."],
  ["Checking whether a card number is in the right form", "code", "A fixed rule. A few lines of code do it at once, and never make a mistake."]
]);
