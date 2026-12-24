/* The two visuals of the Scaling lesson: a leader with replicas, and spreading keys over servers. */

/* ---------- a leader and its replicas ---------- */
(function () {
  var servers, leader, turn, crashed;   // posts: how many posts a server has; the leader takes every write
  function $(id) { return document.getElementById(id); }
  function draw(text, touched) {
    $("servers").innerHTML = servers.map(function (s, i) {
      return '<p class="' + (s.down ? "down" : i === touched ? "now" : "") + '"><span>' + (s.down ? "Off" : i === leader ? "Leader" : "Replica") + "</span><b>" + s.posts + "</b><span>posts, " + s.place + "</span></p>";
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
    draw("The same three posts on three servers. Write one, then read before the copies arrive.", -1);
  }
  $("write").addEventListener("click", function () {
    servers[leader].posts++;
    draw("The write went only to the leader. The replicas do not know yet.", leader);
  });
  $("read").addEventListener("click", function () {
    do { turn = (turn + 1) % servers.length; } while (servers[turn].down || turn === leader);
    var missing = servers[leader].posts - servers[turn].posts;
    draw(servers[turn].place + (turn === 2 ? "" : "") + " replica answered. Posts: " + servers[turn].posts + ". " + (missing ? "Really there are " + servers[leader].posts + ", so the answer is old." : "Exactly right. And the leader felt no load at all."), turn);
  });
  $("copy").addEventListener("click", function () {
    var most = servers[leader].posts;
    // The far replica takes one post at a time, the near one takes all.
    servers.forEach(function (s, i) { if (!s.down && i !== leader) s.posts = i === 2 ? Math.min(most, s.posts + 1) : most; });
    draw(servers[2].posts < most ? "The near replica has caught up, the far one is still a little behind." : "All are equal again.", -1);
  });
  $("crash").addEventListener("click", function () {
    var old = servers[leader];
    old.down = crashed = true;
    leader = servers[1].posts >= servers[2].posts ? 1 : 2;
    var lost = old.posts - servers[leader].posts;
    draw("The leader is off. The replica that is furthest ahead is the new leader. " + (lost ? "Posts lost because they were not copied yet: " + lost + "." : "Everything had been copied, so nothing was lost."), leader);
  });
  $("reset").addEventListener("click", reset);
  reset();
})();

/* ---------- which key goes to which server ---------- */
(function () {
  var KEYS = 24, WAYS = ["id % number of servers", "Rendezvous hashing"], way = 0, size = 4;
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
    $("moved").textContent = (size - 1) + " to " + size + " servers. Keys that had to move, out of 24: " + moved + ". " + (way ? "All that moved went to the new S" + (size - 1) + ". The others did not move." : "There was a rush even between the old servers.");
    document.querySelectorAll("#ways button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === way); });
    document.querySelectorAll("#grow button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === size); });
  }
  $("ways").innerHTML = WAYS.map(function (w, i) { return '<button type="button" data-v="' + i + '">' + w + "</button>"; }).join("");
  $("grow").innerHTML = [4, 5, 6].map(function (n) { return '<button type="button" data-v="' + n + '">' + (n - 1) + " → " + n + "</button>"; }).join("");
  $("ways").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { way = Number(b.dataset.v); draw(); } });
  $("grow").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { size = Number(b.dataset.v); draw(); } });
  draw();
})();
