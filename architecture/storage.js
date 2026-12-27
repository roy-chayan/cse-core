/* The visuals of the Memory Chips and Storage lesson: joining RAM chips, and rewriting pages in an SSD. */

/* ---------- joining RAM chips ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var PLANS = [
    ["16 × 8", [[150, 130, 130, 76, "16 × 4", "seen", "chip 1"], [330, 130, 130, 76, "16 × 4", "seen", "chip 2"]],
      [["M40 40H330V88", "to"], ["M150 40V88", "to"], ["M150 168V212", "to"], ["M330 168V212", "to"]], [[72, 28, "ঠিকানা A3–A0"], [205, 212, "D7–D4"], [385, 212, "D3–D0"]],
      "ঘর একই 16টি, শুধু চওড়া হতে হবে। দুটি chip পাশাপাশি, দুটিকেই একই ঠিকানা। একজন দেয় ওপরের 4 bit, আরেকজন নিচের 4 bit।"],
    ["32 × 4", [[72, 120, 118, 60, "1→2", "now", "decoder"], [310, 62, 130, 76, "16 × 4", "seen", "ঘর 0–15"], [310, 184, 130, 76, "16 × 4", "seen", "ঘর 16–31"]],
      [["M131 106L238 66", "to"], ["M131 134L238 180", "to"], ["M72 30V84", "to"], ["M375 62H430V184H375"], ["M430 123H452", "to"]], [[72, 22, "A4"], [180, 66, "0"], [180, 184, "1"], [414, 222, "D3–D0"]],
      "Bit একই 4, ঘর দ্বিগুণ। ঠিকানায় একটি bit বাড়ল, A4। সেটি decoder দিয়ে ঠিক করে কোন chip জাগবে। A3–A0 দুটিতেই যায়।"]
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
    ["....", "....", "", 0, "দুটি block, দুটিই মোছা। প্রতিটিতে ৪টি page।"],
    ["PQRS", "....", "0123", 4, "৪টি page লেখা হলো: P, Q, R, S।"],
    ["pQRS", "P...", "04", 5, "P বদলাতে হবে। ওপরে লেখা যায় না, তাই নতুন P গেল অন্য block-এ। পুরোনোটি শুধু বাতিল।"],
    ["pqRS", "PQ..", "15", 6, "Q-ও তা-ই। Block A-র অর্ধেক এখন আবর্জনা।"],
    ["pqrs", "PQRS", "67", 8, "জায়গা ফুরিয়ে এল। এখনও কাজের R আর S সরানো হলো। এর নাম garbage collection।"],
    ["....", "PQRS", "", 8, "এবার block A পুরোটা মোছা গেল। আপনি লিখেছিলেন ৬টি page, ভেতরে লেখা হলো ৮টি।"]
  ];
  var load = Lesson.stepper(2600, function (f) {
    $("flash").innerHTML = ["Block A", "Block B"].map(function (name, b) {
      return "<div><h4>" + name + '</h4><div class="squares">' + Lesson.squares(f[b].split("").map(function (c, i) {
        return [c === "." ? " " : c.toUpperCase(), f[2].indexOf(String(4 * b + i)) >= 0 && c === c.toUpperCase() ? "now" : c === "." ? "lost" : c === c.toUpperCase() ? "seen" : "dead"];
      })) + "</div></div>";
    }).join("");
    $("status").textContent = f[4];
    $("opcost").textContent = Lesson.bn(f[3]) + " page";
  });
  load(FRAMES);
})();
