"""The text of questions/exam.html: how the exams for bank IT posts work and what to read first. tools/questions.py builds the page.
The marks and rules are from the official notices in SRC. Read the newest notice again before changing them, then change CHECKED."""
from collections import Counter,defaultdict
CHECKED=("২৬ ডিসেম্বর ২০২৬","26 December 2026")
BB="https://erecruitment.bb.org.bd/"
SRC=[("256/2026","20260723_bscs_256","Officer (IT), 31 July 2026"),("158/2025","20251217_bscs_158","Officer (IT), 3 January 2026"),
("245/2026","20260716_bscs_245","Senior Officer (IT), 25 July 2026"),("105/2025","20250929_bscs_105","Senior Officer (IT), 17 October 2025"),
("08/2026","20260108_bscs_08","Assistant Programmer, 17 January 2026"),("22/2026","20260115_bscs_22","Assistant Engineer (IT), 24 January 2026"),
("304/2026","20260909_bscs_304_1788949586","Officer (IT), final result"),("260/2026","20260729_bscs_260","New posts, 29 July 2026")]
# part, marks for Officer (IT) and Senior Officer (IT), marks for Assistant Programmer
MCQ=[(("IT","IT"),60,75),(("বাংলা","Bangla"),10,0),(("English","English"),10,0),(("গণিত","Maths"),10,15),(("সাধারণ জ্ঞান","General knowledge"),10,10)]
WRITTEN=[(("IT","IT"),150,150),(("বাংলায় focus writing","Focus writing in Bangla"),10,0),(("English-এ focus writing","Focus writing in English"),10,0),
(("অনুবাদ, দুই দিকে","Translation, both ways"),20,0),(("English","English"),0,30),(("সাধারণ জ্ঞান","General knowledge"),10,0),(("গণিত","Maths"),0,20)]
for part,sums in((MCQ,(100,100)),(WRITTEN,(200,200))): assert tuple(sum(r[k] for r in part) for k in(1,2))==sums
# lessons that no question on the site asks about
LAST=["algorithms/greedy","algorithms/more-sorting","algorithms/sequence-dp","algorithms/string-matching","algorithms/topological-sort"]
SINCE=2024

def order(data,answers,topics):
    """How many written papers since SINCE asked about each topic, and the lessons its written answers point to most."""
    papers=0; asked=Counter(); lessons=defaultdict(Counter)
    for slug,_,kind,ps in data:
        if kind!="w": continue
        for k,p in enumerate(ps):
            new=p["when"][0]>=SINCE; papers+=new
            for t in {i[1] for i in p["items"]}: asked[t]+=new
            for i in p["items"]: lessons[i[1]].update(answers[slug,k,i[0]][1])
    for x in LAST: assert not any(x in c for c in lessons.values()),x
    return papers,[(t,asked[t],[l for l,_ in lessons[t].most_common(4)]) for t in sorted(topics,key=lambda t:-asked[t]) if lessons[t]]

