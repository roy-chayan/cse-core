/* Home page in both languages: draws the subject tiles from subjects.js. A subject with an href becomes a link. */
var english = document.documentElement.lang === "en";
function inPageLanguage(text) { return Array.isArray(text) ? text[english ? 1 : 0] : text; }
document.getElementById("subjects").innerHTML = window.CORE_SUBJECTS.map(function (s) {
  var title = inPageLanguage(s.name), name = s.href ? '<a href="' + s.href + '">' + title + "</a>" : title;
  return '<li class="' + (s.next ? "next" : "") + '">' +
    '<svg viewBox="-2 -2 100 68" aria-hidden="true">' + s.art + "</svg>" +
    "<div><h3>" + name + "</h3><p>" + inPageLanguage(s.about) + "</p>" +
    (s.href ? '<strong aria-hidden="true">' + (english ? "Start reading" : "পড়া শুরু করুন") + '</strong>' : "") + "</div></li>";
}).join("");
