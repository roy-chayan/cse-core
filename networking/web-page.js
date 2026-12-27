/* The visuals of the How a Web Page Is Built lesson: a small page in three layers, the box model, and the parts of MVC. */

/* ---------- one layer at a time ---------- */
(function () {
  var HTML = "<h1>Tea shop<\/h1>\n<p id=\"note\" class=\"soft\">Open till ten.<\/p>\n<button>Order tea<\/button>",
    CSS = "body { font-family: sans-serif; margin: 20px; }\nh1 { color: #2142C7; }\n.soft { color: #56607A; }\nbutton { padding: 10px 18px; border: 0;\n  border-radius: 8px; background: #FFC145; }",
    JS = "let cups = 0;\nconst note = document.getElementById(\"note\");\ndocument.querySelector(\"button\").onclick = () => {\n  cups = cups + 1;\n  note.textContent = cups + \" cups are coming\";\n};";
  // Name, what to show of the code, the explanation.
  var LAYERS = [
    ["HTML", HTML, "সবই আছে, তবে সাদামাটা। বোতাম চাপা যায়, কিছু ঘটে না।"],
    ["+ CSS", CSS, "HTML-এর একটি অক্ষরও বদলায়নি। নতুন শুধু চেহারা। বোতাম এখনো কিছু করে না।"],
    ["+ JavaScript", JS, "এবার বোতামটি চাপুন। Script অনুচ্ছেদটিকে id দিয়ে খুঁজে তার কথা বদলে দেয়।"]
  ];
  Lesson.tabs("layers", LAYERS.map(function (l) { return l[0]; }), function (i) {
    // The frame is shut off from this page: it can run its own script and nothing else.
    document.getElementById("tiny").srcdoc = "<!doctype html><meta name=viewport content='width=device-width'>" + (i > 0 ? "<style>" + CSS + "</style>" : "") + HTML + (i > 1 ? "<script>" + JS + "<\/script>" : "");
    document.getElementById("layer-code").textContent = LAYERS[i][1];
    document.getElementById("layer-say").textContent = LAYERS[i][2];
  });
})();

/* ---------- the box model ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function show() {
    var p = Number($("padding").value), b = Number($("border").value), m = Number($("margin").value), whole = 200 + 2 * p + 2 * b;
    $("box-in").style.padding = p + "px"; $("box-in").style.borderWidth = b + "px"; $("box-out").style.padding = m + "px";
    $("box-say").textContent = "বাক্সটি চওড়ায় 200 + 2 × " + p + " + 2 × " + b + " = " + whole + " px, margin ধরলে জায়গা নেয় " + (whole + 2 * m) + " px। box-sizing: border-box দিলে বাক্স 200-ই থাকে, ভেতরের জিনিস পায় " + (400 - whole) + " px।";
  }
  ["padding", "border", "margin"].forEach(function (id) { $(id).addEventListener("input", show); });
  show();
})();

/* ---------- the parts of MVC ---------- */
Lesson.sketch(document.getElementById("parts"), [
  [62, 44, 108, 50, "Browser"], [230, 44, 120, 50, "Controller", "now"], [230, 160, 120, 50, "View", "seen"], [396, 44, 108, 50, "Model", "seen"], [396, 160, 108, 50, "Database"]
], [["M118 44H164", "to"], ["M292 44H336", "to"], ["M230 71V129", "to"], ["M168 160H62V75", "to dash"], ["M396 71V129", "to"]], [[141, 32, "GET"], [118, 178, "HTML"]]);
