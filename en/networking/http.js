/* The three visuals of the HTTP lesson: a small server to talk to, what the status codes mean, and one question asked in SOAP and in REST. */

/* ---------- a small server ---------- */
(function () {
  var CALLS = [["GET", "/notes"], ["GET", "/notes/1"], ["POST", "/notes", "pen"], ["PUT", "/notes/1", "tea"], ["DELETE", "/notes/1"], ["GET", "/nai"]];
  var REASONS = { 200: "OK", 201: "Created", 204: "No Content", 404: "Not Found" };
  var notes, nextId;
  function $(id) { return document.getElementById(id); }
  $("calls").innerHTML = CALLS.map(function (c, i) { return '<button type="button" data-v="' + i + '">' + c[0] + " " + c[1] + "</button>"; }).join("");

  // Works like a real server: gives back [status, body, extra header, what happened].
  function answer(method, path, text) {
    if (path === "/notes" && method === "GET") return [200, notes, "", "You asked for all the notes and got them. Nothing changed on the server."];
    if (path === "/notes" && method === "POST") {
      var made = { id: nextId++, text: text };
      notes.push(made);
      return [201, made, "Location: /notes/" + made.id, "A new note was made, number " + made.id + ". Press again and another will be made!"];
    }
    var note = notes.filter(function (n) { return "/notes/" + n.id === path; })[0];
    if (!note) return [404, { error: "not found" }, "", method === "DELETE" ? "404, because it was deleted before. But the server is in the same state." : "The server is fine, but there is nothing called " + path + "."];
    if (method === "GET") return [200, note, "", "You asked for one note and got it."];
    if (method === "PUT") {
      var same = note.text === text;
      note.text = text;
      return [200, note, "", same ? "The same PUT again, and the note is just as it was." : "Note 1 is now “" + text + "”. Press again and the result will be the same."];
    }
    notes.splice(notes.indexOf(note), 1);
    return [204, null, "", "Deleted. 204 means it is done and there is nothing to show."];
  }
  function write(id, first, lines, body) {
    var text = "";
    if (body !== null) {
      text = JSON.stringify(body);
      lines = lines.concat("Content-Type: application/json", "Content-Length: " + new TextEncoder().encode(text).length);
    }
    var em = document.createElement("em");
    em.textContent = first;
    $(id).textContent = "";
    $(id).append(em, "\n" + lines.join("\n") + (text ? "\n\n" + text : ""));
  }
  function send(i) {
    var c = CALLS[i], got = answer(c[0], c[1], c[2]);
    write("request", c[0] + " " + c[1] + " HTTP/1.1", ["Host: example.com"], c[2] ? { text: c[2] } : null);
    write("response", "HTTP/1.1 " + got[0] + " " + REASONS[got[0]], got[2] ? [got[2]] : [], got[1]);
    document.querySelectorAll("#calls button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === i); });
    $("status").textContent = got[3];
    $("opcost").textContent = notes.length;
  }
  function start() {
    notes = [{ id: 1, text: "milk" }, { id: 2, text: "book" }];
    nextId = 3;
    send(0);
  }
  $("calls").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) send(Number(b.dataset.v));
  });
  $("reset").addEventListener("click", start);
  start();
})();

/* ---------- status codes ---------- */
(function () {
  var FAMILIES = [["2xx", "It is done"], ["3xx", "Look somewhere else"], ["4xx", "A mistake in the request"], ["5xx", "A mistake in the server"]];
  var CODES = {
    200: "OK: here is what you asked for.",
    201: "Created: the new thing has been made.",
    301: "Moved Permanently: the address has changed for good, the new one is in the Location header. The browser goes there by itself.",
    304: "Not Modified: the copy you have is still good, so it was not sent again.",
    400: "Bad Request: nobody can tell what you want, the text is wrong.",
    401: "Unauthorized: prove who you are first. That is, log in.",
    403: "Forbidden: we know you, but you are not allowed in here.",
    404: "Not Found: there is nothing at this address.",
    429: "Too Many Requests: not so often, wait a little and come back.",
    500: "Internal Server Error: the server’s code broke down. There is nothing you can do.",
    503: "Service Unavailable: the server cannot manage now, perhaps it is too busy. Try later."
  };
  function $(id) { return document.getElementById(id); }
  $("codes").innerHTML = Object.keys(CODES).map(function (c) { return '<button type="button">' + c + "</button>"; }).join("");
  function draw(code) {
    $("families").innerHTML = FAMILIES.map(function (f) {
      var here = f[0][0] === code[0];
      return '<p class="' + (here ? "now" : "") + '"><b>' + f[0] + "</b><span>" + f[1] + "</span><b>" + (here ? code : "") + "</b></p>";
    }).join("");
    document.querySelectorAll("#codes button").forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === code); });
    $("verdict").textContent = code + " " + CODES[code];
  }
  $("codes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(b.textContent);
  });
  draw("404");
})();

