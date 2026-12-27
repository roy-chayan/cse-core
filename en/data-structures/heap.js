/* The visuals of the Heap lesson: inserting and extracting in a max-heap, and the relatives of a cell. */

/* ---------- inserting and extracting ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var heap = [40, 30, 20, 10, 25], SPOT = [[230, 34], [120, 110], [340, 110], [65, 188], [175, 188], [285, 188], [395, 188]], NARROW = 6, MOST = 7;
  function frame(a, hot, count, text, seen) { return { a: a.slice(), hot: hot, seen: seen === undefined ? -1 : seen, count: count, text: text }; }
  function insert(x) {
    var a = heap.slice(), i = a.length, n = 0, list = [frame(a, -1, 0, x + " has to go in.")];
    a.push(x);
    list.push(frame(a, i, 0, x + " sits in the last empty place, index " + i + "."));
    while (i) {
      var p = (i - 1) >> 1; n++;
      if (a[p] >= a[i]) { list.push(frame(a, i, n, "Parent " + a[p] + ", " + x + " is not larger. It stops here.", p)); break; }
      list.push(frame(a, i, n, "Parent " + a[p] + " is smaller, so they will swap.", p));
      a[i] = a[p]; a[p] = x; i = p;
      list.push(frame(a, i, n, x + " moved up one floor." + (i ? "" : " It is at the peak now.")));
    }
    heap = a; return list;
  }
  function extract() {
    var a = heap.slice(), top = a[0], n = 0, i = 0, list = [frame(a, 0, 0, "The largest, " + top + ", is at the peak. Take it.")], last = a.pop();
    if (a.length) {
      a[0] = last;
      list.push(frame(a, 0, 0, "The empty peak gets the last one, " + last + "."));
      for (;;) {
        var l = 2 * i + 1, r = l + 1, big = l;
        if (l >= a.length) { list.push(frame(a, i, n, "Nobody is below. Done.")); break; }
        if (r < a.length) { n++; if (a[r] > a[l]) big = r; }
        n++;
        if (a[big] <= a[i]) { list.push(frame(a, i, n, "The larger child, " + a[big] + ", is not larger than " + last + ". It stops.", big)); break; }
        list.push(frame(a, i, n, "The larger child, " + a[big] + ", will swap with it.", big));
        a[i] = a[big]; a[big] = last; i = big;
        list.push(frame(a, i, n, last + " moved down one floor."));
      }
    }
    heap = a; return list;
  }
  var load = Lesson.stepper(1700, function (f) {
    Lesson.sketch($("tree"), f.a.map(function (x, i) { return SPOT[i].concat([62, 44, x, i === f.hot ? "now" : i === f.seen ? "seen" : ""]); }),
      f.a.slice(1).map(function (x, k) { var i = k + 1, p = SPOT[(i - 1) >> 1], c = SPOT[i]; return ["M" + p[0] + " " + (p[1] + 22) + "L" + c[0] + " " + (c[1] - 22)]; }));
    $("row").innerHTML = Lesson.squares(f.a.map(function (x, i) { return [x, i === f.hot ? "now" : i === f.seen ? "seen" : "", i]; }));
    $("status").textContent = f.text;
    $("opcost").textContent = Lesson.bn(f.count) + "";
  });
  function say(text) { load([frame(heap, -1, 0, text)]); }
  $("insert").addEventListener("click", function () {
    var x = Lesson.number("value");
    if (x === null || x < 0 || x > 999) return say("Write a whole number from 0 to 999.");
    if (heap.length >= MOST) return say("The picture holds only seven. Extract one first.");
    load(insert(x));
    $("value").value = [35, 60, 15, 45, 70, 5][heap.length % NARROW];
    $("next").click();
  });
  $("extract").addEventListener("click", function () {
    if (!heap.length) return say("The heap is empty. Insert something first.");
    load(extract());
  });
  say("A max-heap. Every parent is larger than its children. Press Insert or Extract.");
})();

/* ---------- the relatives of a cell ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var A = [90, 70, 80, 30, 60, 50, 75, 10, 20, 40];
  function show(at) {
    var p = at ? (at - 1) >> 1 : -1, kids = [2 * at + 1, 2 * at + 2].filter(function (k) { return k < A.length; });
    $("family").innerHTML = A.map(function (x, i) { return '<button type="button" class="' + (i === p || kids.indexOf(i) >= 0 ? "seen" : "") + '" aria-pressed="' + (i === at) + '"><small>' + i + "</small><b>" + x + "</b></button>"; }).join("");
    $("verdict").textContent = "Index " + at + ": " + (at ? "parent (" + at + " − 1) // 2 = " + p + ", value " + A[p] + ". " : "This is the peak, it has no parent. ") + (kids.length ? "Children: " + kids.map(function (k) { return "index " + k + " is " + A[k]; }).join(", ") + "." : "No children, because 2 × " + at + " + 1 = " + (2 * at + 1) + " is outside the array.");
  }
  $("family").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { var i = [].indexOf.call($("family").children, b); show(i); $("family").children[i].focus(); }
  });
  show(1);
})();
