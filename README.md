# CSE ভিত্তি (cse-core)

The core concepts of Computer Science and Engineering, for CSE students.
The lessons are for understanding, so they never mention exams. Past exam questions live apart, in `questions/`. The search box is on every page and finds both, in two tabs.

- **Languages:** Bangla (with English technical terms), and the same site in simple English in `en/`
- **Code examples:** Python, and C or Java where the lesson is about them
- **Subjects (10, 101 lessons):** Programming Basics (11), Data Structures (9), Algorithms (12), Discrete Mathematics (3), Computer Architecture (11), Operating System (12), Networking (15), Database (10), Software Engineering and Security (15), Artificial Intelligence (3)

A static site: nothing to build before opening it. Open `index.html` in a browser to see it.

Every page has two versions: `networking/dns.html` is Bangla, `en/networking/dns.html` is English,
and the button at the top goes from one to the other. When you change a lesson, change both.
Links, numbers and code are the same in the two; only the words differ. `style.css`, `lesson.css`,
`lesson.js`, `theme.js`, `app.js`, `hero.js`, `quiz.js`, `search.js`, `subjects.js` and `icon.svg` are shared, so change those once.

| File | What it does |
|---|---|
| `index.html` | Home page |
| `en/` | The English version, with the same file names as below |
| `subjects.js` | The list of subjects, in learning order |
| `app.js` | Draws the subject tiles |
| `theme.js` | Used by every page: light/dark button, button to the top, the mark in the side menu, and which lessons were read |
| `lesson.css`, `lesson.js` | Look of lesson pages; Python colouring, copy button and helpers for the visuals |
| `data-structures/index.html` | List of Data Structures lessons |
| `data-structures/array.html`, `array.js` | The Array lesson and its visuals |
| `data-structures/linked-list.html`, `linked-list.js` | The Linked List lesson and its visuals |
| `data-structures/stack.html`, `stack.js` | The Stack lesson and its visuals |
| `data-structures/infix-postfix.html`, `infix-postfix.js` | The Infix and Postfix lesson and its visuals |
| `data-structures/queue.html`, `queue.js` | The Queue lesson and its visuals |
| `data-structures/hash-table.html`, `hash-table.js` | The Hash Table lesson and its visuals |
| `data-structures/tree.html`, `tree.js` | The Tree lesson and its visuals |
| `data-structures/heap.html`, `heap.js` | The Heap lesson and its visuals |
| `data-structures/graph.html`, `graph.js` | The Graph lesson and its visuals |
| `algorithms/index.html` | List of Algorithms lessons |
| `algorithms/big-o.html`, `big-o.js` | The Big-O lesson and its visuals |
| `algorithms/searching.html`, `searching.js` | The Searching lesson and its visuals |
| `algorithms/simple-sorting.html`, `simple-sorting.js` | The Simple Sorting lesson and its visuals |
| `algorithms/fast-sorting.html`, `fast-sorting.js` | The Fast Sorting lesson and its visuals |
| `algorithms/more-sorting.html`, `more-sorting.js` | The More Sorting lesson and its visuals |
| `algorithms/greedy.html`, `greedy.js` | The Greedy lesson and its visuals |
| `algorithms/dynamic-programming.html`, `dynamic-programming.js` | The Dynamic Programming lesson and its visuals |
| `algorithms/sequence-dp.html`, `sequence-dp.js` | The Sequence DP lesson and its visuals |
| `algorithms/shortest-path.html`, `shortest-path.js` | The Shortest Path lesson and its visuals |
| `algorithms/minimum-spanning-tree.html`, `minimum-spanning-tree.js` | The Minimum Spanning Tree lesson and its visuals |
| `algorithms/topological-sort.html`, `topological-sort.js` | The Topological Sort lesson and its visuals |
| `algorithms/string-matching.html`, `string-matching.js` | The String Matching lesson and its visuals |
| `operating-system/index.html` | List of Operating System lessons |
| `operating-system/process.html`, `process.js` | The Process lesson and its visuals |
| `operating-system/thread.html`, `thread.js` | The Thread lesson and its visuals |
| `operating-system/cpu-scheduling.html`, `cpu-scheduling.js` | The CPU Scheduling lesson and its visuals |
| `operating-system/synchronization.html`, `synchronization.js` | The Synchronization lesson and its visuals |
| `operating-system/deadlock.html`, `deadlock.js` | The Deadlock lesson and its visuals |
| `operating-system/paging.html`, `paging.js` | The Paging lesson and its visuals |
| `operating-system/file-system.html`, `file-system.js` | The File System lesson and its visuals |
| `operating-system/raid.html`, `raid.js` | The RAID lesson and its visuals |
| `operating-system/kernel.html`, `kernel.js` | The Kernel lesson and its visuals |
| `operating-system/boot.html`, `boot.js` | The Boot lesson and its visuals |
| `operating-system/permission.html`, `permission.js` | The Users and Permissions lesson and its visuals |
| `operating-system/virtualization.html`, `virtualization.js` | The Virtualization and Cloud lesson and its visuals |
| `networking/index.html` | List of Networking lessons |
| `networking/network-model.html`, `network-model.js` | The Network Model lesson and its visuals |
| `networking/topology.html`, `topology.js` | The Network Types and Topology lesson and its visuals |
| `networking/transmission.html`, `transmission.js` | The Transmission lesson and its visuals |
| `networking/error-control.html`, `error-control.js` | The Error Control lesson and its visuals |
| `networking/ip-address.html`, `ip-address.js` | The IP Address lesson and its visuals |
| `networking/devices.html`, `devices.js` | The Hub, Switch and Router lesson and its visuals |
| `networking/routing.html`, `routing.js` | The Routing lesson and its visuals |
| `networking/tcp-udp.html`, `tcp-udp.js` | The TCP and UDP lesson and its visuals |
| `networking/dns.html`, `dns.js` | The DNS lesson and its visuals |
| `networking/http.html`, `http.js` | The HTTP lesson and its visuals |
| `networking/web-page.html`, `web-page.js` | The How a Web Page Is Built lesson and its visuals |
| `networking/cookie-cache.html`, `cookie-cache.js` | The Cookie and Web Cache lesson and its visuals |
| `networking/https.html`, `https.js` | The HTTPS lesson and its visuals |
| `networking/email-ssh.html`, `email-ssh.js` | The Email, Files and Remote Login lesson and its visuals |
| `networking/firewall-proxy.html`, `firewall-proxy.js` | The Firewall and Proxy lesson and its visuals |
| `database/index.html` | List of Database lessons |
| `database/table-and-key.html`, `table-and-key.js` | The Table and Key lesson and its visuals |
| `database/sql.html`, `sql.js` | The SQL lesson and its visuals |
| `database/commands.html`, `commands.js` | The SQL Commands and Data Types lesson and its visuals |
| `database/join.html`, `join.js` | The JOIN lesson and its visuals |
| `database/er-diagram.html`, `er-diagram.js` | The ER Diagram lesson and its visuals |
| `database/normalization.html`, `normalization.js` | The Normalization lesson and its visuals |
| `database/indexing.html`, `indexing.js` | The Index lesson and its visuals |
| `database/transaction.html`, `transaction.js` | The Transaction lesson and its visuals |
| `database/scaling.html`, `scaling.js` | The Scaling lesson and its visuals |
| `database/warehouse.html`, `warehouse.js` | The NoSQL and Data Warehouse lesson and its visuals |
| `architecture/index.html` | List of Computer Architecture lessons |
| `architecture/binary.html`, `binary.js` | The Binary lesson and its visuals |
| `architecture/electronics.html`, `electronics.js` | The Diode and DAC lesson and its visuals |
| `architecture/logic-gate.html`, `logic-gate.js` | The Logic Gate lesson and its visuals |
| `architecture/k-map.html`, `k-map.js` | The K-map and Multiplexer lesson and its visuals |
| `architecture/cpu.html`, `cpu.js` | The CPU lesson and its visuals |
| `architecture/assembly.html`, `assembly.js` | The Assembly lesson and its visuals |
| `architecture/processor-types.html`, `processor-types.js` | The Processor Types and Addressing Modes lesson and its visuals |
| `architecture/pipeline.html`, `pipeline.js` | The Pipeline lesson and its visuals |
| `architecture/cache.html`, `cache.js` | The Cache lesson and its visuals |
| `architecture/storage.html`, `storage.js` | The Memory Chips and Storage lesson and its visuals |
| `architecture/multicore.html`, `multicore.js` | The Multicore lesson and its visuals |
| `programming/index.html` | List of Programming Basics lessons |
| `programming/variable.html`, `variable.js` | The Variable lesson and its visuals |
| `programming/condition.html`, `condition.js` | The Condition lesson and its visuals |
| `programming/loop.html`, `loop.js` | The Loop lesson and its visuals |
| `programming/flowchart.html`, `flowchart.js` | The Flowchart lesson and its visuals |
| `programming/function.html`, `function.js` | The Function lesson and its visuals |
| `programming/number-programs.html`, `number-programs.js` | The Small Programs lesson and its visuals |
| `programming/memory.html`, `memory.js` | The Memory lesson and its visuals |
| `programming/recursion.html`, `recursion.js` | The Recursion lesson and its visuals |
| `programming/debugging.html`, `debugging.js` | The Error and Debugging lesson and its visuals |
| `programming/compiler.html`, `compiler.js` | The Compiler and Interpreter lesson and its visuals |
| `programming/c-java.html`, `c-java.js` | The Reading C and Java lesson and its visuals |
| `software-security/index.html` | List of Software Engineering and Security lessons |
| `software-security/oop.html`, `oop.js` | The OOP lesson and its visuals |
| `software-security/sdlc.html`, `sdlc.js` | The SDLC lesson and its visuals |
| `software-security/use-case.html`, `use-case.js` | The Use-case Diagram lesson and its visuals |
| `software-security/class-diagram.html`, `class-diagram.js` | The Class Diagram lesson and its visuals |
| `software-security/design.html`, `design.js` | The Software Design lesson and its visuals |
| `software-security/git.html`, `git.js` | The Git lesson and its visuals |
| `software-security/testing.html`, `testing.js` | The Testing lesson and its visuals |
| `software-security/quality.html`, `quality.js` | The Software Quality and Estimation lesson and its visuals |
| `software-security/security-basics.html`, `security-basics.js` | The Security Basics lesson and its visuals |
| `software-security/password.html`, `password.js` | The Password and Hashing lesson and its visuals |
| `software-security/encryption.html`, `encryption.js` | The Encryption lesson and its visuals |
| `software-security/web-security.html`, `web-security.js` | The Web Security lesson and its visuals |
| `software-security/hijack.html`, `hijack.js` | The Man in the Middle and Session Hijacking lesson and its visuals |
| `software-security/recovery.html`, `recovery.js` | The Backup and Disaster Recovery lesson and its visuals |
| `software-security/blockchain.html`, `blockchain.js` | The Blockchain and Digital Banking lesson and its visuals |
| `math/index.html` | List of Discrete Mathematics lessons |
| `math/logic-set.html`, `logic-set.js` | The Logic and Sets lesson and its visuals |
| `math/probability.html`, `probability.js` | The Probability lesson and its visuals |
| `math/automata.html`, `automata.js` | The Automata lesson and its visuals |
| `ai/index.html` | List of Artificial Intelligence lessons |
| `ai/machine-learning.html`, `machine-learning.js` | The Machine Learning lesson and its visuals |
| `ai/deep-learning.html`, `deep-learning.js` | The Deep Learning and Generative AI lesson and its visuals |
| `ai/agents.html`, `agents.js` | The NLP, RAG and AI Agents lesson and its visuals |
| `questions/index.html` | List of the previous-question pages, and which topics come up most |
| `questions/exam.html` | How the exam works: marks, time, what is not known, and what to read first |
| `questions/topics.html` | All the questions sorted by topic, with a choice of topic, post and type |
| `questions/practice.html` | A timed MCQ test: mixed questions, one whole paper, or the ones missed before |
| `questions/writing.html` | Written questions one at a time against the clock; the reader writes on paper and checks it |
| `questions/officer-written.html`, `officer-mcq.html` | Officer (IT) questions |
| `questions/senior-officer-written.html`, `senior-officer-mcq.html` | Senior Officer (IT) questions |
| `questions/assistant-programmer-written.html`, `assistant-programmer-mcq.html` | Assistant Programmer questions |
| `questions/assistant-engineer-written.html`, `assistant-engineer-mcq.html` | Assistant Engineer (IT) questions |
| `search.js` | The search box on every page |
| `search-bn.js`, `search-en.js` | The lesson words it looks through, made by `tools/search.py` |
| `search-bangla.js` | Technical words in Bangla letters, so that “ডেডলক” finds deadlock. Edit it by hand |
| `search-questions.js` | The past questions it looks through, made by `tools/questions.py` |
| `quiz.js` | Shows right or wrong, the reason and the score on the MCQ pages, and keeps the picks after a reload |
| `topics.js` | Shows one topic at a time on the questions-by-topic page |
| `practice.js` | Picks the questions, runs the clock and shows the result on the practice page |
| `writing.js` | Shows the questions, the clock, the checklist and the result on the written practice page |
| `tools/questions.py`, `written.py`, `exam.py` | Build the pages in `questions/` and `en/questions/` |
| `tools/search.py` | Makes the word lists of the search box from the lessons |
| `tools/preview.py`, `preview/` | The tags and pictures a link shows when it is shared, the language tags for search engines, and `sitemap.xml`. The two tools above run it |
| `tools/questions.md`, `answers/` | The questions and answers those pages are built from |
| `hero.js` | The moving data structures at the top |
| `404.html` | Shown at any wrong address, in Bangla or English, with a search for the words in that address |
| `icon.svg` | Browser tab icon |
| `style.css` | Styles for every page |

