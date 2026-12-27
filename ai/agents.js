/* The visuals of the NLP, RAG and AI Agents lesson: taking a sentence apart, search by meaning, the RAG pipeline, an agent at work, joints with and without MCP, and who should decide. */

/* ---------- a sentence taken apart ---------- */
(function () {
  var STEPS = [
    ["Tokenization", "She was running to the banks in Dhaka.\n\n[She] [was] [running] [to] [the]\n[banks] [in] [Dhaka] [.]", "লেখাটি token-এ কাটা হলো। বড় model আরও ছোট করে কাটে, লম্বা একটি শব্দ দুই-তিন টুকরোও হতে পারে।"],
    ["Stop words", "[running] [banks] [Dhaka]", "যে শব্দ সব বাক্যেই থাকে, সেগুলো বাদ। বিষয় খুঁজতে ভালো, অর্থ বুঝতে খারাপ: “not good” থেকে “not” হারিয়ে যেতে পারে।"],
    ["Lemmatization", "running -> run\nbanks   -> bank\nDhaka   -> Dhaka", "প্রতিটি শব্দ ফেরে তার অভিধানের রূপে। Stemming একই কাজ করে মোটা দাগে, শুধু শেষটা কেটে।"],
    ["POS tagging", "She     pronoun\nrunning verb\nbanks   noun\nDhaka   proper noun", "বাক্যে কোন শব্দের কী কাজ। “Bank” noun-ও হয়, verb-ও হয়, পাশের শব্দ দেখে বোঝা যায়।"],
    ["Named entity", "Dhaka   PLACE", "নাম, জায়গা, তারিখ, টাকার অঙ্ক বেছে তোলা। চিঠি থেকে form ভরা হয় এভাবেই।"],
    ["Embedding", "bank  -> [0.12, -0.80, 0.33, ...]\nmoney -> [0.15, -0.74, 0.29, ...]\nfish  -> [-0.61, 0.20, 0.05, ...]", "প্রতিটি শব্দ হলো সংখ্যার তালিকা। Bank আর money কাছাকাছি, fish দূরে। এখানকার সংখ্যাগুলো বানানো।"]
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
    ASKS = [["My purse was stolen", [6, 0, 8], "একটি শব্দও মেলেনি, তবু ঠিক পাতাটি সবার আগে। সাধারণ শব্দ-খোঁজায় কিছুই পাওয়া যেত না।"], ["Can I pay my instalment next month?", [0, 8, 5], "“Instalment” আর “loan payment” আলাদা শব্দ, কিন্তু অর্থ দুটি পাশাপাশি।"], ["I want a second card", [9, 0, 1], "“Card” শব্দটি আছে দুটি পাতায়। কোনটি চাই, তা বলে দিল অর্থ।"]];
  function long(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }
  function near(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0) / long(a) / long(b); }
  function words(t) { return t.toLowerCase().match(/[a-z]{2,}/g); }
  Lesson.tabs("asks-of", ASKS.map(function (a) { return a[0]; }), function (i) {
    var ask = ASKS[i], mine = words(ask[0]);
    document.getElementById("nearest").innerHTML = PAGES.map(function (p) { return [p[0], near(ask[1], p[1]), words(p[0]).filter(function (w) { return mine.indexOf(w) >= 0; }).length]; })
      .sort(function (a, b) { return b[1] - a[1]; })
      .map(function (p, k) { return "<p><b>" + (k + 1) + "</b><span>" + p[0] + "</span><i>একই শব্দ: " + p[2] + "</i><i>" + p[1].toFixed(2) + "</i></p>"; }).join("");
    document.getElementById("near-say").textContent = ask[2];
  });
})();

/* ---------- the RAG pipeline ---------- */
Lesson.sketch(document.getElementById("pipe"), [
  [66, 44, 112, 50, "কাগজ"], [230, 44, 120, 50, "টুকরো"], [394, 44, 112, 50, "Vector", "", "embedding"], [394, 146, 122, 56, "Vector DB", "seen"],
  [66, 146, 112, 50, "প্রশ্ন"], [230, 146, 120, 50, "Vector", "", "embedding"], [394, 248, 122, 50, "কাছেরগুলো"], [230, 248, 120, 50, "LLM", "now"], [66, 248, 112, 50, "উত্তর"]
], [["M124 44H164", "to"], ["M292 44H332", "to"], ["M394 71V112", "to"], ["M124 146H164", "to"], ["M292 146H327", "to"], ["M394 176V217", "to"], ["M331 248H296", "to"], ["M168 248H128", "to"], ["M108 173L178 219", "to dash"]]);