def text(L,num,data,answers,topics,tid,title):
    """Returns the page's name, its short description, the side menu and the main part."""
    bn=L=="bn"; say=lambda b,e:b if bn else e; papers,rank=order(data,answers,topics)
    link=lambda l:f'<a href="../{l}.html">{title(l,L)}</a>'
    note=lambda no:next(f'<a href="{BB}career/{f}.pdf">{num(n)}</a>' for n,f,_ in SRC if n==no)
    def table(name,part):
        rows="".join(f'\n      <tr><th scope="row">{r[0][0 if bn else 1]}</th>'+"".join(f"<td>{num(m) if m else say('নেই','none')}</td>" for m in r[1:])+"</tr>" for r in part)
        return f'  <table class="counts">\n    <thead><tr><th scope="col">{name}</th><th scope="col">Officer (IT), Senior Officer (IT)</th><th scope="col">Assistant Programmer</th></tr></thead>\n    <tbody>{rows}\n    </tbody>\n  </table>\n'
    def group(low,high):
        out=""
        for t,n,ls in rank:
            if low*papers<=n<high*papers:
                out+=f'\n    <li><strong><a href="topics.html#{tid(t)}">{t}</a></strong> ({num(n)}/{num(papers)}): '+", ".join(map(link,ls))+"</li>"
        return f"  <ul>{out}\n  </ul>\n"
    parts=[
    ("marks",say("নম্বর ভাগ","How the marks are split"),
      say(f"  <p>যে পাঁচটি notice আমরা পড়েছি, তাতে পরীক্ষা এক বসাতেই, মোট ৩ ঘণ্টা: আগে ১ ঘণ্টার MCQ, তারপর ২ ঘণ্টার লিখিত। যাঁরা টেকেন, তাঁদের পরে viva হয়।</p>",
          f"  <p>In the five notices we read, the exam is one sitting of 3 hours: a 1-hour MCQ part, then a 2-hour written part. Those who pass are called to a viva later.</p>")+"\n"
      +table(say("MCQ, ১০০ নম্বর","MCQ, 100 marks"),MCQ)+table(say("লিখিত, ২০০ নম্বর","Written, 200 marks"),WRITTEN)
      +say("  <p>Officer (IT) আর Senior Officer (IT)-তে MCQ ১০০টি, প্রতিটি ১ নম্বর। লিখিত অংশে IT-র প্রশ্ন ১৫টি, প্রতিটি ১০ নম্বর। Assistant Programmer-এর notice-এ প্রশ্নের সংখ্যা লেখা নেই, শুধু নম্বর।</p>\n",
           "  <p>For Officer (IT) and Senior Officer (IT) there are 100 MCQs of 1 mark each. The written part has 15 IT questions of 10 marks each. The Assistant Programmer notice gives only the marks, not the number of questions.</p>\n")
      +say("  <p>এই site-এ শুধু IT অংশের পড়া আছে। Officer (IT)-র ৩০০ নম্বরের ৯০ নম্বর IT-র বাইরে, Assistant Programmer-এর ৭৫। সেগুলো আলাদা করে পড়তে হবে।</p>\n",
           "  <p>This site covers only the IT part. For Officer (IT), 90 of the 300 marks are outside IT; for Assistant Programmer, 75. You need to prepare for those somewhere else.</p>\n")),
    ("plan",say("এর মানে কী","What this means for you"),
      "  <ul>\n"+"\n".join(f"    <li>{x}</li>" for x in(
       [f"<strong>লিখিত অংশে বেশি সময় দিন।</strong> চূড়ান্ত তালিকা হয় লিখিত আর viva-র নম্বর দিয়ে, MCQ-র নম্বর সেখানে যোগ হয় না (notice {note('304/2026')})।",
        "<strong>লিখে অভ্যাস করুন।</strong> ২ ঘণ্টায় ২০০ নম্বর, তাই ১০ নম্বরের একটি প্রশ্নে গড়ে ৬ মিনিট। <a href=\"writing.html\">লিখিত practice</a>-এ ঘড়ি ধরে লিখুন।",
        "<strong>MCQ-তে দ্রুত হোন।</strong> ৬০ মিনিটে ১০০টি প্রশ্ন, মানে প্রতিটিতে ৩৬ সেকেন্ড। <a href=\"practice.html\">MCQ practice</a>-এ পুরো একটি প্রশ্নপত্র এই গতিতে দিয়ে দেখুন।",
        "<strong>হাতে হিসাব করুন।</strong> Calculator নেওয়া নিষেধ। Subnet, binary আর scheduling-এর অঙ্ক কাগজে করে অভ্যাস করুন।"] if bn else
       [f"<strong>Give the written part more time.</strong> The final list is made from the written and viva marks. The MCQ marks are not added to it (notice {note('304/2026')}).",
        "<strong>Practise by writing.</strong> 200 marks in 2 hours is about 6 minutes for a 10-mark question. Try it in <a href=\"writing.html\">Written practice</a>.",
        "<strong>Get quick at MCQs.</strong> 100 questions in 60 minutes is 36 seconds each. Try a whole paper at this pace in <a href=\"practice.html\">MCQ practice</a>.",
        "<strong>Work numbers out by hand.</strong> Calculators are not allowed. Practise subnets, binary and scheduling on paper."]))+"\n  </ul>\n"),
    ("first",say("আগে কী পড়বেন","What to read first"),
      say(f"  <p>{num(SINCE)} সাল থেকে এই site-এ {num(papers)}টি লিখিত প্রশ্নপত্র আছে, তিনটি পদ মিলিয়ে। বন্ধনীর সংখ্যাটি বলে, তার কয়টিতে বিষয়টি এসেছে। বিষয়ের পাশে সেই lesson-গুলো, আগের প্রশ্নের উত্তরে যেগুলো সবচেয়ে বেশি লাগে। এটি আমাদের হিসাব, official syllabus নয়।</p>\n",
          f"  <p>This site has {papers} written papers from {SINCE} on, for the three posts together. The number in brackets says how many of them asked about the topic. Next to it are the lessons that the answers to past questions use most. This is our own count, not an official syllabus.</p>\n")
      +f'  <h3>{say("সবার আগে","First")}</h3>\n'+group(.6,2)+f'  <h3>{say("তারপর","Then")}</h3>\n'+group(.3,.6)+f'  <h3>{say("সময় থাকলে","If you have time")}</h3>\n'+group(0,.3)
      +say("  <p>একদম শেষে রাখতে পারেন: ","  <p>You can leave these until the very end: ")+", ".join(map(link,LAST))+say("। এই site-এর কোনো প্রশ্নে এগুলো আসেনি।</p>\n",". No question on this site has asked about them.</p>\n")),
    ("unknown",say("যা জানা যায় না","What is not known"),
      "  <ul>\n"+"\n".join(f"    <li>{x}</li>" for x in(
       [f"<strong>ভুল উত্তরে নম্বর কাটে কি না।</strong> এই তিন পদের যে পাঁচটি notice আমরা পড়েছি, তার কোনোটিতে নম্বর কাটার কথা নেই। তবে কাছাকাছি একটি পদ, Assistant Engineer (IT)-এর notice-এ ({note('22/2026')}) প্রতিটি ভুলে ০.২৫ কাটার কথা লেখা আছে। তাই নিজের notice আর প্রশ্নপত্রের নির্দেশ দেখে নিন।",
        "<strong>কত পেলে পাস।</strong> কোনো official pass mark বা cut mark পাইনি।",
        "<strong>Syllabus।</strong> Notice-এ IT অংশের জন্য শুধু “Subject Related” লেখা, বিষয়ের তালিকা নেই।"] if bn else
       [f"<strong>Whether wrong answers lose marks.</strong> None of the five notices we read for these three posts mentions it. But the notice for a similar post, Assistant Engineer (IT) ({note('22/2026')}), takes off 0.25 for each wrong answer. So check your own notice and the instructions on the question paper.",
        "<strong>The pass mark.</strong> We found no official pass mark or cut mark.",
        "<strong>The syllabus.</strong> For the IT part the notices say only “Subject Related”, with no list of topics."]))+"\n  </ul>\n"),
    ("next",say("পরের পরীক্ষা","The next exam"),
      say(f"  <p>২০২৬ সালের জুলাইয়ের বিজ্ঞপ্তিতে ({note('260/2026')}) Officer (IT) বা MIS and ICT Officer পদ ২৩১টি, Senior Officer (IT) ৩৬টি আর Assistant Programmer ২৮টি। আবেদন শেষ হয়েছে ১ সেপ্টেম্বর ২০২৬। {CHECKED[0]} পর্যন্ত পরীক্ষার তারিখ পাইনি। তারিখ আসবে <a href=\"{BB}\">Bangladesh Bank-এর নিয়োগের site</a>-এ।</p>\n",
          f"  <p>The July 2026 circular ({note('260/2026')}) has 231 posts for Officer (IT) or MIS and ICT Officer, 36 for Senior Officer (IT) and 28 for Assistant Programmer. Applications closed on 1 September 2026. We found no exam date up to {CHECKED[1]}. It will appear on <a href=\"{BB}\">Bangladesh Bank’s recruitment site</a>.</p>\n")),
    ("sources",say("উৎস","Sources"),
      say(f"  <p>সব তথ্য Bankers’ Selection Committee-র notice থেকে, শেষবার দেখা {CHECKED[0]}। নিয়ম বদলাতে পারে, তাই নিজের পরীক্ষার notice-ই শেষ কথা।</p>\n",
          f"  <p>The facts are from notices of the Bankers’ Selection Committee, last checked on {CHECKED[1]}. The rules can change, so the notice for your own exam always comes first.</p>\n")
      +"  <ul>\n"+"\n".join(f'    <li><a href="{BB}career/{f}.pdf">Notice {num(n)}</a>: <span lang="en">{d}</span></li>' for n,f,d in SRC)+"\n  </ul>\n")]
    toc="\n".join(f'  <a href="#{i}">{h}</a>' for i,h,_ in parts)
    main="\n".join(f'<section id="{i}">\n  <h2>{h}</h2>\n{b}</section>\n' for i,h,b in parts)
    return say("পরীক্ষাটা কেমন","How the exam works"),say("Bank-এর Officer (IT), Senior Officer (IT) আর Assistant Programmer পদের পরীক্ষা: নম্বর ভাগ, সময়, আর আগে কী পড়বেন।","The exams for Officer (IT), Senior Officer (IT) and Assistant Programmer in banks: marks, time and what to read first."),toc,main
