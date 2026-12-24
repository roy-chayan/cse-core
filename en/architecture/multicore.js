/* The two visuals of the Multicore lesson: two caches keeping one value the same, and how far more cores can help. */

/* ---------- two caches, one value ---------- */
(function () {
  // MESI. Each core keeps a state and its copy of x. messages: how often the cores had to talk to each other or to RAM.
  var NAMES = { M: "Modified", E: "Exclusive", S: "Shared", I: "Invalid" };
  var core, ram, messages;
  function $(id) { return document.getElementById(id); }
  function draw(text, touched) {
    function card(k) {
      var c = core[k];
      return '<p class="' + (c.s === "I" ? "down" : "") + (touched === k ? " now" : "") + '"><span>Core ' + (k + 1) + "</span><b>" + (c.x === null ? "·" : c.x) + "</b><span>" + NAMES[c.s] + "</span></p>";
    }
    var stale = core[0].s === "M" || core[1].s === "M";
    $("caches").innerHTML = card(0) + "<p><span>RAM</span><b>" + ram + "</b><span>" + (stale ? "old" : "correct") + "</span></p>" + card(1);
    $("status").textContent = text;
    $("opcost").textContent = messages;
  }
  function reset() {
    core = [{ s: "I", x: null }, { s: "I", x: null }]; ram = 5; messages = 0;
    draw("x = 5, only in RAM. The caches of both cores are empty.", -1);
  }
  function act(k, write) {
    var me = core[k], other = core[1 - k], who = "Core " + (k + 1), them = "Core " + (2 - k), text;
    if (me.s === "I") {
      messages++;
      if (other.s === "M") { ram = other.x; text = them + " had the new value, so it came from there" + (write ? "." : ", and RAM was corrected too."); }
      else text = "It had to come from RAM.";
      if (other.s !== "I") other.s = "S";
      me.x = ram; me.s = other.s === "I" ? "E" : "S";
      if (!write) return draw(who + " reads " + me.x + ". " + text + (me.s === "E" ? " Nobody else has a copy, so Exclusive." : " Both have the same copy, so Shared."), k);
    } else if (!write) return draw(who + " reads " + me.x + ", from its own cache. Nobody had to be told.", k);
    var had = other.s !== "I";
    if (had) { other.s = "I"; if (me.s === "S" && !text) messages++; }
    var quiet = !text && !had;
    me.s = "M"; me.x++;
    draw(who + " writes " + me.x + ". " + (text ? text + " " : "") + (had ? them + "’s copy is cancelled." : quiet ? "Nobody else has a copy, so there is no message." : ""), k);
  }
  $("acts").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) act(Number(b.dataset.core), b.dataset.write === "1");
  });
  $("reset").addEventListener("click", reset);
  reset();
})();

/* ---------- how far more cores can help ---------- */
(function () {
  var CORES = [1, 2, 4, 8, 16, 64];
  function $(id) { return document.getElementById(id); }
  function draw() {
    var share = Number($("share").value), alone = 100 - share;
    $("shareout").textContent = share + "% is split";
    $("amdahl").innerHTML = CORES.map(function (n) {
      var time = alone + share / n;
      return "<p><span>" + n + ' core</span><span class="track"><i class="alone" style="width:' + alone + '%"></i><i style="width:' + share / n + '%"></i></span><b>' + (100 / time).toFixed(1) + "×</b></p>";
    }).join("");
    $("limit").textContent = alone === 0 ? "All of it can be split, so every core counts in full. In real life such jobs are very rare." :
      "The " + alone + "% that must be done alone does not shrink. So however many cores you add, it is never faster than " + Number((100 / alone).toFixed(1)) + " times.";
  }
  $("share").addEventListener("input", draw);
  draw();
})();
