/* Home page: draws the subject tiles from subjects.js. A subject with an href becomes a link. */
document.getElementById("subjects").innerHTML = window.CORE_SUBJECTS.map(function (s) {
  var name = s.href ? '<a href="' + s.href + '">' + s.name + "</a>" : s.name;
  return '<li class="' + (s.next ? "next" : "") + '">' +
    '<svg viewBox="-2 -2 100 68" aria-hidden="true">' + s.art + "</svg>" +
    "<div><h3>" + name + "</h3><p>" + s.about + "</p>" +
    (s.href ? '<strong aria-hidden="true">পড়া শুরু করুন</strong>' : "") + "</div></li>";
}).join("");
