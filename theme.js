/* Used by every page: the light/dark button, the button to the top, the mark in the side menu, and what has been read.
   It also loads search.js, the search box.
   Everything it remembers stays in this browser. */
(function () {
  var root = document.documentElement, english = root.lang === "en", base = document.currentScript.src.replace(/[^\/]*$/, "");
  function say(bn, en) { return english ? en : bn; }
  function load(name, none) { try { return JSON.parse(localStorage.getItem("csecore-" + name)) || none; } catch (e) { return none; } }
  function save(name, value) { try { localStorage.setItem("csecore-" + name, JSON.stringify(value)); } catch (e) {} }

  /* ---------- light and dark ---------- */
  var button = document.getElementById("theme"), system = matchMedia("(prefers-color-scheme: dark)");
  function isDark() { return root.dataset.theme ? root.dataset.theme === "dark" : system.matches; }
  function label() { button.textContent = isDark() ? say("আলো", "Light") : say("অন্ধকার", "Dark"); }
  button.addEventListener("click", function () {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("csecore-theme", root.dataset.theme); } catch (e) {}
    label();
  });
  system.addEventListener("change", label);
  label();

  /* ---------- to the top, and the part being read ---------- */
  var up = document.createElement("button");
  up.type = "button"; up.className = "to-top"; up.hidden = true;
  up.setAttribute("aria-label", say("পাতার শুরুতে যান", "Go to the top"));
  up.title = up.getAttribute("aria-label");
  up.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7"/></svg>';
  up.addEventListener("click", function () {
    window.scrollTo({ top: 0 });
    document.querySelector(".brand").focus({ preventScroll: true });
  });
  document.body.appendChild(up);

  var parts = [].map.call(document.querySelectorAll(".toc a"), function (a) { return [a, document.getElementById(a.hash.slice(1))]; })
    .filter(function (p) { return p[1]; });
  var waiting = false;
  function look() {
    waiting = false;
    up.hidden = window.scrollY < innerHeight;
    var here = null, end = window.scrollY + innerHeight >= root.scrollHeight - 2;
    parts.forEach(function (p) { if (end || p[1].getBoundingClientRect().top < innerHeight * .35) here = p; });
    parts.forEach(function (p) { if (p === here) p[0].setAttribute("aria-current", "true"); else p[0].removeAttribute("aria-current"); });
  }
  function soon() { if (!waiting) { waiting = true; requestAnimationFrame(look); } }
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon);
  look();

  /* ---------- what has been read ----------
     A lesson is known by its folder and name, "networking/dns", so both languages share the marks. */
  function name(url) { return new URL(url, location.href).pathname.replace(/\.html$/, "").split("/").slice(-2).join("/"); }
  var read = [].concat(load("read", [])), after = document.querySelector(".prose .after"), list = document.querySelector(".lessons");

  if (after) {
    var me = name(location.href), last = load("last", {}), done = document.createElement("button");
    if (last.at !== me) last = { at: me };
    last[root.lang] = document.querySelector("h1").textContent.trim();
    save("last", last);
    var mark = function (yes) {
      read = [].concat(load("read", [])).filter(function (n) { return n !== me; });
      if (yes) read.push(me);
      save("read", read); draw();
    };
    var draw = function () {
      var yes = read.indexOf(me) >= 0;
      done.setAttribute("aria-pressed", yes);
      done.textContent = yes ? say("✓ পড়া হয়েছে", "✓ Read") : say("পড়া হয়েছে বলে চিহ্ন দিন", "Mark as read");
    };
    done.type = "button"; done.className = "mark-read";
    done.addEventListener("click", function () { mark(read.indexOf(me) < 0); });
    after.insertBefore(done, after.firstChild);
    draw();
  }

  if (list) {
    var links = [].slice.call(list.querySelectorAll("h2 a")), count = 0;
    links.forEach(function (a) {
      if (read.indexOf(name(a.href)) < 0) return;
      count++;
      a.insertAdjacentHTML("afterend", ' <small class="read-tick">' + say("✓ পড়া হয়েছে", "✓ Read") + "</small>");
    });
    if (count) {
      var sum = document.createElement("p"), of = [count, links.length].map(function (n) { return n.toLocaleString(say("bn-BD", "en-US")); });
      sum.className = "read-count";
      sum.textContent = say(of[1] + "টির মধ্যে " + of[0] + "টি পড়া হয়েছে", of[0] + " of " + of[1] + " read");
      list.parentNode.insertBefore(sum, list);
    }
  }

  var pitch = document.querySelector(".pitch"), stop = load("last", {});
  if (pitch && /^[a-z-]+\/[a-z0-9-]+$/.test(stop.at)) {
    var line = document.createElement("p"), go = document.createElement("a");
    line.className = "last-read";
    line.textContent = say("শেষ যেটি পড়ছিলেন: ", "Last time you were reading: ");
    go.href = base + (english ? "en/" : "") + stop.at + ".html";
    go.textContent = stop[root.lang] || stop.bn || stop.en;
    line.appendChild(go); pitch.appendChild(line);
  }

  /* ---------- the search box ---------- */
  var search = document.createElement("script");
  search.src = base + "search.js";
  document.body.appendChild(search);
})();
