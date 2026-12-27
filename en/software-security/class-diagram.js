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
  $("onebox").innerHTML += '<text class="side" x="275" y="33">name</text><text class="side" x="275" y="92">attributes (data)</text><text class="side" x="275" y="172">methods (work)</text>';

  /* ---------- six kinds of line ---------- */
  var KINDS = [["Association", "plain", "Teacher", "Student", "One knows the other and uses it. A plain line.", ["1..*", "*"]],
    ["Aggregation", "share", "Player", "Team", "A team has players, but if the team breaks up the players remain. The hollow diamond is on the side of the whole.", ["*", "0..1"]],
    ["Composition", "own", "Room", "House", "Without the house the room does not exist. The filled diamond is on the side of the whole.", ["1..*", "1"]],
    ["Inheritance", "inherit", "Dog", "Animal", "A Dog is a kind of Animal. The hollow triangle points to the parent."],
    ["Realization", "realize", "CardPay", "Payable", "Payable is an interface: it only promises what must be possible. The class keeps that promise. A dashed line."],
    ["Dependency", "depend", "Report", "Printer", "It uses the other for a short time and does not keep it. The loosest relationship."]];
  Lesson.tabs("relations", KINDS.map(function (k) { return k[0]; }), function (i) {
    var k = KINDS[i], many = k[5] ? [[150, 40, k[5][0]], [296, 40, k[5][1]]] : [];
    uml($("relation"), [[68, 34, 116, k[2]], [386, 34, 124, k[3]]], [["M126 52H322", k[1], many]]);
    $("verdict").textContent = k[4];
  });

  /* ---------- drawing from a story ---------- */
  // Each step: [boxes shown, lines shown, text]. The newest of both is marked.
  var TALES = [
    { name: "A book", boxes: [[110, 10, 130, "Book", ["- title"]], [110, 128, 130, "Part"], [110, 208, 130, "Chapter"], [110, 288, 130, "Section"], [365, 26, 130, "Author", ["- name"]]],
      lines: [["M110 128V84", "own", [[132, 118, "1..*"]]], ["M110 208V166", "own", [[132, 198, "1..*"]]], ["M110 288V246", "own", [[128, 278, "*"]]], ["M300 60H177", "share", [[276, 48, "1..*"]]]],
      steps: [[1, 0, "“There is a book, and it has a title.” Book is a class, title its attribute."], [2, 1, "“The book is divided into parts.” Without the book there are no parts, so composition."], [3, 2, "“Each part has at least one chapter.” Composition again, with 1..*."], [4, 3, "“A chapter may have sections.” It may also have none, so *."], [5, 4, "“The book has an author.” The author remains even when the book goes out of print, so aggregation."]] },
    { name: "Token ring LAN", boxes: [[95, 10, 160, "TokenRing", ["- speed"], ["+ passToken()"]], [95, 200, 160, "Node", ["- address"], ["+ send(m)"]], [365, 200, 150, "Token", ["- free: bool"]], [365, 26, 150, "Message", ["- to", "- text"]]],
      lines: [["M95 200V120", "share", [[118, 190, "2..*"]]], ["M176 226H288", "plain", [[190, 218, "0..1"], [272, 218, "1"]]], ["M152 200L292 104", "depend", []], ["M42 296V318H148V296", "plain", [[250, 324, "next node"]]]],
      steps: [[1, 0, "“A token ring network.” It has a speed, and passing the token round is its work."], [2, 1, "“It has at least two computers.” The computers remain even if the network is taken apart, so aggregation."], [2, 4, "“Each computer is joined to the next.” A line from a class to itself."], [3, 2, "“There is just one token, in one hand at a time.” So 1 and 0..1."], [4, 3, "“Whoever has the token sends the message.” The message is there for a moment, so dependency."]] },
    { name: "Kinds of loan", boxes: [[230, 10, 190, "Loan", ["- amount"], ["+ interest()"]], [110, 220, 170, "HomeLoan", ["- years"], ["+ interest()"]], [350, 220, 170, "AgriLoan", ["- season"], ["+ interest()"]]],
      lines: [["M110 220V170H230V122", "inherit", []], ["M350 220V170H230V122", "inherit", []]],
      steps: [[1, 0, "“Every loan has an amount, and its interest can be worked out.”"], [2, 1, "“A home loan is a kind of loan.” “A kind of” means inheritance."], [3, 2, "“So is a farm loan, but its interest is worked out differently.” Writing the same method in its own way is overriding."]] }
  ], at = 0;
  var load = Lesson.stepper(3000, function (s) {
    var t = TALES[at], ring = at === 1, n = s[0], order = ring ? [[], [0], [0, 3], [0, 3, 1], [0, 3, 1, 2]] : null, step = t.steps.indexOf(s);
    var lines = ring ? order[step].map(function (i) { return t.lines[i]; }) : t.lines.slice(0, s[1]);
    var older = step ? t.steps[step - 1][0] : 0;
    uml($("drawing"), t.boxes.slice(0, n).map(function (b, i) { var c = b.slice(); c[4] = c[4] || []; c[5] = c[5] || []; c[6] = i >= older ? "now" : ""; return c; }),
      lines.map(function (l, i) { return [l[0], l[1], l[2], i === lines.length - 1 && step > 0]; }));
    $("status").textContent = s[2];
    $("opcost").textContent = Lesson.bn(n) + "";
  });
  Lesson.tabs("tales", TALES.map(function (t) { return t.name; }), function (i) { at = i; load(TALES[i].steps); });
})();
