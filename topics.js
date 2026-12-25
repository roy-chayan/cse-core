/* The questions-by-topic page, both languages: shows the questions of one topic, for one exam post or all,
   written or MCQ or both. The choice is kept in the address, like #networking or #networking/officer/mcq,
   so Back, a reload, a bookmark and the other language all keep it. */
(function () {
  var bn = document.documentElement.lang === "bn", form = document.querySelector(".sift");
  var topic = form.elements.topic, post = form.elements.post, kind = form.elements.kind, line = form.querySelector("[role=status]");
  var other = document.querySelector("a.lang"), otherPage = other.getAttribute("href");
  function all(node, what) { return [].slice.call(node.querySelectorAll(what)); }
  function num(n) { return bn ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(n); }

  /* Take the ids away, or the browser would jump down to the topic and past the choices. */
  var blocks = all(document, ".by-topic").map(function (b, i) {
    var id = b.id; b.removeAttribute("id");
    return { id: id, box: b, option: topic.options[i], name: topic.options[i].text, parts: all(b, "section") };
  });

  function choose(select, value) {
    select.value = value;
    if (select.selectedIndex < 0) select.selectedIndex = 0;
  }
  function address() {
    var end = kind.value ? "/" + (post.value || "all") + "/" + kind.value : post.value ? "/" + post.value : "";
    return "#" + topic.value + end;
  }
  function draw() {
    var want = location.hash.slice(1).split("/");
    choose(topic, want[0]); choose(post, want[1] === "all" ? "" : want[1] || ""); choose(kind, want[2] || "");
    blocks.forEach(function (b) {
      var count = { w: 0, m: 0 };
      b.parts.forEach(function (part) {
        var k = part.dataset.kind, on = !kind.value || kind.value[0] === k;
        all(part, ".qs > li").forEach(function (q) {
          q.hidden = !on || !!post.value && q.dataset.post !== post.value;
          if (!q.hidden) count[k]++;
        });
        part.hidden = !count[k];
      });
      var sum = count.w + count.m;
      b.option.text = b.name + " (" + num(sum) + ")";
      b.box.classList.toggle("on-show", b.id === topic.value);
      if (b.id !== topic.value) return;
      line.textContent = !sum ? (bn ? "এই বাছাইয়ে কোনো প্রশ্ন নেই। অন্য পদ বা ধরন বেছে দেখুন।" : "No questions match. Try another post or type.")
        : bn ? num(sum) + "টি প্রশ্ন: লিখিত " + num(count.w) + "টি, MCQ " + num(count.m) + "টি"
        : sum + (sum === 1 ? " question: " : " questions: ") + count.w + " written, " + count.m + " MCQ";
    });
    other.setAttribute("href", otherPage + address());
    document.dispatchEvent(new Event("csecore-sift"));
  }
  form.addEventListener("change", function () { location.hash = address(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  addEventListener("hashchange", draw);
  form.hidden = false;
  draw();
})();
