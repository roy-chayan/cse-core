/* The two visuals of the Scaling lesson: a leader with replicas, and spreading keys over servers. */

/* ---------- a leader and its replicas ---------- */
(function () {
  var servers, leader, turn, crashed;   // posts: how many posts a server has; the leader takes every write
  function $(id) { return document.getElementById(id); }
  function draw(text, touched) {
    $("servers").innerHTML = servers.map(function (s, i) {
      return '<p class="' + (s.down ? "down" : i === touched ? "now" : "") + '"><span>' + (s.down ? "বন্ধ" : i === leader ? "Leader" : "Replica") + "</span><b>" + s.posts + "</b><span>post, " + s.place + "</span></p>";
    }).join("");
    var behind = servers.some(function (s) { return !s.down && s.posts < servers[leader].posts; });
    $("status").textContent = text;
    $("opcost").textContent = Math.max.apply(null, servers.map(function (s) { return s.down ? 0 : servers[leader].posts - s.posts; }));
    $("copy").disabled = !behind;
    $("crash").disabled = crashed;
  }
  function reset() {
    servers = [{ place: "Dhaka", posts: 3 }, { place: "Dhaka", posts: 3 }, { place: "Sylhet", posts: 3 }];
    leader = 0; turn = 0; crashed = false;
    draw("তিন server-এ একই তিনটি post। লিখুন, তারপর copy পৌঁছানোর আগেই পড়ে দেখুন।", -1);
  }
  $("write").addEventListener("click", function () {
    servers[leader].posts++;
    draw("লেখা গেল শুধু leader-এ। Replica-রা এখনো জানে না।", leader);
  });
  $("read").addEventListener("click", function () {
    do { turn = (turn + 1) % servers.length; } while (servers[turn].down || turn === leader);
    var missing = servers[leader].posts - servers[turn].posts;
    draw(servers[turn].place + (turn === 2 ? "-এর" : "-র") + " replica উত্তর দিল, post " + servers[turn].posts + "টি। " + (missing ? "আসলে " + servers[leader].posts + "টি, উত্তরটি পুরোনো।" : "একদম ঠিক। Leader-এর ওপর কোনো চাপই পড়ল না।"), turn);
  });
  $("copy").addEventListener("click", function () {
    var most = servers[leader].posts;
    // The far replica takes one post at a time, the near one takes all.
    servers.forEach(function (s, i) { if (!s.down && i !== leader) s.posts = i === 2 ? Math.min(most, s.posts + 1) : most; });
    draw(servers[2].posts < most ? "কাছের replica ধরে ফেলেছে, দূরেরটি এখনো একটু পিছিয়ে।" : "সবাই আবার সমান।", -1);
  });
  $("crash").addEventListener("click", function () {
    var old = servers[leader];
    old.down = crashed = true;
    leader = servers[1].posts >= servers[2].posts ? 1 : 2;
    var lost = old.posts - servers[leader].posts;
    draw("Leader বন্ধ। সবচেয়ে এগিয়ে থাকা replica নতুন leader। " + (lost ? "যে " + lost + "টি post তখনো copy হয়নি, তা হারাল।" : "সব copy হয়ে গিয়েছিল, কিছুই হারায়নি।"), leader);
  });
  $("reset").addEventListener("click", reset);
  reset();
})();

/* ---------- which key goes to which server ---------- */
(function () {
  var KEYS = 24, WAYS = ["id % server সংখ্যা", "Rendezvous hashing"], way = 0, size = 4;
  function $(id) { return document.getElementById(id); }
  // A small mixing function: the same key and server always give the same score.
  function score(key, server) {
    var x = Math.imul(key * 101 + server * 977 + 1052, 2654435761);
    x = Math.imul(x ^ x >>> 15, 2246822519);
    x = Math.imul(x ^ x >>> 13, 3266489917);
    return (x ^ x >>> 16) >>> 0;
  }
  function home(key, n) {
    if (!way) return key % n;
    var best = 0;
    for (var s = 1; s < n; s++) if (score(key, s) > score(key, best)) best = s;
    return best;
  }
  function draw() {
    var html = "", moved = 0;
    for (var s = 0; s < size; s++) {
      html += "<p><b>S" + s + "</b>";
      for (var k = 1; k <= KEYS; k++) if (home(k, size) === s) {
        var came = home(k, size - 1) !== s;
        if (came) moved++;
        html += '<span class="' + (came ? "now" : "") + '">' + k + "</span>";
      }
      html += "</p>";
    }
    $("shards").innerHTML = html;
    $("moved").textContent = (size - 1) + " থেকে " + size + " server। 24টির মধ্যে " + moved + "টি key-কে জায়গা বদলাতে হলো। " + (way ? "যেগুলো সরেছে, সবই গেছে নতুন S" + (size - 1) + "-এ। বাকিরা নড়েনি।" : "পুরোনো server-দের মধ্যেও হুড়োহুড়ি।");
    document.querySelectorAll("#ways button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === way); });
    document.querySelectorAll("#grow button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === size); });
  }
  $("ways").innerHTML = WAYS.map(function (w, i) { return '<button type="button" data-v="' + i + '">' + w + "</button>"; }).join("");
  $("grow").innerHTML = [4, 5, 6].map(function (n) { return '<button type="button" data-v="' + n + '">' + (n - 1) + " → " + n + "</button>"; }).join("");
  $("ways").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { way = Number(b.dataset.v); draw(); } });
  $("grow").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { size = Number(b.dataset.v); draw(); } });
  draw();
})();
