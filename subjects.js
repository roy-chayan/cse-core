/* Every subject on the site, in learning order. Both home pages are drawn from this list.
   name, about = one text for both languages, or [Bangla, English].
   next: true  = the subject to start with (shown as the large blue tile).
   href        = its page, under the site folder and under en/; leave it out until the subject has a lesson.
   art         = the small line drawing, as SVG shapes on a 96 x 64 canvas.
                 class "f" fills a shape with the highlight colour. */
window.CORE_SUBJECTS = [
  { id: "programming", name: "Programming Basics", about: ["Variable, memory, function ও recursion", "Variables, memory, functions and recursion"], href: "programming/index.html",
    art: '<path d="M2 2h92v60H2zM14 10h68v44H14zM26 18h44v28H26z"/><path class="f" d="M38 26h20v12H38z"/>' },
  { id: "data-structures", name: "Data Structures", about: ["Array, linked list, stack, queue, tree, graph ও hash table", "Array, linked list, stack, queue, tree, graph and hash table"], next: true, href: "data-structures/index.html",
    art: '<path d="M48 10 24 32M48 10l24 22M24 32 12 54M24 32l12 22M72 32 60 54M72 32l12 22"/><g class="n"><circle cx="48" cy="10" r="7"/><circle cx="24" cy="32" r="7"/><circle cx="12" cy="54" r="7"/><circle cx="36" cy="54" r="7"/><circle cx="84" cy="54" r="7"/></g><circle class="f" cx="72" cy="32" r="7"/><circle class="f" cx="60" cy="54" r="7"/>' },
  { id: "algorithms", name: "Algorithms", about: ["Big-O, searching, sorting, greedy ও dynamic programming", "Big-O, searching, sorting, greedy and dynamic programming"], href: "algorithms/index.html",
    art: '<path d="M2 50h12v12H2zM18 42h12v20H18zM34 32h12v30H34zM66 12h12v50H66zM82 2h12v60H82z"/><path class="f" d="M50 22h12v40H50z"/>' },
  { id: "math", name: "Discrete Mathematics", about: ["Logic, set, probability ও automata", "Logic, sets, probability and automata"], href: "math/index.html",
    art: '<path class="f" d="M48 14a22 22 0 0 1 0 36 22 22 0 0 1 0-36z"/><circle cx="35" cy="32" r="22"/><circle cx="61" cy="32" r="22"/><path d="M2 2h92v60H2z"/>' },
  { id: "architecture", name: "Computer Architecture", about: ["Binary, CPU, cache ও memory", "Binary, CPU, cache and memory"], href: "architecture/index.html",
    art: '<g transform="translate(-14 0)"><path d="M26 12h44v40H26zM36 2v10M48 2v10M60 2v10M36 52v10M48 52v10M60 52v10M16 22h10M16 32h10M16 42h10M70 22h10M70 32h10M70 42h10"/><path class="f" d="M39 24h18v16H39z"/></g>' },
  { id: "operating-system", name: "Operating System", about: ["Process, thread, scheduling, deadlock ও paging", "Process, thread, scheduling, deadlock and paging"], href: "operating-system/index.html",
    art: '<path d="M2 6h28v12H2zM62 6h18v12H62zM30 26h16v12H30zM80 26h14v12H80zM2 62h92"/><path class="f" d="M46 46h16v12H46z"/>' },
  { id: "networking", name: "Networking", about: ["OSI ও TCP/IP model, IP address, DNS, HTTP ও routing", "OSI and TCP/IP models, IP address, DNS, HTTP and routing"], href: "networking/index.html",
    art: '<path d="M10 32 36 12M10 32l26 20M36 12h28M36 52h28M64 12l22 20M64 52l22-20M36 12l28 40"/><g class="n"><circle cx="10" cy="32" r="7"/><circle cx="36" cy="52" r="7"/><circle cx="64" cy="12" r="7"/><circle cx="64" cy="52" r="7"/><circle cx="86" cy="32" r="7"/></g><circle class="f" cx="36" cy="12" r="7"/>' },
  { id: "database", name: "Database", about: ["SQL, normalization, index ও transaction", "SQL, normalization, index and transaction"], href: "database/index.html",
    art: '<path class="f" d="M2 32h92v15H2z"/><path d="M2 2h92v60H2zM2 17h92M2 32h92M2 47h92M30 2v60M62 2v60"/>' },
  { id: "software-security", name: ["Software Engineering ও Security", "Software Engineering and Security"], about: ["OOP, design, testing ও encryption", "OOP, design, testing and encryption"], href: "software-security/index.html",
    art: '<g transform="translate(-22 0)"><path d="M34 28V18a14 14 0 0 1 28 0v10M24 28h48v34H24z"/><path class="f" d="M44 38h8v14h-8z"/></g>' },
  { id: "ai", name: "Artificial Intelligence", about: ["Machine learning, neural network, generative AI ও explainable AI", "Machine learning, neural networks, generative AI and explainable AI"], href: "ai/index.html",
    art: '<path d="M14 14l34-6M14 14l34 24M14 50l34-12M14 50l34 8M14 14l34 44M14 50 48 8M48 8l34 24M48 38l34-6M48 58l34-26"/><g class="n"><circle cx="14" cy="14" r="7"/><circle cx="14" cy="50" r="7"/><circle cx="48" cy="8" r="7"/><circle cx="48" cy="34" r="7"/><circle cx="48" cy="57" r="7"/></g><circle class="f" cx="82" cy="32" r="9"/>' }
];
