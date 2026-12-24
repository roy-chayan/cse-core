/* The two visuals of the DNS lesson: asking for a name, and who still remembers the old answer. */

/* ---------- asking for a name ---------- */
(function () {
  var NAMES = [["www.example.com", "203.0.113.10"], ["mail.example.com", "203.0.113.25"], ["www.example.org", "198.51.100.7"]];
  var NEAR = 10, FAR = 30;   // ms: to the resolver and back, and from the resolver to one server and back
  var pick = 0, cache = [], load;
  function $(id) { return document.getElementById(id); }
  $("names").innerHTML = NAMES.map(function (n, i) { return '<button type="button" data-v="' + i + '">' + n[0] + "</button>"; }).join("") + '<button type="button" data-v="clear">Clear cache</button>';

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
    add([], name + ": press “Play” to look it up.");
    add(["pc", "resolver"], "Your computer: what is the IP of " + name + "?");
    if (has(name)) {
      time += NEAR;
      add(["resolver", "pc"], "The resolver remembers! It answers without asking anyone: " + ip + ".", name);
      return frames;
    }
    if (!has(zone)) {
      if (!has(top)) ask("root", "The resolver asks root: " + name + "?", top, "knows the server", "Root: I do not know, but I know who looks after " + top + ".");
      ask("top", "The resolver asks " + top + ": " + name + "?", zone, "knows the server", top + ": I do not know, but I know the server of " + zone + ".");
    }
    ask("zone", "The resolver asks " + zone + "’s own server.", name, ip, zone + ": yes, " + name + " is " + ip + ".");
    time += NEAR;
    add(["resolver", "pc"], "The answer has arrived: " + ip + ". Now the browser can start a connection.");
    return frames;
  }
  function box(frame, key, title, note) {
    var at = frame.who.indexOf(key);
    return '<p class="' + (at === 0 ? "now" : at === 1 ? "with" : "") + '"><b>' + title + "</b><small>" + note + "</small></p>";
  }
  function draw(f) {
    cache = f.cache;
    $("asks").innerHTML = "<div>" + box(f, "pc", "PC", "You") + "</div><div>" + box(f, "resolver", "Resolver", "finds it for you") + "</div><div>" +
      box(f, "root", "root", "above everyone") + box(f, "top", f.top, "." + f.top + ": who has what") + box(f, "zone", f.zone, "the real answer") + "</div>";
    $("kept").innerHTML = "<h4>The resolver’s cache</h4>" + (f.cache.length ? f.cache.map(function (k) {
      return '<p class="' + (k[0] === f.fresh ? "now" : "") + '">' + k[0] + "<span>" + k[1] + "</span></p>";
    }).join("") : "<p>Empty</p>");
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
  var TTLS = [[5, "TTL 5 minutes"], [60, "TTL 1 hour"], [1440, "TTL 24 hours"]];   // minutes
  var TIMES = [0, 1, 3, 5, 15, 30, 60, 180, 360, 720, 1080, 1440];
  // How much of the TTL had already passed at the moment the address changed.
  var CITIES = [["Dhaka", 0.9], ["Chattogram", 0.4], ["Rajshahi", 0.7], ["London", 0.15], ["New York", 0]];
  var OLD = "203.0.113.10", NEW = "203.0.113.99", pick = 1;
  function $(id) { return document.getElementById(id); }
  $("ttls").innerHTML = TTLS.map(function (t, i) { return '<button type="button" data-v="' + i + '">' + t[1] + "</button>"; }).join("");
  function say(m) { return m < 60 ? m + " minutes later" : m / 60 + (m === 60 ? " hour later" : " hours later"); }
  function draw() {
    var ttl = TTLS[pick][0], now = TIMES[$("time").value], old = 0;
    $("cities").innerHTML = CITIES.map(function (c) {
      var still = now < ttl * (1 - c[1]);
      if (still) old++;
      return '<p class="' + (still ? "" : "yes") + '"><span>' + c[0] + "</span><b>" + (still ? OLD : NEW) + "</b><span>" + (still ? "old" : "new") + "</span></p>";
    }).join("");
    $("clock").textContent = now ? say(now) : "Just now";
    document.querySelectorAll("#ttls button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === pick); });
    $("verdict").textContent = old ? CITIES.length + " resolvers in all, and " + old + " still sending people to the old server." : "Everyone’s copy has expired, and all know the new IP.";
  }
  $("time").addEventListener("input", draw);
  $("ttls").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { pick = Number(b.dataset.v); draw(); }
  });
  draw();
})();
