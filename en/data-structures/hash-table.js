/* The two visuals of the Hash Table lesson: from a word to a bucket number, and a table you can operate on.
   Both use the same simple hash: add the letter codes, then take the remainder. */
var BUCKETS = 7;
function hashSum(word) { return word.split("").reduce(function (sum, ch) { return sum + ch.charCodeAt(0); }, 0); }
function bucketOf(word) { return hashSum(word) % BUCKETS; }

/* ---------- word -> bucket number ---------- */
(function () {
  var word = document.getElementById("word"), codes = document.getElementById("codes");
  var sum = document.getElementById("sum"), boxes = document.getElementById("boxes");
  function draw() {
    var w = word.value.trim().toLowerCase(), good = /^[a-z]+$/.test(w), at = good ? bucketOf(w) : -1;
    codes.innerHTML = good ? w.split("").map(function (ch) { return "<span>" + ch + "<small>" + ch.charCodeAt(0) + "</small></span>"; }).join("") : "";
    sum.textContent = good ? "The sum is " + hashSum(w) + ", and " + hashSum(w) + " % " + BUCKETS + " = " + at
      : "Write at least one letter from a to z, and nothing else.";
    var html = "";
    for (var b = 0; b < BUCKETS; b++) html += '<span class="' + (b === at ? "now" : "") + '">' + b + "</span>";
    boxes.innerHTML = html;
  }
  word.addEventListener("input", draw);
  draw();
})();

