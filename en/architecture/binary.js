/* The two visuals of the Binary lesson: eight switches that make a number, and a fraction cut to a few bits. */

/* ---------- eight switches ---------- */
(function () {
  var value = 65, before = 65;
  function $(id) { return document.getElementById(id); }
  function signed(v) { return v > 127 ? v - 256 : v; }
  $("byte").innerHTML = [7, 6, 5, 4, 3, 2, 1, 0].map(function (b) {
    return "<div><small>" + (1 << b) + '</small><button type="button" data-bit="' + b + '" aria-label="' + (1 << b) + ' place"></button></div>';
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
    $("letter").textContent = value > 32 && value < 127 ? String.fromCharCode(value) : value === 32 ? "space" : "none";
    var parts = [128, 64, 32, 16, 8, 4, 2, 1].filter(function (w) { return value & w; });
    $("status").textContent = text || (parts.length > 1 ? parts.join(" + ") + " = " + value : parts.length ? "Only the box worth " + value + " is on." : "Everything is off, so 0.");
  }
  function set(v, text) { before = value; value = v; draw(text); }
  $("byte").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) set(value ^ 1 << Number(b.dataset.bit));
  });
  $("plus").addEventListener("click", function () {
    set(value + 1 & 255, value === 255 ? "There is no box after 255. Everything goes off and it is 0 again. This is called overflow." :
      value === 127 ? "Without sign it is 128, but read with sign, 127 is followed by -128." : "");
  });
  $("flip").addEventListener("click", function () {
    var old = value;
    set(~value & 255, "All the bits are flipped. Read with sign, " + signed(old) + " has become " + signed(~old & 255) + ". Add 1 and it is exactly " + (signed(old) === -128 ? "the same -128" : -signed(old)) + ".");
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
    $("fraction").textContent = got === v ? "Exactly " + v + ". No difference." : "It comes to " + got.toFixed(10) + ". " + v + " differs from it by " + Math.abs(got - v).toFixed(10) + ".";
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
