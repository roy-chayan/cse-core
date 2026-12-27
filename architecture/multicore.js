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
    $("caches").innerHTML = card(0) + "<p><span>RAM</span><b>" + ram + "</b><span>" + (stale ? "পুরোনো" : "ঠিক") + "</span></p>" + card(1);
    $("status").textContent = text;
    $("opcost").textContent = messages;
  }
  function reset() {
    core = [{ s: "I", x: null }, { s: "I", x: null }]; ram = 5; messages = 0;
    draw("x = 5, আছে শুধু RAM-এ। দুই core-এর cache-ই ফাঁকা।", -1);
  }
  function act(k, write) {
    var me = core[k], other = core[1 - k], who = "Core " + (k + 1), them = "Core " + (2 - k), text;
    if (me.s === "I") {
      messages++;
      if (other.s === "M") { ram = other.x; text = them + "-এর কাছে নতুন মান ছিল, সেটিই এল" + (write ? "।" : ", RAM-ও ঠিক হলো।"); }
      else text = "RAM থেকে আনতে হলো।";
      if (other.s !== "I") other.s = "S";
      me.x = ram; me.s = other.s === "I" ? "E" : "S";
      if (!write) return draw(who + " পড়ল " + me.x + "। " + text + (me.s === "E" ? " আর কারও কাছে copy নেই, তাই Exclusive।" : " দুজনের কাছেই একই copy, তাই Shared।"), k);
    } else if (!write) return draw(who + " পড়ল " + me.x + ", নিজের cache থেকেই। কাউকে কিছু বলতে হয়নি।", k);
    var had = other.s !== "I";
    if (had) { other.s = "I"; if (me.s === "S" && !text) messages++; }
    var quiet = !text && !had;
    me.s = "M"; me.x++;
    draw(who + " লিখল " + me.x + "। " + (text ? text + " " : "") + (had ? them + "-এর copy বাতিল হলো।" : quiet ? "অন্য কারও কাছে copy নেই, তাই চুপচাপ।" : ""), k);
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
    $("shareout").textContent = share + "% ভাগ হয়";
    $("amdahl").innerHTML = CORES.map(function (n) {
      var time = alone + share / n;
      return "<p><span>" + n + ' core</span><span class="track"><i class="alone" style="width:' + alone + '%"></i><i style="width:' + share / n + '%"></i></span><b>' + (100 / time).toFixed(1) + "×</b></p>";
    }).join("");
    $("limit").textContent = alone === 0 ? "পুরোটাই ভাগ হয়, তাই যত core তত গুণ। বাস্তবে এমন কাজ খুব কম।" :
      "যে " + alone + "% একাই করতে হয়, সেটি কমে না। তাই core যতই দিন, " + Number((100 / alone).toFixed(1)) + " গুণের বেশি নয়।";
  }
  $("share").addEventListener("input", draw);
  draw();
})();