/* ---------- the table you can operate on ---------- */
(function () {
  var START = [["rafi", 82], ["mina", 91], ["tuli", 75], ["sami", 58]];
  var IDEAS = [["arif", 64], ["nila", 88], ["jisan", 70], ["mary", 95]];
  var MOST = 3, STEP_MS = 600;               // the picture has room for three in one bucket
  var bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), status = $("status"), cost = $("opcost");
  var table = [], op = "put", busy = false, idea = 0;

  var html = "";
  for (var b = 0; b < BUCKETS; b++) {
    html += '<rect class="bucket" x="8" y="' + (y(b) - 20) + '" width="48" height="40" rx="4"/><text x="32" y="' + (y(b) + 7) + '">' + b + "</text>";
  }
  svg.innerHTML = '<defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8z"/></marker></defs>' +
    html + '<g id="links"></g><g id="items"></g>';
  var rects = svg.querySelectorAll(".bucket");

  function x(k) { return 148 + k * 156; }
  function y(b) { return 25 + b * 48; }
  function place(pair, b, k) { pair.el.style.transform = "translate(" + x(k) + "px," + y(b) + "px)"; }
  function label(pair) { pair.el.querySelector("text").textContent = pair.key + " " + pair.value; }
  function add(key, value) {
    var b = bucketOf(key), pair = { key: key, value: value };
    pair.el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    pair.el.setAttribute("class", "item pair gone");
    pair.el.innerHTML = '<rect x="-64" y="-19" width="128" height="38"/><text y="7"></text>';
    label(pair);
    place(pair, b, table[b].length + 0.25);
    $("items").appendChild(pair.el);
    pair.el.getBoundingClientRect();         // lets the browser draw it to the side first, so it slides in
    pair.el.classList.remove("gone");
    place(pair, b, table[b].length);
    table[b].push(pair);
    links();
    return pair;
  }
  function links() {
    $("links").innerHTML = table.map(function (chain, b) {
      return chain.map(function (p, k) {
        return '<path class="link" marker-end="url(#tip)" d="M' + (k ? x(k - 1) + 65 : 57) + " " + y(b) + "H" + (x(k) - 67) + '"/>';
      }).join("");
    }).join("");
  }
  function count() { return table.reduce(function (n, chain) { return n + chain.length; }, 0); }
  function unmark() {
    rects.forEach(function (r) { r.classList.remove("hot"); });
    table.forEach(function (chain) { chain.forEach(function (p) { p.el.classList.remove("seen", "found"); }); });
  }
  function say(text, price) { status.textContent = text; cost.textContent = price || "–"; }
  function play(steps, done) {
    busy = true;
    Lesson.play(steps, STEP_MS, function () { busy = false; done(); });
  }
  // The steps every operation shares: work out the bucket, then look along its chain for the key.
  function find(key) {
    var b = bucketOf(key), chain = table[b], at = chain.findIndex(function (p) { return p.key === key; });
    var steps = [function () {
      rects[b].classList.add("hot");
      status.textContent = key + ": " + hashSum(key) + " % " + BUCKETS + " = " + b + ", so bucket " + b;
    }];
    chain.slice(0, at < 0 ? chain.length : at + 1).forEach(function (p, k) {
      steps.push(function () {
        p.el.classList.add(k === at ? "found" : "seen");
        status.textContent = p.key + (k === at ? ": a match" : ": no match, try the next one");
      });
    });
    return { b: b, chain: chain, at: at, steps: steps };
  }

  var run = {
    put: function (key, value) {
      if (value === null || value < 0) return say("Give a number from 0 to 99 as the value.");
      var f = find(key);
      if (f.at < 0 && f.chain.length === MOST) return say("In the picture, bucket " + f.b + " has no room left. In a real hash table the chain can get longer, but then searching gets slower.");
      if (f.at >= 0) {
        f.steps.push(function () { f.chain[f.at].value = value; label(f.chain[f.at]); });
        return play(f.steps, function () { say(key + " was already there, so no new item was made. Only the value changed to " + value + ".", "O(1) on average"); });
      }
      var others = f.chain.length;
      f.steps.push(function () { add(key, value).el.classList.add("found"); });
      play(f.steps, function () {
        idea = (idea + 1) % IDEAS.length;
        $("key").value = IDEAS[idea][0]; $("value").value = IDEAS[idea][1];
        say(key + " goes into bucket " + f.b + ". " + (others ? "Items already there: " + bn(others) + ". This is a collision." : "The box was empty.") +
          " The load factor is now " + (count() / BUCKETS).toFixed(2) + ".", "O(1) on average");
      });
    },
    get: function (key) {
      var f = find(key);
      play(f.steps, function () {
        say(f.at >= 0 ? key + " has the value " + f.chain[f.at].value + ". Out of " + bn(count()) + " items in all, we only had to look at " + bn(f.at + 1) + "."
          : key + " is not here. Looking only at bucket " + f.b + " was enough to know that.", "O(1) on average");
      });
    },
    remove: function (key) {
      var f = find(key);
      if (f.at >= 0) f.steps.push(function () {
        var out = f.chain[f.at];
        out.el.classList.add("gone");
        setTimeout(function () { out.el.remove(); }, 450);
        f.chain.splice(f.at, 1);
        f.chain.forEach(function (p, k) { place(p, f.b, k); });
        links();
      });
      play(f.steps, function () {
        say(f.at >= 0 ? key + " was deleted from bucket " + f.b + ". No other bucket was touched." : key + " is not here, so there is nothing to delete.", "O(1) on average");
      });
    }
  };

  function choose(name) {
    op = name;
    unmark();
    $("ops").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    $("f-value").hidden = op !== "put";
    say({ put: "Give a name and a mark, then press Run.", get: "Give the name whose mark you want.", remove: "Give the name to delete." }[op]);
  }
  function reset() {
    $("items").innerHTML = "";
    table = []; idea = 0;
    for (var b = 0; b < BUCKETS; b++) table.push([]);
    START.forEach(function (p) { add(p[0], p[1]); });
    $("key").value = IDEAS[0][0]; $("value").value = IDEAS[0][1];
    choose(op);
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && !busy) choose(b.dataset.op);
  });
  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    unmark();
    var key = $("key").value.trim().toLowerCase();
    if (!/^[a-z]+$/.test(key)) return say("As the key, give a name written with a to z.");
    run[op](key, Lesson.number("value"));
  });
  $("reset").addEventListener("click", function () { if (!busy) reset(); });
  reset();
})();
