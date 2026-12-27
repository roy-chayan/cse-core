/* The visual of the Automata lesson: three small machines reading a word of a and b. */

(function () {
  function $(id) { return document.getElementById(id); }
  // Each machine: where the states stand, which accept, the table, the arrows [from, path, label, x, y, letters], and what each state means.
  var LOOP = function (x, y) { return "M" + (x - 14) + " " + (y - 26) + "C" + (x - 34) + " " + (y - 74) + " " + (x + 34) + " " + (y - 74) + " " + (x + 14) + " " + (y - 26); };
  var MACHINES = [
    ["At least two b", [["q0", 80, 110], ["q1", 230, 110], ["q2", 380, 110]], { q2: 1 }, { q0: { a: "q0", b: "q1" }, q1: { a: "q1", b: "q2" }, q2: { a: "q2", b: "q2" } },
      [["q0q0", LOOP(80, 110), "a", 80, 40], ["q0q1", "M110 110H198", "b", 154, 100], ["q1q1", LOOP(230, 110), "a", 230, 40], ["q1q2", "M260 110H348", "b", 304, 100], ["q2q2", LOOP(380, 110), "a, b", 380, 40]],
      { q0: "no b seen", q1: "one b seen", q2: "two are here, nothing more to worry about" }],
    ["Ends with ab", [["q0", 80, 110], ["q1", 230, 110], ["q2", 380, 110]], { q2: 1 }, { q0: { a: "q1", b: "q0" }, q1: { a: "q1", b: "q2" }, q2: { a: "q1", b: "q0" } },
      [["q0q0", LOOP(80, 110), "b", 80, 40], ["q0q1", "M110 110H198", "a", 154, 100], ["q1q1", LOOP(230, 110), "a", 230, 40], ["q1q2", "M259 102H349", "b", 304, 94], ["q2q1", "M350 120H262", "a", 306, 140], ["q2q0", "M368 137C330 190 130 190 92 139", "b", 230, 172]],
      { q0: "ab has not begun", q1: "the last letter is a, now we want b", q2: "we have just got ab" }],
    ["bb after every a", [["q0", 70, 110], ["q1", 200, 60], ["q2", 200, 158], ["dead", 380, 110]], { q0: 1 }, { q0: { a: "q1", b: "q0" }, q1: { a: "dead", b: "q2" }, q2: { a: "dead", b: "q0" }, dead: { a: "dead", b: "dead" } },
      [["q0q0", LOOP(70, 110), "b", 70, 40], ["q0q1", "M98 98L170 70", "a", 126, 76], ["q1q2", "M200 90V126", "b", 214, 114], ["q2q0", "M170 150L100 124", "b", 128, 156], ["q1dead", "M231 66L348 100", "a", 294, 74], ["q2dead", "M231 152L348 120", "a", 294, 150], ["deaddead", LOOP(380, 110), "a, b", 380, 40]],
      { q0: "no b owed", q1: "two b owed", q2: "one b owed", dead: "the rule is broken, and there is no way back" }]
  ], at = 0, load;
  function draw(f) {
    var m = MACHINES[at], tip = '<defs><marker id="step-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0l8 4-8 4z"/></marker></defs>';
    $("machine").innerHTML = tip + m[4].map(function (e) { return '<path class="' + (e[0] === f.edge ? "now" : "") + '" marker-end="url(#step-tip)" d="' + e[1] + '"/><text class="letter" x="' + e[3] + '" y="' + e[4] + '">' + e[2] + "</text>"; }).join("") +
      '<path marker-end="url(#step-tip)" d="M8 ' + m[1][0][2] + "H" + (m[1][0][1] - 32) + '"/>' +
      m[1].map(function (s) { return '<g class="' + (s[0] === f.state ? "now" : "") + '"><circle cx="' + s[1] + '" cy="' + s[2] + '" r="30"/>' + (m[2][s[0]] ? '<circle cx="' + s[1] + '" cy="' + s[2] + '" r="24"/>' : "") + '<text x="' + s[1] + '" y="' + (s[2] + 6) + '">' + s[0] + "</text></g>"; }).join("");
    $("tape").innerHTML = f.word ? Lesson.squares(f.word.split("").map(function (c, i) { return [c, i === f.read - 1 ? "now" : i < f.read ? "seen" : ""]; })) : Lesson.squares([["empty", "lost"]]);
    $("status").textContent = f.text;
    $("opcost").textContent = f.state;
  }
  function start() {
    var word = $("word").value.trim().toLowerCase(), m = MACHINES[at], state = "q0", frames;
    if (/[^ab]/.test(word)) { load([{ word: "", read: 0, state: "q0", text: "Write only a and b." }]); return; }
    frames = [{ word: word, read: 0, state: state, text: "We start in q0. It means: " + m[5].q0 + "." }];
    word.split("").forEach(function (c, i) {
      var next = m[3][state][c];
      frames.push({ word: word, read: i + 1, state: next, edge: state + next, text: c + " is read, from " + state + " to " + next + ". It means: " + m[5][next] + "." });
      state = next;
    });
    frames.push({ word: word, read: word.length + 1, state: state, text: "The text is over, and we are in " + state + ". " + (m[2][state] ? "It has two rings, so accept." : "This is not an accepting state, so reject.") });
    load(frames);
  }
  load = Lesson.stepper(1500, draw);
  $("word").addEventListener("input", start);
  Lesson.tabs("rules", MACHINES.map(function (m) { return m[0]; }), function (i) { at = i; start(); });
})();
