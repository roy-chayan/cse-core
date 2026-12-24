/* The two visuals of the Searching lesson: linear and binary search side by side, and a guessing game. */

/* ---------- side by side ---------- */
(function () {
  var LIST = [3, 9, 14, 17, 25, 31, 38, 42, 51, 56, 63, 68, 74, 80, 92], STEP_MS = 420;
  var bn = Lesson.bn, busy = false;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), status = $("status"), cost = $("opcost");

  function x(i) { return 23 + i * 35; }
  function rowOf(top, name, id) {
    return '<text class="lead" x="6" y="' + (top - 32) + '" id="' + id + '">' + name + "</text><g>" + LIST.map(function (v, i) {
      return '<g class="item cell" style="transform:translate(' + x(i) + "px," + top + 'px)"><rect x="-16" y="-20" width="32" height="40"/><text y="7">' + v + "</text></g>";
    }).join("") + "</g>";
  }
  svg.innerHTML = rowOf(58, "Linear search", "linear") + rowOf(160, "Binary search", "binary") + '<text class="lead" x="6" y="212" id="range"></text>';
  var cells = [].slice.call(svg.querySelectorAll(".cell")), top = cells.slice(0, LIST.length), bottom = cells.slice(LIST.length);

  function linear(v) {
    var looks = [];
    for (var i = 0; i < LIST.length; i++) { looks.push(i); if (LIST[i] === v) break; }
    return looks;
  }
  function binary(v) {
    var low = 0, high = LIST.length - 1, looks = [];
    while (low <= high) {
      var mid = (low + high) >> 1;
      looks.push({ low: low, high: high, mid: mid });
      if (LIST[mid] === v) break;
      if (LIST[mid] < v) low = mid + 1; else high = mid - 1;
    }
    return looks;
  }
  function clear(text) {
    cells.forEach(function (c) { c.classList.remove("seen", "found", "out"); });
    $("linear").textContent = "Linear search"; $("binary").textContent = "Binary search"; $("range").textContent = "";
    status.textContent = text; cost.textContent = "–";
  }
  function run(v) {
    if (busy) return;
    if (v === null || v < 0) return clear("Give a number from 0 to 99.");
    $("value").value = v;
    clear(v + ": searching…");
    var a = linear(v), b = binary(v), has = LIST.indexOf(v) >= 0, steps = [];
    function tick(k) {
      return function () {
        if (k < a.length) {
          top[a[k]].classList.add(LIST[a[k]] === v ? "found" : "seen");
          $("linear").textContent = "Linear search: " + bn(k + 1) + " steps";
        }
        if (k < b.length) {
          var now = b[k];
          bottom.forEach(function (c, i) { c.classList.toggle("out", (i < now.low || i > now.high) && !c.classList.contains("seen")); });
          bottom[now.mid].classList.add(LIST[now.mid] === v ? "found" : "seen");
          $("binary").textContent = "Binary search: " + bn(k + 1) + " steps";
          $("range").textContent = LIST[now.mid] === v ? "The middle one is " + LIST[now.mid] + ", found"
            : "The middle one is " + LIST[now.mid] + (LIST[now.mid] < v ? ", too small. Drop the left side" : ", too large. Drop the right side");
        }
        if (k === b.length - 1 && !has) $("range").textContent += ", and nothing is left";
      };
    }
    for (var k = 0; k < Math.max(a.length, b.length); k++) steps.push(tick(k));
    busy = true;
    Lesson.play(steps, STEP_MS, function () {
      busy = false;
      if (!has) bottom.forEach(function (c) { if (!c.classList.contains("seen")) c.classList.add("out"); });
      cost.textContent = bn(a.length) + " / " + bn(b.length);
      status.textContent = v + (has ? " was found." : " is not here. To be sure of that:") + " linear took " + bn(a.length) + " steps, binary " + bn(b.length) + "." +
        (a.length < b.length ? " The number is near the start, so linear is ahead this time." : a.length === b.length ? " This time it is a tie." : "");
    });
  }
  svg.addEventListener("click", function (e) {
    var c = e.target.closest(".cell");
    if (c) run(LIST[cells.indexOf(c) % LIST.length]);
  });
  $("form").addEventListener("submit", function (e) { e.preventDefault(); run(Lesson.number("value")); });
  $("presets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) run(Number(b.dataset.v));
  });
  clear("Choose a number.");
})();

/* ---------- guess the number ---------- */
(function () {
  var bn = Lesson.bn, secret, low, high, tries, done;
  function $(id) { return document.getElementById(id); }

  function draw(text) {
    $("left").style.left = (low - 1) + "%";
    $("left").style.width = (high - low + 1) + "%";
    $("verdict").textContent = text;
    $("tries").textContent = tries.join(", ");
    $("ask").disabled = $("middle").disabled = done;
  }
  function start() {
    secret = 1 + Math.floor(Math.random() * 100);
    low = 1; high = 100; tries = []; done = false;
    $("try").value = "";
    draw("The number is from 1 to 100. There are 100 possibilities.");
  }
  function ask(v) {
    if (done) return;
    if (v === null || v < 1 || v > 100) return draw("Give a number from 1 to 100.");
    if (v < low || v > high) return draw(v + " was already ruled out. Now say one from " + low + " to " + high + ".");
    tries.push(v);
    $("try").value = "";
    if (v === secret) {
      done = true; low = high = v;
      return draw("Right, the number is " + v + "! Tries: " + bn(tries.length) + "." + (tries.length > 7 ? " Saying the middle one each time would never take more than 7." : ""));
    }
    var before = high - low + 1;
    if (v < secret) low = v + 1; else high = v - 1;
    var now = high - low + 1;
    draw("" + v + " is too " + (v < secret ? "small" : "large") + ". Now from " + low + " to " + high + ". Possibilities went from " + bn(before) + " to " + bn(now) + ".");
  }
  $("guess").addEventListener("submit", function (e) { e.preventDefault(); ask(Lesson.number("try")); });
  $("middle").addEventListener("click", function () { ask((low + high) >> 1); });
  $("again").addEventListener("click", start);
  start();
})();
