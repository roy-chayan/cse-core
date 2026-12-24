/* The two visuals of the More Sorting lesson: heap sort as a tree and an array at once, and radix sort with ten buckets. */

/* ---------- heap sort ---------- */
(function () {
  var DATA = [42, 17, 68, 9, 51, 25, 80], STEP_MS = 1000, bn = Lesson.bn, SPOTS = [];
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), balls = {}, boxes = {};
  DATA.forEach(function (v, i) {
    var level = Math.floor(Math.log2(i + 1)), wide = 536 / Math.pow(2, level);
    SPOTS.push([(i + 1 - Math.pow(2, level) + .5) * wide, 30 + level * 72]);
  });
  function slot(i) { return 82 + i * 62; }
  svg.innerHTML = DATA.map(function (v, i) {
    var p = SPOTS[i], q = SPOTS[(i - 1) >> 1];
    return i ? '<path class="link" d="M' + q[0] + " " + q[1] + "L" + p[0] + " " + p[1] + '"/>' : "<path/>";
  }).join("") + DATA.map(function (v, i) { return '<text class="far" x="' + slot(i) + '" y="286">' + i + "</text>"; }).join("") + DATA.map(function (v) {
    return '<g class="item bar ball"><rect x="-25" y="-25" width="50" height="50"/><text y="7">' + v + '</text></g><g class="item bar"><rect x="-27" y="-23" width="54" height="46"/><text y="7">' + v + "</text></g>";
  }).join("");
  var links = svg.querySelectorAll("path");
  svg.querySelectorAll(".item").forEach(function (g, i) { (i % 2 ? boxes : balls)[DATA[i >> 1]] = g; });

  var frames = (function () {
    var a = DATA.slice(), n = a.length, size = n, compares = 0, swaps = 0, out = [];
    function show(text, now, wait) { out.push({ a: a.slice(), size: size, now: now || [], wait: wait || [], text: text, compares: compares, swaps: swaps }); }
    function swap(i, j) { var t = a[i]; a[i] = a[j]; a[j] = t; swaps++; }
    function sift(i) {
      while (2 * i + 1 < size) {
        var c = 2 * i + 1, two = c + 1 < size;
        if (two) { compares++; if (a[c + 1] > a[c]) c++; }
        compares++;
        var v = a[i], w = a[c], who = two ? v + ": its larger child is " + w : v + ": its only child is " + w;
        if (v >= w) return show(who + ", " + v + " is larger. The rule holds.", [v], [w]);
        show(who + ", " + v + " is smaller. They must swap.", [v], [w]);
        swap(i, c);
        show(v + " went down one step.", [v]);
        i = c;
      }
    }
    show("The first job: build the heap. It starts from the bottom.");
    for (var i = (n >> 1) - 1; i >= 0; i--) sift(i);
    show("The heap is ready. At the peak is " + a[0] + ", larger than everyone. Now take them off one by one.", [a[0]]);
    while (size > 1) {
      var big = a[0], last = a[size - 1];
      swap(0, size - 1); size--;
      show(big + " goes to the end, and that is its place. The new peak is " + last + ".", [last]);
      sift(0);
    }
    size = 0;
    show("Everything is sorted.");
    return out;
  })();
  Lesson.stepper(STEP_MS, function (f) {
    f.a.forEach(function (v, i) {
      balls[v].style.transform = "translate(" + SPOTS[i][0] + "px," + SPOTS[i][1] + "px)";
      boxes[v].style.transform = "translate(" + slot(i) + "px,242px)";
      [balls[v], boxes[v]].forEach(function (g) {
        g.classList.toggle("found", f.now.indexOf(v) >= 0);
        g.classList.toggle("wait", f.wait.indexOf(v) >= 0);
        g.classList.toggle("done", i >= f.size);
      });
      balls[v].classList.toggle("out", i >= f.size);
      links[i].classList.toggle("dim", i >= f.size);
    });
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.compares) + " / " + bn(f.swaps);
  })(frames);
})();

/* ---------- radix sort ---------- */
(function () {
  var DATA = [170, 45, 175, 90, 802, 24, 2, 66], PLACES = ["ones", "tens", "hundreds"], DIGITS = PLACES.length;
  var list, buckets, step;
  function $(id) { return document.getElementById(id); }
  function digit(n, place) { return Math.floor(n / Math.pow(10, place)) % 10; }
  // A number as three digits, with the one being looked at marked.
  function card(n, place) {
    return "<span>" + String(n).padStart(DIGITS, "0").split("").map(function (d, i) { return i === DIGITS - 1 - place ? "<b>" + d + "</b>" : d; }).join("") + "</span>";
  }
  function draw(text) {
    var place = Math.min(step >> 1, DIGITS - 1), over = step === 2 * DIGITS;
    $("tray").innerHTML = list.map(function (n) { return card(n, over ? -1 : place); }).join("");
    $("buckets").innerHTML = buckets.map(function (b, d) {
      return "<div><p>" + b.map(function (n) { return card(n, place); }).join("") + "</p><small>" + d + "</small></div>";
    }).join("");
    $("verdict").textContent = text;
    $("pass").disabled = over;
  }
  function empty() { return "0123456789".split("").map(function () { return []; }); }
  function start() {
    list = DATA.slice(); buckets = empty(); step = 0;
    draw("With 0 in front of the small numbers, everyone counts as three digits. First we look at the ones digit.");
  }
  $("pass").addEventListener("click", function () {
    if (step === 2 * DIGITS) return;
    var place = step >> 1;
    if (step % 2 === 0) {
      list.forEach(function (n) { buckets[digit(n, place)].push(n); });
      list = []; step++;
      return draw("By the " + PLACES[place] + " digit, each went into its bucket. Whoever came first is at the bottom.");
    }
    list = [].concat.apply([], buckets); buckets = empty(); step++;
    draw("From 0 to 9, each bucket was picked up from the bottom. " + (step === 2 * DIGITS ? "All sorted in three rounds, without a single comparison."
      : (place ? "By the last two digits" : "By the ones digit") + " they are sorted now. Next, the " + PLACES[place + 1] + " digit."));
  });
  $("clear").addEventListener("click", start);
  start();
})();
