/* The visuals of the Boot lesson: the chain from the power button to the login, and finding where it stopped. */

/* ---------- the chain ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var STEPS = [["Power button", "The CPU wakes and reads the first instruction of the firmware. That is not in RAM but in a flash chip.", "Firmware"],
    ["POST", "Checks that RAM, keyboard and disk are there. All fine.", "Firmware"],
    ["MBR / GPT", "Follows the boot order to the first disk, reads its table and finds the bootloader.", "Firmware"],
    ["Bootloader", "GRUB on Linux, Boot Manager on Windows. Here you can choose which system to run.", "Bootloader"],
    ["Kernel load", "The kernel comes from disk into RAM and sets itself up.", "Kernel"],
    ["Drivers", "Disk, network, screen: the driver of each device starts.", "Kernel"],
    ["Init and services", "The first process, systemd on Linux. It starts all the other services.", "Init"],
    ["Login", "Now it is your turn.", "You"]];
  var FAULTS = [["All correct", 8, ""], ["RAM came loose", 1, "No RAM found. The screen is black, only beeps. None of the later steps even began."], ["Disk cable is loose", 2, "No disk has a table. The message says: No boot device."], ["A bad driver update", 5, "The new driver brought the kernel down. Blue screen, then restart again. You must start in Safe mode, without the driver, and remove it."]], at = 0;
  var load = Lesson.stepper(1900, function (n) {
    var bad = FAULTS[at][1];
    $("chain").innerHTML = STEPS.map(function (s, i) { return '<li class="' + (i === n ? i === bad ? "broken" : "now" : i < n ? "past" : "") + '">' + s[0] + "</li>"; }).join("");
    $("status").textContent = n < 0 ? "The computer is off. RAM is empty." : n === bad ? FAULTS[at][2] : STEPS[n][1];
    $("opcost").textContent = n < 0 ? "Nobody" : STEPS[n][2];
  });
  Lesson.tabs("faults", FAULTS.map(function (f) { return f[0]; }), function (i) {
    at = i;
    var list = [];
    for (var n = -1; n <= Math.min(7, FAULTS[i][1]); n++) list.push(n);
    load(list);
  });
})();

/* ---------- where it stopped ---------- */
Lesson.quiz("Did anything appear on the screen? Did it get past the logo? Up to which step was it fine?", "Right.", {
  post: ["POST", "Think again. Did anything appear on the screen at all?"],
  disk: ["MBR / GPT", "Think again. The firmware is talking fine, but it cannot find the next one."],
  kernel: ["Kernel and drivers", "Think again. The system had begun to come up, and then it fell."],
  service: ["Services", "Think again. Login works, so which part is left?"]
}, [
  ["Power on: the fan spins, the screen is black, three beeps.", "post", "It is stuck at checking the parts. First take the RAM out and put it back in."],
  ["White text on a black screen: No bootable device.", "disk", "POST was fine, or there would be no text. Check the boot order, the cable and the disk."],
  ["The logo spins, then a blue screen, then a restart, again and again.", "kernel", "The kernel came up, then fell over a driver. Remove the last update in Safe mode."],
  ["Login works, but the website is not running.", "service", "The system is fine, only the web server did not start. Read its log and start it."]
]);
