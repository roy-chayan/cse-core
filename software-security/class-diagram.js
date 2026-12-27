/* The visuals of the Class Diagram lesson: one class box, six kinds of line, and drawing from a story. */

(function () {
  function $(id) { return document.getElementById(id); }
  // Boxes: [middle x, top y, width, name, attributes, methods, class]. Lines: [path, kind, [x, y, text]...]; kinds: plain, inherit, realize, depend, own, share.
  function uml(svg, boxes, lines) {
    var p = svg.id, html = "<defs>" + [["tri", "M1 1L15 8L1 15z", 16], ["dia", "M1 8L9 2L17 8L9 14z", 18]].map(function (m) {
      return ["", "full"].map(function (f) { return '<marker id="' + p + m[0] + f + '" class="' + f + '" viewBox="0 0 18 16" refX="' + m[2] + '" refY="8" markerWidth="20" markerHeight="18" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="' + m[1] + '"/></marker>'; }).join("");
    }).join("") + '<marker id="' + p + 'open" class="open" viewBox="0 0 16 16" refX="14" refY="8" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M2 2L14 8L2 14"/></marker></defs>';
    var MARK = { inherit: "tri", realize: "tri", own: "diafull", share: "dia", depend: "open" };
    lines.forEach(function (l) {
      html += '<path class="rel ' + l[1] + (l[3] ? " now" : "") + '" d="' + l[0] + '"' + (MARK[l[1]] ? ' marker-end="url(#' + p + MARK[l[1]] + ')"' : "") + "/>" + (l[2] || []).map(function (t) { return '<text class="many" x="' + t[0] + '" y="' + t[1] + '">' + t[2] + "</text>"; }).join("");
    });
    boxes.forEach(function (b) {
      var x = b[0] - b[2] / 2, y = b[1], rows = (b[4] || []).length, acts = (b[5] || []).length, h = 36 + (rows ? 12 + rows * 24 : 0) + (acts ? 12 + acts * 24 : 0), at = y + 36;
      html += '<g class="' + (b[6] || "") + '"><rect x="' + x + '" y="' + y + '" width="' + b[2] + '" height="' + h + '" rx="4"/><text class="name" x="' + b[0] + '" y="' + (y + 25) + '">' + b[3] + "</text>";
      [b[4], b[5]].forEach(function (list) {
        if (!list || !list.length) return;
        html += '<path d="M' + x + " " + at + "h" + b[2] + '"/>';
        list.forEach(function (t, i) { html += '<text class="row" x="' + (x + 12) + '" y="' + (at + 24 + 24 * i) + '">' + t + "</text>"; });
        at += 12 + list.length * 24;
      });
      html += "</g>";
    });
    svg.innerHTML = html;
  }
  uml($("onebox"), [[135, 8, 240, "Circle", ["- x: float", "- y: float", "- radius: float"], ["+ move(dx, dy)", "+ area(): float"]]], []);
  $("onebox").innerHTML += '<text class="side" x="275" y="33">নাম</text><text class="side" x="275" y="92">attribute, কী জানে</text><text class="side" x="275" y="172">method, কী পারে</text>';

  /* ---------- six kinds of line ---------- */
  var KINDS = [["Association", "plain", "Teacher", "Student", "একজন আরেকজনকে চেনে, কাজে লাগে। সাধারণ দাগ।", ["1..*", "*"]],
    ["Aggregation", "share", "Player", "Team", "Team-এ player আছে, তবে team ভাঙলেও player থাকে। ফাঁপা হীরা পুরোটির দিকে।", ["*", "0..1"]],
    ["Composition", "own", "Room", "House", "House ছাড়া room-এর অস্তিত্ব নেই। ভরা হীরা পুরোটির দিকে।", ["1..*", "1"]],
    ["Inheritance", "inherit", "Dog", "Animal", "Dog এক ধরনের Animal। ফাঁপা ত্রিভুজ parent-এর দিকে।"],
    ["Realization", "realize", "CardPay", "Payable", "Payable একটি interface, শুধু কথা দেওয়া আছে কী কী পারতে হবে। Class-টি সেই কথা রাখে। কাটা দাগ।"],
    ["Dependency", "depend", "Report", "Printer", "একটু সময়ের জন্য ব্যবহার করে, নিজের কাছে রাখে না। সবচেয়ে আলগা সম্পর্ক।"]];
  Lesson.tabs("relations", KINDS.map(function (k) { return k[0]; }), function (i) {
    var k = KINDS[i], many = k[5] ? [[150, 40, k[5][0]], [296, 40, k[5][1]]] : [];
    uml($("relation"), [[68, 34, 116, k[2]], [386, 34, 124, k[3]]], [["M126 52H322", k[1], many]]);
    $("verdict").textContent = k[4];
  });

  /* ---------- drawing from a story ---------- */
  // Each step: [boxes shown, lines shown, text]. The newest of both is marked.
  var TALES = [
    { name: "একটি বই", boxes: [[110, 10, 130, "Book", ["- title"]], [110, 128, 130, "Part"], [110, 208, 130, "Chapter"], [110, 288, 130, "Section"], [365, 26, 130, "Author", ["- name"]]],
      lines: [["M110 128V84", "own", [[132, 118, "1..*"]]], ["M110 208V166", "own", [[132, 198, "1..*"]]], ["M110 288V246", "own", [[128, 278, "*"]]], ["M300 60H177", "share", [[276, 48, "1..*"]]]],
      steps: [[1, 0, "“একটি বই আছে, তার নাম আছে।” বই class, নাম তার attribute।"], [2, 1, "“বই কয়েকটি part-এ ভাগ।” বই না থাকলে part-ও নেই, তাই composition।"], [3, 2, "“প্রতি part-এ অন্তত একটি chapter।” আবার composition, 1..* দিয়ে।"], [4, 3, "“Chapter-এ section থাকতে পারে।” না-ও থাকতে পারে, তাই *।"], [5, 4, "“বইয়ের লেখক আছেন।” বই ছাপা বন্ধ হলেও লেখক থাকেন, তাই aggregation।"]] },
    { name: "Token ring LAN", boxes: [[95, 10, 160, "TokenRing", ["- speed"], ["+ passToken()"]], [95, 200, 160, "Node", ["- address"], ["+ send(m)"]], [365, 200, 150, "Token", ["- free: bool"]], [365, 26, 150, "Message", ["- to", "- text"]]],
      lines: [["M95 200V120", "share", [[118, 190, "2..*"]]], ["M176 226H288", "plain", [[190, 218, "0..1"], [272, 218, "1"]]], ["M152 200L292 104", "depend", []], ["M42 296V318H148V296", "plain", [[250, 324, "পরের node"]]]],
      steps: [[1, 0, "“একটি token ring network।” তার গতি আছে, আর token ঘোরানো তার কাজ।"], [2, 1, "“তাতে অন্তত দুটি computer।” Network ভাঙলেও computer থাকে, তাই aggregation।"], [2, 4, "“প্রতিটি computer পরেরটির সঙ্গে জোড়া।” একই class-এর নিজের সঙ্গে নিজের দাগ।"], [3, 2, "“একটিই token, এক সময়ে একজনের হাতে।” তাই 1 আর 0..1।"], [4, 3, "“যার হাতে token, সে-ই বার্তা পাঠায়।” বার্তা ক্ষণিকের, তাই dependency।"]] },
    { name: "ঋণের ধরন", boxes: [[230, 10, 190, "Loan", ["- amount"], ["+ interest()"]], [110, 220, 170, "HomeLoan", ["- years"], ["+ interest()"]], [350, 220, 170, "AgriLoan", ["- season"], ["+ interest()"]]],
      lines: [["M110 220V170H230V122", "inherit", []], ["M350 220V170H230V122", "inherit", []]],
      steps: [[1, 0, "“প্রতিটি ঋণের পরিমাণ আছে, সুদ হিসাব করা যায়।”"], [2, 1, "“বাড়ির ঋণ এক ধরনের ঋণ।” “এক ধরনের” মানে inheritance।"], [3, 2, "“কৃষিঋণও তা-ই, তবে সুদের হিসাব আলাদা।” একই method নিজের মতো লেখা, মানে overriding।"]] }
  ], at = 0;
  var load = Lesson.stepper(3000, function (s) {
    var t = TALES[at], ring = at === 1, n = s[0], order = ring ? [[], [0], [0, 3], [0, 3, 1], [0, 3, 1, 2]] : null, step = t.steps.indexOf(s);
    var lines = ring ? order[step].map(function (i) { return t.lines[i]; }) : t.lines.slice(0, s[1]);
    var older = step ? t.steps[step - 1][0] : 0;
    uml($("drawing"), t.boxes.slice(0, n).map(function (b, i) { var c = b.slice(); c[4] = c[4] || []; c[5] = c[5] || []; c[6] = i >= older ? "now" : ""; return c; }),
      lines.map(function (l, i) { return [l[0], l[1], l[2], i === lines.length - 1 && step > 0]; }));
    $("status").textContent = s[2];
    $("opcost").textContent = Lesson.bn(n) + "টি";
  });
  Lesson.tabs("tales", TALES.map(function (t) { return t.name; }), function (i) { at = i; load(TALES[i].steps); });
})();
