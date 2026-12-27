/* The two visuals of the Binary lesson: eight switches that make a number, and a fraction cut to a few bits. */

/* ---------- eight switches ---------- */
(function () {
  var value = 65, before = 65;
  function $(id) { return document.getElementById(id); }
  function signed(v) { return v > 127 ? v - 256 : v; }
  $("byte").innerHTML = [7, 6, 5, 4, 3, 2, 1, 0].map(function (b) {
    return "<div><small>" + (1 << b) + '</small><button type="button" data-bit="' + b + '" aria-label="' + (1 << b) + '-এর bit"></button></div>';
  }).join("");
  function draw(text) {
    document.querySelectorAll("#byte button").forEach(function (b) {
      var bit = 1 << Number(b.dataset.bit), on = value & bit;
      b.textContent = on ? 1 : 0;
      b.setAttribute("aria-pressed", !!on);
      b.classList.toggle("now", (value & bit) !== (before & bit));
    });
    $("plain").textContent = value;
    $("signed").textContent = signed(value);
    $("hex").textContent = "0x" + (value < 16 ? "0" : "") + value.toString(16).toUpperCase();
    $("letter").textContent = value > 32 && value < 127 ? String.fromCharCode(value) : value === 32 ? "ফাঁকা ঘর" : "নেই";
    var parts = [128, 64, 32, 16, 8, 4, 2, 1].filter(function (w) { return value & w; });
    $("status").textContent = text || (parts.length > 1 ? parts.join(" + ") + " = " + value : parts.length ? "শুধু " + value + "-এর ঘরটি জ্বালানো।" : "সব নেভানো, তাই 0।");
  }
  function set(v, text) { before = value; value = v; draw(text); }
  $("byte").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) set(value ^ 1 << Number(b.dataset.bit));
  });
  $("plus").addEventListener("click", function () {
    set(value + 1 & 255, value === 255 ? "255-এর পরে আর ঘর নেই। সব নিভে আবার 0। এর নাম overflow।" :
      value === 127 ? "চিহ্ন ছাড়া 128, কিন্তু চিহ্নসহ পড়লে 127-এর পরেই -128।" : "");
  });
  $("flip").addEventListener("click", function () {
    var old = value;
    set(~value & 255, "সব bit উল্টে গেল। চিহ্নসহ পড়লে " + signed(old) + " হয়েছে " + signed(~old & 255) + "। আর 1 যোগ করলেই ঠিক " + (signed(old) === -128 ? "আগের -128" : -signed(old)) + "।");
  });
  $("presets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) set(Number(b.dataset.v));
  });
  draw();
})();

/* ---------- a fraction in a few bits ---------- */
(function () {
  var VALUES = [0.5, 0.625, 0.1, 0.2], v = 0.1;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var n = Number($("places").value), whole = Math.round(v * Math.pow(2, n)), got = whole / Math.pow(2, n);
    var digits = whole.toString(2);
    while (digits.length < n) digits = "0" + digits;
    $("digits").textContent = "0." + digits;
    $("placesout").textContent = n + " bit";
    $("fraction").textContent = got === v ? "ঠিক " + v + "। কোনো তফাত নেই।" : "দাঁড়াল " + got.toFixed(10) + "। " + v + " থেকে তফাত " + Math.abs(got - v).toFixed(10) + "।";
    document.querySelectorAll("#values button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === v); });
  }
  $("values").innerHTML = VALUES.map(function (x) { return '<button type="button" data-v="' + x + '">' + x + "</button>"; }).join("");
  $("values").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { v = Number(b.dataset.v); draw(); }
  });
  $("places").addEventListener("input", draw);
  draw();
})();
