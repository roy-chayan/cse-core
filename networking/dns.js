/* The two visuals of the DNS lesson: asking for a name, and who still remembers the old answer. */

/* ---------- asking for a name ---------- */
(function () {
  var NAMES = [["www.example.com", "203.0.113.10"], ["mail.example.com", "203.0.113.25"], ["www.example.org", "198.51.100.7"]];
  var NEAR = 10, FAR = 30;   // ms: to the resolver and back, and from the resolver to one server and back
  var pick = 0, cache = [], load;
  function $(id) { return document.getElementById(id); }
  $("names").innerHTML = NAMES.map(function (n, i) { return '<button type="button" data-v="' + i + '">' + n[0] + "</button>"; }).join("") + '<button type="button" data-v="clear">Cache মুছুন</button>';

  function build() {
    var name = NAMES[pick][0], ip = NAMES[pick][1], parts = name.split("."), top = parts[2], zone = parts[1] + "." + top;
    var known = cache.slice(), time = 0, frames = [];
    function has(key) { return known.some(function (k) { return k[0] === key; }); }
    function add(who, text, fresh) {
      frames.push({ top: top, zone: zone, who: who, text: text, fresh: fresh, cache: known.slice(), time: time });
    }
    function ask(server, question, key, value, answer) {
      add(["resolver", server], question);
      time += FAR;
      known.push([key, value]);
      add([server, "resolver"], answer, key);
    }
    add([], name + " খুঁজতে “চালান” চাপুন।");
    add(["pc", "resolver"], "আপনার computer: " + name + "-এর IP কত?");
    if (has(name)) {
      time += NEAR;
      add(["resolver", "pc"], "Resolver-এর মনে আছে! কাউকে জিজ্ঞেস না করেই উত্তর: " + ip + "।", name);
      return frames;
    }
    if (!has(zone)) {
      if (!has(top)) ask("root", "Resolver জিজ্ঞেস করল root-কে: " + name + "?", top, "server চেনা", "Root: আমি জানি না, তবে " + top + "-এর দায়িত্ব কার তা জানি।");
      ask("top", "Resolver জিজ্ঞেস করল " + top + "-কে: " + name + "?", zone, "server চেনা", top + ": আমি জানি না, তবে " + zone + "-এর নিজের server চিনি।");
    }
    ask("zone", "Resolver জিজ্ঞেস করল " + zone + "-এর server-কে।", name, ip, zone + ": হ্যাঁ, " + name + " হলো " + ip + "।");
    time += NEAR;
    add(["resolver", "pc"], "উত্তর পৌঁছাল: " + ip + "। এবার browser connection শুরু করতে পারে।");
    return frames;
  }
  function box(frame, key, title, note) {
    var at = frame.who.indexOf(key);
    return '<p class="' + (at === 0 ? "now" : at === 1 ? "with" : "") + '"><b>' + title + "</b><small>" + note + "</small></p>";
  }
  function draw(f) {
    cache = f.cache;
    $("asks").innerHTML = "<div>" + box(f, "pc", "PC", "আপনি") + "</div><div>" + box(f, "resolver", "Resolver", "খুঁজে দেয়") + "</div><div>" +
      box(f, "root", "root", "সবার ওপরে") + box(f, "top", f.top, "." + f.top + "-এর দায়িত্ব") + box(f, "zone", f.zone, "আসল উত্তর") + "</div>";
    $("kept").innerHTML = "<h4>Resolver-এর cache</h4>" + (f.cache.length ? f.cache.map(function (k) {
      return '<p class="' + (k[0] === f.fresh ? "now" : "") + '">' + k[0] + "<span>" + k[1] + "</span></p>";
    }).join("") : "<p>ফাঁকা</p>");
    $("status").textContent = f.text;
    $("opcost").textContent = f.time;
  }
  function start() {
    document.querySelectorAll("#names button").forEach(function (b) { if (b.dataset.v !== "clear") b.setAttribute("aria-pressed", Number(b.dataset.v) === pick); });
    load(build());
  }
  load = Lesson.stepper(1600, draw);
  $("names").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.v === "clear") cache = []; else pick = Number(b.dataset.v);
    start();
  });
  start();
})();

/* ---------- who still remembers ---------- */
(function () {
  var TTLS = [[5, "TTL 5 মিনিট"], [60, "TTL 1 ঘণ্টা"], [1440, "TTL 24 ঘণ্টা"]];   // minutes
  var TIMES = [0, 1, 3, 5, 15, 30, 60, 180, 360, 720, 1080, 1440];
  // How much of the TTL had already passed at the moment the address changed.
  var CITIES = [["ঢাকা", 0.9], ["চট্টগ্রাম", 0.4], ["রাজশাহী", 0.7], ["London", 0.15], ["New York", 0]];
  var OLD = "203.0.113.10", NEW = "203.0.113.99", pick = 1;
  function $(id) { return document.getElementById(id); }
  $("ttls").innerHTML = TTLS.map(function (t, i) { return '<button type="button" data-v="' + i + '">' + t[1] + "</button>"; }).join("");
  function say(m) { return m < 60 ? m + " মিনিট পরে" : m / 60 + " ঘণ্টা পরে"; }
  function draw() {
    var ttl = TTLS[pick][0], now = TIMES[$("time").value], old = 0;
    $("cities").innerHTML = CITIES.map(function (c) {
      var still = now < ttl * (1 - c[1]);
      if (still) old++;
      return '<p class="' + (still ? "" : "yes") + '"><span>' + c[0] + "</span><b>" + (still ? OLD : NEW) + "</b><span>" + (still ? "পুরোনো" : "নতুন") + "</span></p>";
    }).join("");
    $("clock").textContent = now ? say(now) : "এইমাত্র";
    document.querySelectorAll("#ttls button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === pick); });
    $("verdict").textContent = old ? CITIES.length + "টির মধ্যে " + old + "টি resolver এখনো পুরোনো server-এ পাঠাচ্ছে।" : "সবার মেয়াদ ফুরিয়েছে, সবাই নতুন IP জেনে গেছে।";
  }
  $("time").addEventListener("input", draw);
  $("ttls").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { pick = Number(b.dataset.v); draw(); }
  });
  draw();
})();