The questions come from question-bank sites, are written here in our own words, and are not official papers. The answers and reasons are our own, not official. The written answers are in English on both versions of the site; the Bangla pages translate the MCQ reasons only.

After changing a lesson, run `python3 tools/search.py`, or the search box will not know the new words. It also gives the page its link preview and language tags, and adds it to the sitemap. If the site moves to another address, change `SITE` in `tools/preview.py` and the `/cse-core/` paths in `404.html`.

Do not edit the question pages by hand. Change the files in `tools/`, then run `python3 tools/questions.py` to build all 26 pages again. It needs only Python.

- `tools/exam.py` has the words, marks and official notices of `exam.html`. Its reading order is counted from the questions. When a new notice comes out, check the marks and change the date in `CHECKED`.
- `tools/questions.md` has the questions. Each one starts with its topic, like `**Networking:**`, and the topic decides where it goes on `topics.html`.
- Under each paper's date, write how it was copied, just before `Source:`. `Copy: typed.` means someone typed it out, `Copy: photo 1-10.` means those questions were checked with a photo of the real paper, and `Copy: unknown.` means nobody could tell. The build stops if it is missing.
- If a written question needs a table, code or picture that the source did not have, add it to `NEEDS` in `tools/questions.py`, so that `writing.html` leaves it out.
- `tools/answers/*-mcq-*.txt` has one line for each question: number, right letters, reason in Bangla, reason in English, with `|` between them.
- `tools/answers/mcq-lessons.txt` names the lesson that teaches each MCQ, or `-` when no lesson does.
- `tools/answers/*-written-*.txt` has the written answers. `=== 5 networking/http` starts question 5 and names its lesson (or several, with spaces between), `%e` starts text and `%c` starts code. `=== 3 = officer-written:1:1` uses the answer of another question: page, paper (counted from 0), question.

If this is published on the same GitHub Pages address as the other sites, they share
browser storage, so start every localStorage and cache name with `csecore-`.
Reading marks, MCQ picks, the last practices, missed MCQs and which written questions went well are kept only in the reader's own browser.
