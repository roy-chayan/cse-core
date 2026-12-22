/* The light/dark button in the top bar. Used by every page. */
(function () {
  var root = document.documentElement, button = document.getElementById("theme");
  var system = matchMedia("(prefers-color-scheme: dark)");
  function isDark() { return root.dataset.theme ? root.dataset.theme === "dark" : system.matches; }
  function label() { button.textContent = isDark() ? "আলো" : "অন্ধকার"; }
  button.addEventListener("click", function () {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("csecore-theme", root.dataset.theme); } catch (e) {}
    label();
  });
  system.addEventListener("change", label);
  label();
})();
