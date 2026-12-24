/* The visuals of the Boot lesson: the chain from the power button to the login, and finding where it stopped. */

/* ---------- the chain ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var STEPS = [["Power button", "CPU জেগে firmware-এর প্রথম নির্দেশটি পড়ল। সেটি RAM-এ নয়, flash chip-এ।", "Firmware"],
    ["POST", "RAM, keyboard, disk আছে কি না যাচাই। সব ঠিক।", "Firmware"],
    ["MBR / GPT", "Boot order ধরে প্রথম disk। তার সূচিপত্র পড়ে bootloader খুঁজে পেল।", "Firmware"],
    ["Bootloader", "Linux-এ GRUB, Windows-এ Boot Manager। কোন system চালাবেন, এখানেই বাছা যায়।", "Bootloader"],
    ["Kernel load", "Kernel disk থেকে RAM-এ উঠল, আর নিজেকে গুছিয়ে নিল।", "Kernel"],
    ["Drivers", "Disk, network, screen: প্রতিটি যন্ত্রের driver চালু হলো।", "Kernel"],
    ["Init ও services", "প্রথম process, Linux-এ systemd। সে বাকি সেবাগুলো চালু করে।", "Init"],
    ["Login", "এবার আপনার পালা।", "আপনি"]];
  var FAULTS = [["সব ঠিক", 8, ""], ["RAM খুলে গেছে", 1, "RAM পাওয়া গেল না। Screen কালো, শুধু beep। পরের কোনো ধাপ শুরুই হলো না।"], ["Disk-এর তার আলগা", 2, "কোনো disk-এ সূচিপত্র নেই। লেখা এল: No boot device।"], ["খারাপ driver update", 5, "নতুন driver kernel-কে ফেলে দিল। নীল screen, আবার restart। Safe mode-এ driver ছাড়া চালিয়ে সরাতে হবে।"]], at = 0;
  var load = Lesson.stepper(1900, function (n) {
    var bad = FAULTS[at][1];
    $("chain").innerHTML = STEPS.map(function (s, i) { return '<li class="' + (i === n ? i === bad ? "broken" : "now" : i < n ? "past" : "") + '">' + s[0] + "</li>"; }).join("");
    $("status").textContent = n < 0 ? "Computer বন্ধ। RAM ফাঁকা।" : n === bad ? FAULTS[at][2] : STEPS[n][1];
    $("opcost").textContent = n < 0 ? "কারও না" : STEPS[n][2];
  });
  Lesson.tabs("faults", FAULTS.map(function (f) { return f[0]; }), function (i) {
    at = i;
    var list = [];
    for (var n = -1; n <= Math.min(7, FAULTS[i][1]); n++) list.push(n);
    load(list);
  });
})();

/* ---------- where it stopped ---------- */
Lesson.quiz("Screen-এ কিছু এসেছে? Logo পেরিয়েছে? কোন ধাপ পর্যন্ত ঠিক ছিল?", "ঠিক।", {
  post: ["POST", "আবার ভাবুন। Screen-এ কি কিছুই এসেছে?"],
  disk: ["MBR / GPT", "আবার ভাবুন। Firmware ঠিকই কথা বলছে, কিন্তু পরেরজনকে খুঁজে পাচ্ছে না।"],
  kernel: ["Kernel ও driver", "আবার ভাবুন। System উঠতে শুরু করেছিল, তারপর পড়ে গেছে।"],
  service: ["Services", "আবার ভাবুন। Login তো হচ্ছে, তাহলে কোন অংশ বাকি?"]
}, [
  ["Power দিলে পাখা ঘোরে, screen কালো, তিনবার beep।", "post", "যন্ত্রাংশ যাচাইয়েই আটকেছে। প্রথমে RAM খুলে আবার বসান।"],
  ["কালো screen-এ সাদা লেখা: No bootable device।", "disk", "POST হয়েছে, নইলে লেখাই আসত না। Boot order, তার আর disk দেখুন।"],
  ["Logo ঘুরতে ঘুরতে নীল screen, তারপর restart, বারবার।", "kernel", "Kernel উঠেছে, পরে কোনো driver-এ পড়েছে। Safe mode-এ শেষ update সরান।"],
  ["Login হচ্ছে, কিন্তু website-টি চলছে না।", "service", "System ঠিক, শুধু web server চালু হয়নি। তার log দেখুন, চালু করুন।"]
]);