/* ---------- soap and rest ---------- */
(function () {
  var STYLES = ["SOAP", "REST"], WISHES = ["Balance of account 1024", "Account 9999, which does not exist"], style = 0, wish = 0;
  function $(id) { return document.getElementById(id); }
  function envelope(lines) {
    return ['<?xml version="1.0" encoding="utf-8"?>', '<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">', "  <soap:Body>"]
      .concat(lines.map(function (l) { return "    " + l; }), "  </soap:Body>", "</soap:Envelope>").join("\n");
  }
  function size(text) { return new TextEncoder().encode(text).length; }
  function write(id, lines, type, body) {
    var em = document.createElement("em");
    em.textContent = lines[0];
    if (body) lines = lines.concat("Content-Type: " + type, "Content-Length: " + size(body));
    $(id).textContent = "";
    $(id).append(em, "\n" + lines.slice(1).join("\n") + (body ? "\n\n" + body : ""));
  }
  function draw() {
    var ok = wish === 0, number = ok ? 1024 : 9999, asked, answer;
    if (style === 0) {
      asked = envelope(['<GetBalance xmlns="http://bank.example/">', "  <Account>" + number + "</Account>", "</GetBalance>"]);
      answer = envelope(ok ? ['<GetBalanceResponse xmlns="http://bank.example/">', "  <Balance>500</Balance>", "</GetBalanceResponse>"]
        : ["<soap:Fault>", "  <faultcode>soap:Client</faultcode>", "  <faultstring>Account not found</faultstring>", "</soap:Fault>"]);
      write("sent", ["POST /bank HTTP/1.1", "Host: bank.example", 'SOAPAction: "http://bank.example/GetBalance"'], "text/xml; charset=utf-8", asked);
      write("got", [ok ? "HTTP/1.1 200 OK" : "HTTP/1.1 500 Internal Server Error"], "text/xml; charset=utf-8", answer);
    } else {
      asked = "";
      answer = ok ? '{"account":1024,"balance":500}' : '{"error":"account not found"}';
      write("sent", ["GET /accounts/" + number + " HTTP/1.1", "Host: bank.example", "Accept: application/json"]);
      write("got", [ok ? "HTTP/1.1 200 OK" : "HTTP/1.1 404 Not Found"], "application/json", answer);
    }
    $("apisays").textContent = style === 0
      ? ok ? "The name of the job, GetBalance, is inside the envelope. You cannot tell from the URL what was asked." : "The error is in the Fault. By the rules of SOAP 1.1 the status is always 500 with a Fault, whoever is to blame."
      : ok ? "It is all in the first line: GET means I want it, and the URL says which account. The request did not even need a body." : "Nothing new to learn, HTTP’s familiar 404 is enough.";
    $("apisize").textContent = size(asked) + size(answer) + " bytes";
    [["styles", style], ["wishes", wish]].forEach(function (g) {
      [].forEach.call($(g[0]).children, function (b, i) { b.setAttribute("aria-pressed", i === g[1]); });
    });
  }
  function buttons(id, list, pick) {
    $(id).innerHTML = list.map(function (x) { return '<button type="button">' + x + "</button>"; }).join("");
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { pick([].indexOf.call($(id).children, b)); draw(); }
    });
  }
  buttons("styles", STYLES, function (i) { style = i; });
  buttons("wishes", WISHES, function (i) { wish = i; });
  draw();
})();
