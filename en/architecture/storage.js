/* The visuals of the Memory Chips and Storage lesson: joining RAM chips, and rewriting pages in an SSD. */

/* ---------- joining RAM chips ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var PLANS = [
    ["16 × 8", [[150, 130, 130, 76, "16 × 4", "seen", "chip 1"], [330, 130, 130, 76, "16 × 4", "seen", "chip 2"]],
      [["M40 40H330V88", "to"], ["M150 40V88", "to"], ["M150 168V212", "to"], ["M330 168V212", "to"]], [[72, 28, "Address A3–A0"], [205, 212, "D7–D4"], [385, 212, "D3–D0"]],
      "The same 16 boxes, only wider. Two chips side by side, both with the same address. One gives the upper 4 bits, the other the lower 4."],
    ["32 × 4", [[72, 120, 118, 60, "1→2", "now", "decoder"], [310, 62, 130, 76, "16 × 4", "seen", "Boxes 0–15"], [310, 184, 130, 76, "16 × 4", "seen", "Boxes 16–31"]],
      [["M131 106L238 66", "to"], ["M131 134L238 180", "to"], ["M72 30V84", "to"], ["M375 62H430V184H375"], ["M430 123H452", "to"]], [[72, 22, "A4"], [180, 66, "0"], [180, 184, "1"], [414, 222, "D3–D0"]],
      "The same 4 bits, twice the boxes. The address grows by one bit, A4. Through the decoder it decides which chip wakes up. A3–A0 go to both."]
  ];
  Lesson.tabs("targets", PLANS.map(function (p) { return p[0]; }), function (i) {
    Lesson.sketch($("wiring"), PLANS[i][1], PLANS[i][2], PLANS[i][3]);
    $("verdict").textContent = PLANS[i][4];
  });
})();

/* ---------- rewriting pages in an SSD ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  // Block A and block B, four pages each. A small letter marks a dead copy, "." an erased page. Then the marked pages, writes, text.
  var FRAMES = [
    ["....", "....", "", 0, "Two blocks, both erased. Each has 4 pages."],
    ["PQRS", "....", "0123", 4, "4 pages are written: P, Q, R, S."],
    ["pQRS", "P...", "04", 5, "P has to change. You cannot write over it, so the new P goes to the other block. The old one is only marked invalid."],
    ["pqRS", "PQ..", "15", 6, "The same for Q. Half of block A is garbage now."],
    ["pqrs", "PQRS", "67", 8, "Room is running out. R and S, still in use, are moved. This is called garbage collection."],
    ["....", "PQRS", "", 8, "Now all of block A can be erased. You wrote 6 pages, and 8 were written inside."]
  ];
  var load = Lesson.stepper(2600, function (f) {
    $("flash").innerHTML = ["Block A", "Block B"].map(function (name, b) {
      return "<div><h4>" + name + '</h4><div class="squares">' + Lesson.squares(f[b].split("").map(function (c, i) {
        return [c === "." ? " " : c.toUpperCase(), f[2].indexOf(String(4 * b + i)) >= 0 && c === c.toUpperCase() ? "now" : c === "." ? "lost" : c === c.toUpperCase() ? "seen" : "dead"];
      })) + "</div></div>";
    }).join("");
    $("status").textContent = f[4];
    $("opcost").textContent = Lesson.bn(f[3]) + " pages";
  });
  load(FRAMES);
})();