/* ---------- an agent at work ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Who, what is written, class, the explanation below.
  var LINES = [
    ["লক্ষ্য", "Transfer 7001 কেন হয়নি বের করো, গ্রাহককে জানাও।", "", "Agent পেল একটি লক্ষ্য, প্রশ্ন নয়। কোন কোন ধাপে করতে হবে, কেউ বলেনি।"],
    ["Model", "get_transfer(7001)", "", "ভাবা: আগে transfer-টি দেখা দরকার। কোন tool চাই, model শুধু তা লেখে। চালাতে সে পারে না।"],
    ["Tool", '{"status": "failed", "code": "E51"}', "back", "Harness tool-টি চালিয়ে ফলটি model-এর সামনে রাখল।"],
    ["Model", 'search_rules("E51")', "", "দেখে আবার ভাবা: একটি code আছে, কিন্তু মানে কী? তাই সে নিয়মের কাগজে খোঁজে। RAG-ই এখানে একটি tool।"],
    ["Tool", "E51: দিনের সীমা শেষ", "back", "এবার কারণ জানা গেল। আন্দাজ করতে হলো না।"],
    ["Model", "send_reply(\"দিনের সীমা শেষ। কাল চেষ্টা করুন।\")", "", "সে গ্রাহককে লিখতে চায়। এটি bank-এর বাইরে যাবে।"],
    ["Harness", "একজন কর্মকর্তার সম্মতির অপেক্ষা", "stop", "Harness থামিয়ে দিল। বাইরে পাঠানো ঝুঁকির কাজের তালিকায় আছে, তাই একজন মানুষকে হ্যাঁ বলতে হবে।"],
    ["কর্মকর্তা", "সম্মতি দিলেন, পাঠানো হলো", "", "লক্ষ্য পূরণ, চক্র শেষ। পুরোটা log-এ রইল।"]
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
    $("joints").textContent = "একটি একটি করে: " + a + " × " + t + " = " + a * t + "টি জোড়া। MCP থাকলে: " + a + " + " + t + " = " + (a + t) + "টি।" + (a * t <= a + t ? " এত কম হলে MCP-তে এখনো লাভ নেই।" : " নতুন একটি tool এলে আগের নিয়মে লাগবে আরও " + a + "টি জোড়া, MCP-তে মাত্র 1টি।");
  }
  $("apps").addEventListener("input", show); $("tools").addEventListener("input", show); show();
})();

/* ---------- who should decide ---------- */
Lesson.quiz("ভুল হলে কী হবে? ফেরানো যাবে তো?", "ঠিক।", {
  alone: ["Agent একা", "আবার ভাবুন। বাঁধা কোনো সূত্রে এটি হয় না। আবার কিছু বদলাচ্ছে না, বাইরেও যাচ্ছে না, তাই প্রতিবার জিজ্ঞেস করলে মানুষ শুধু ক্লান্ত হবে।"],
  ask: ["মানুষ সম্মতি দেবে", "আবার ভাবুন। এখানে ভুল হলে ফেরানো কঠিন, বা গ্রাহকের ক্ষতি।"],
  code: ["সাধারণ code", "আবার ভাবুন। ধাপগুলো সবসময় এক, আর উত্তর হতে হবে নিখুঁত।"]
}, [
  ["একটি প্রশ্নের জন্য ঠিক নিয়মের কাগজ খোঁজা", "alone", "শুধু পড়ছে। ভুল হলে আবার খোঁজা যায়।"],
  ["একটি হিসাবে 50,000 টাকা পাঠানো", "ask", "টাকা একবার গেলে ফেরানো কঠিন। মানুষ হ্যাঁ বলবে, আর সীমাটি code-এও থাকবে।"],
  ["সব হিসাবের মাসিক সুদ বের করা", "code", "একই সূত্র, লাখ লাখ বার, পয়সা পর্যন্ত নিখুঁত। এখানে language model-এর কাজ নেই।"],
  ["অভিযোগের উত্তরের খসড়া লেখা", "alone", "খসড়া তো খসড়াই। পাঠানো আলাদা কথা, সেখানে আগে মানুষ দেখবে।"],
  ["গ্রাহকের হিসাব বন্ধ করা", "ask", "একজন মানুষের টাকা আর অধিকারের ব্যাপার।"],
  ["Card নম্বরের গঠন ঠিক আছে কি না দেখা", "code", "বাঁধা নিয়ম। কয়েক লাইন code সঙ্গে সঙ্গে করে দেয়, ভুলও করে না।"]
]);
