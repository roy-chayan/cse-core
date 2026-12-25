"""Builds questions/ and en/questions/ from tools/questions.md and tools/answers/. Run: python3 tools/questions.py"""
import re,html,os,sys
from collections import Counter,defaultdict
H=os.path.dirname(os.path.abspath(__file__))+"/"; R=os.path.dirname(H[:-1])+"/"; T=open(H+"questions.md").read()
bnd=lambda s:str(s).translate(str.maketrans("0123456789","০১২৩৪৫৬৭৮৯"))
MB=dict(January="জানুয়ারি",February="ফেব্রুয়ারি",May="মে",June="জুন",July="জুলাই",October="অক্টোবর",November="নভেম্বর",December="ডিসেম্বর")
MN=list("x"*13); 
for i,m in enumerate("January February March April May June July August September October November December".split(),1): MN[i]=m
# slug, md heading, post, kind, extra papers' Bangla notes in order
P=[("officer-written","Officer (IT): written","Officer (IT)","w",
 ["পুরো প্রশ্নপত্র।","১৪টি আলাদা প্রশ্ন; উৎসে দুটি প্রশ্ন দুবার ছাপা।","পুরো প্রশ্নপত্র।","৭টি প্রশ্ন পাওয়া গেছে।","১৫টির মধ্যে ১৪টি ব্যবহার করা যায়।","পুরো প্রশ্নপত্র।"]),
("officer-mcq","Officer (IT): MCQ","Officer (IT)","m",["৯৯টির মধ্যে ১ থেকে ৬০ নম্বর, অর্থাৎ technical অংশ।","৪০টি technical প্রশ্নের ৩৯টি। উৎসে option দেওয়া নেই, তাই নিজে মনে করে উত্তর দিন।"]),
("senior-officer-written","Senior Officer (IT): written","Senior Officer (IT)","w",
 ["কেবল ৫টি computer-এর প্রশ্ন সবার জন্য খোলা।","পুরো প্রশ্নপত্র। Question bank-এর PDF-এ পদটি Officer (IT), কিন্তু পরীক্ষার official notice (105/2025) অনুযায়ী Senior Officer (IT)।","পুরো প্রশ্নপত্র।","১১টি পরিষ্কার প্রশ্ন; আরও ৪টির শুধু বিষয়ের নাম পাওয়া গেছে।","দুটি উৎসে প্রশ্ন বেশ আলাদা, তাই এখানে দুটি version-ই আছে।","৭টি প্রশ্ন।",None]),
("senior-officer-mcq","Senior Officer (IT): MCQ","Senior Officer (IT)","m",[None,"৪১ থেকে ১০০ নম্বর, অর্থাৎ technical অংশ।"]),
("assistant-programmer-written","Assistant Programmer: written","Assistant Programmer","w",["পুরো প্রশ্নপত্র।","পুরো প্রশ্নপত্র।","পুরো প্রশ্নপত্র।","পুরো প্রশ্নপত্র। আরেকটি উৎসে তারিখ ৩ ফেব্রুয়ারি ২০২৪।","পুরো প্রশ্নপত্র।","লিখিত অংশ।"])]
FLAG={("senior-officer-mcq",0,9):("একাধিক option ঠিক মনে হয়।","More than one option looks correct."),
("senior-officer-mcq",1,42):("উৎসে প্রশ্নটি এলোমেলো ছিল; যা বোঝাতে চেয়েছিল মনে হয়, তা-ই লেখা।","The question was garbled in the source; this is what it seems to mean."),
("senior-officer-mcq",1,46):("কোনো option-ই ঠিক মনে হয় না।","No option looks correct."),
("senior-officer-mcq",1,93):("উৎসে প্রশ্নটি পরিষ্কার ছিল না; যা বোঝাতে চেয়েছিল মনে হয়, তা-ই লেখা।","The question was unclear in the source; this is what it seems to mean."),
("senior-officer-mcq",1,85):("উৎসে loop-এর শেষটা হারিয়ে গেছে; i &lt; n আমাদের অনুমান।","The end of the loop was lost in the source; i &lt; n is our guess."),
("senior-officer-mcq",1,92):("উৎসে ভেতরের loop-এর সীমা হারিয়ে গেছে; ৫ আমাদের অনুমান।","The limit of the inner loop was lost in the source; 5 is our guess."),
("officer-mcq",0,39):("উৎসে তিনটি option হারিয়ে গেছে; A, C আর D আমাদের লেখা।","Three options were lost in the source; A, C and D are ours."),
("senior-officer-mcq",1,94):("কোনো option-ই ঠিক মনে হয় না।","No option looks correct.")}
def inl(s):
    s=html.escape(s,quote=False); s=re.sub(r"`([^`]+)`",r"<code>\1</code>",s)
    return re.sub(r"\*\*([^*]+)\*\*",r"<strong>\1</strong>",s)
def links(s): return re.findall(r"\[([^\]]+)\]\((http[^)]+)\)",s)
ANS={}
for k in(("officer-mcq",0),("officer-mcq",1),("senior-officer-mcq",0),("senior-officer-mcq",1)):
    for l in open(H+"answers/%s-%d.txt"%k):
        n,key,b,e=l.rstrip("\n").split("|"); ANS[k+(int(n),)]=(key,b,e)
missing=[]
used=set()
sys.dont_write_bytecode=True; import written,exam
WR=written.load(); wused=set()
data=[];tot=Counter();top=defaultdict(lambda:[0,0,0])
for slug,head,post,kind,notes in P:
    body=T.split("## "+head+"\n",1)[1]; body=re.split(r"\n## ",body)[0]
    papers=[]
    for k,sec in enumerate(re.split(r"\n### ","\n"+body)[1:]):
        title,rest=sec.split("\n",1); 
        intro,qs=rest.strip().split("\n\n",1); src=links(intro); en=re.sub(r"\s*Source: .*$","",intro).strip()
        items=[]
        if kind=="m" and "**1.**" in qs or "**41.**" in qs:
            for b in re.split(r"(?m)^(?=\*\*\d+\.\*\*)",qs):
                if not b.strip(): continue
                n,b=re.match(r"\*\*(\d+)\.\*\* (.*)\Z",b,re.S).groups()
                opts=re.findall(r"(?m)^- ([A-E])\. (.*)$",b); code=re.findall(r"```\w*\n(.*?)```",b,re.S)
                text=re.sub(r"```.*?```","",b,flags=re.S); text=re.sub(r"(?m)^- [A-E]\. .*$","",text).strip()
                tp=re.match(r"\*\*([^*]+):\*\* (.*)\Z",text,re.S); items.append((int(n),tp[1],tp[2],code,opts))
        else:
            for l in qs.strip().split("\n"):
                n,l=re.match(r"(\d+)\. (.*)$",l).groups(); m=re.match(r"\*\*([^*]+):\*\* (.*)$",l)
                items.append((int(n),m[1] if m else None,m[2] if m else l,[],[]))
        ns=[i[0] for i in items]; assert ns==list(range(ns[0],ns[0]+len(ns))),(slug,title)
        tot[slug]+=len(items)
        if kind=="w":
            for t in {i[1] for i in items}: top[t][1]+=1; top[t][0]+=slug.startswith("officer")
            for i in items: top[i[1]][2]+=1
        date,_,bank=title.partition(", "); d=date.split(); papers.append(dict(when=(int(d[-1]),MN.index(d[1]) if len(d)>1 else 0,int(d[0]) if len(d)>1 else 0),date=date,bank=bank,en=en,bn=notes[k],src=src,items=items))
    assert len(papers)==len(notes),(slug,len(papers)); data.append((slug,post,kind,papers))
print(dict(tot),sum(tot.values()))
PO=len(data[0][3]); PA=sum(len(d[3]) for d in data if d[2]=="w") # written papers: Officer (IT), all posts
rows=re.findall(r"(?m)^\| ([^|]+) \| (\d+) \| (\d+) \| (\d+) \|$",T); bad=[r for r in rows if top[r[0]]!=[int(x) for x in r[1:]]]; print("topic rows",len(rows),"different",bad, [(b[0],top[b[0]]) for b in bad])
def bdate(d):
    p=d.split(); return bnd(d) if len(p)==1 else f"{bnd(p[0])} {MB[p[1]]} {bnd(p[2])}"
def pid(d,seen):
    p=d.split(); i="p-"+(p[0] if len(p)==1 else f"{p[2]}-{MN.index(p[1]):02}-{int(p[0]):02}")
    seen[i]+=1; return i if seen[i]==1 else i+"-"+str(seen[i])
W={"bn":dict(skip="মূল অংশে যান",brand="CSE ভিত্তি",menu="প্রধান মেনু",subj="বিষয়",foot="CSE ভিত্তি · বোঝার জন্য পড়া",h="আগের বছরের প্রশ্ন",w="লিখিত প্রশ্ন",m="MCQ",src="উৎস",look="দেখুন",here="এই পাতায়"),
"en":dict(skip="Skip to the main part",brand="CSE Foundations",menu="Main menu",subj="Subjects",foot="CSE Foundations · Reading to understand",h="Previous Questions",w="written questions",m="MCQ",src="Source",look="View",here="On this page")}
enidx=open(R+"en/ai/index.html").read(); W["en"]["skip"]=re.search(r'class="skip"[^>]*>([^<]+)',enidx)[1]; W["en"]["foot"]=re.search(r'<footer class="wrap">([^<]+)',enidx)[1]
def page(L,slug,title,desc,h1,sub,crumb,main,scripts=()):
    w=W[L]; up="../" if L=="bn" else "../../"; qz="".join(f'<script src="{up}{x}.js"></script>\n' for x in scripts); other=f'../en/questions/{slug}.html' if L=="bn" else f'../../questions/{slug}.html'
    lang=f'<a class="lang" href="{other}" hreflang="en" lang="en">English</a>' if L=="bn" else f'<a class="lang" href="{other}" hreflang="bn" lang="bn">বাংলা</a>'
    return f'''<!doctype html>
<html lang="{L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title} · {w["brand"]}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#2142C7">
<link rel="icon" type="image/svg+xml" href="{up}icon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400..700&family=JetBrains+Mono:wght@400..600&display=swap">
<link rel="stylesheet" href="{up}style.css">
<link rel="stylesheet" href="{up}lesson.css">
<script>
try {{ var t = localStorage.getItem("csecore-theme"); if (t === "dark" || t === "light") document.documentElement.dataset.theme = t; }} catch (e) {{}}
</script>
</head>
<body>
<a class="skip" href="#main">{w["skip"]}</a>
<div class="top">
  <header class="wrap bar">
    <a class="brand" href="../index.html">
      <svg viewBox="0 0 22 22" aria-hidden="true"><path d="M0 15h10v7H0zM12 15h10v7H12zM6 7.500h10v6H6z"/><path class="cap" d="M6 0h10v6H6z"/></svg>
      {w["brand"]}
    </a>
    <nav aria-label="{w["menu"]}">
      <a href="../index.html#subjects-h">{w["subj"]}</a>
      {lang}
      <button type="button" id="theme"></button>
    </nav>
  </header>

  <div class="wrap title">
{crumb}    <h1>{h1}</h1>
    <p>{sub}</p>
  </div>
</div>
{main}
<footer class="wrap">{w["foot"]}</footer>
<script src="{up}theme.js"></script>
{qz}</body>
</html>
'''
LK={"SQL and database":"database/index","Networking":"networking/index","Programming":"programming/index","Software engineering":"software-security/index","Security":"software-security/index","Data structures and algorithms":"data-structures/index","Operating system":"operating-system/index","Architecture":"architecture/index","OOP":"software-security/oop","Web":"networking/http","Data communication":"networking/transmission","Digital logic":"architecture/logic-gate","Cloud and virtualization":"operating-system/virtualization","Discrete maths":"math/index","Electronics":"architecture/electronics","Subnetting":"networking/ip-address","AI":"ai/index","Banking IT":"software-security/blockchain","System administration":"software-security/recovery","Theory of computation":"math/automata","Computer basics and other":"architecture/index"}
# topic -> its name in the address of topics.html
TS={"SQL and database":"sql","Data structures and algorithms":"dsa","Cloud and virtualization":"cloud","Computer basics and other":"other"}
TN=[r[0] for r in rows]+["Computer basics and other"]; tgroup=lambda t:TN[-1] if t in("Computer basics","Other") else t; tid=lambda t:TS.get(t,t.lower().replace(" ","-"))
assert {tgroup(i[1]) for d in data for p in d[3] for i in p["items"]}==set(TN)==set(LK)
SC=lambda bn:f'<p class="score" hidden><span></span><b><button type="button" class="restart">{"শুরু থেকে" if bn else "Restart"}</button><button type="button" class="show"></button></b></p>\n'
for L in("bn","en"):
    w=W[L]; bn=L=="bn"; out=R+("" if bn else "en/")+"questions/"; os.makedirs(out,exist_ok=True); num=bnd if bn else str; lis=[]; by=defaultdict(lambda:dict(w=[],m=[])); drill=[] # topic -> its questions; MCQs for practice.html
    for slug,post,kind,papers in data:
        kindname=w["w"] if kind=="w" else w["m"]; name=f"{post}: {kindname}"; n=sum(len(p["items"]) for p in papers); seen=Counter(); toc=[];secs=[]
        for k,p in enumerate(papers):
            i=pid(p["date"],seen); d=bdate(p["date"]) if bn else p["date"]; toc.append(f'  <a href="#{i}">{d}</a>')
            bank=p["bank"] or post; note=p["bn"] if bn else p["en"]; s=", ".join(f'<a href="{html.escape(u)}">{html.escape(t)}</a>' for t,u in p["src"])
            q=[]
            for no,topic,text,code,opts in p["items"]:
                A=ANS.get((slug,k,no)); used.add((slug,k,no)) if A else None
                at=f' data-a="{A[0]}"' if A and opts else ""; h=f"<p>{inl(text)}</p>"
                for c in code: h+=f'<pre tabindex="0"><code>{html.escape(c.rstrip(),quote=False)}</code></pre>'
                if opts: h+='\n      <ol class="opts">'+"".join(f'<li><button type="button">{inl(o)}</button></li>' for _,o in opts)+"</ol>"
                if opts: assert [o[0] for o in opts]==list("ABCDE")[:len(opts)] or no==39,(slug,no,opts)
                if (slug,k,no) in FLAG: h+=f'<p class="flag" lang="{L}">{FLAG[slug,k,no][0 if bn else 1]}</p>'
                if A:
                    why=html.escape(A[1 if bn else 2],quote=False)
                    if opts: h+=f'<p class="why" lang="{L}" hidden><strong></strong> {why}</p>'
                    else: h+=f'<details lang="{L}"><summary>{"উত্তর দেখুন" if bn else "Show the answer"}</summary><p>{why}</p></details>'
                wk=(slug,k,no)
                if wk in WR:
                    wused.add(wk); h+=f'\n      <details lang="en"><summary lang="{L}">{"উত্তর দেখুন" if bn else "Show the answer"}</summary>{written.render(WR[wk],L)}</details>'
                elif kind=="w" and L=="en": missing.append(wk)
                q.append(f"    <li{at}>"+(f"<small>{topic}</small>" if kind=="w" else "")+h+"</li>")
                rest=f'<small lang="{L}"><a href="{slug}.html#{i}">{post}, {d}</a>, {"প্রশ্ন "+num(no) if bn else f"question {no}"}</small>{h}</li>'
                by[tgroup(topic)][kind].append((p["when"],f'    <li{at} data-post="{slug.rsplit("-",1)[0]}">{rest}'))
                if opts and len(A[0])==1: drill.append((tgroup(topic),f'    <li{at} data-q="{slug[0]}{i[1:]}-{no}" data-topic="{tid(tgroup(topic))}">{rest}'))
            st=p["items"][0][0]; sc="  "+SC(bn) if kind=="m" or any((slug,k,i[0]) in WR for i in p["items"]) else ""
            secs.append(f'<section id="{i}">\n  <h2>{d}</h2>\n  <p class="paper"><strong>{html.escape(bank)}</strong>{" · " if note else ""}{html.escape(note or "",quote=False)} {w["src"]}: {s}</p>\n{sc}  <ol class="qs"{"" if st==1 else f" start={chr(34)}{st}{chr(34)}"}{" lang="+chr(34)+"en"+chr(34) if bn else ""}>\n'+"\n".join(q)+"\n  </ol>\n</section>\n")
        if bn: sub=f"{num(len(papers))}টি পরীক্ষার {num(n)}টি প্রশ্ন, নতুনটি আগে। "+("প্রশ্নগুলো ছোট করে, নিজের ভাষায় লেখা।" if kind=="w" else "প্রশ্নগুলো নিজের ভাষায় লেখা।")+(" উত্তরগুলো English-এ: প্রশ্নের নিচে “উত্তর দেখুন” চাপুন, অথবা “সব উত্তর দেখুন”। প্রশ্ন বা উত্তর কোনোটিই official নয়, তাই ভুল থাকতে পারে।" if kind=="w" else " Option-এ চাপ দিয়ে নিজেকে যাচাই করুন, অথবা “সব উত্তর দেখুন” চাপুন। প্রশ্ন বা উত্তর কোনোটিই official নয়।")
        else: sub=f"{n} questions from {len(papers)} exams, newest first. "+("They are shortened and reworded." if kind=="w" else "They are in our own words.")+(" Press “Show the answer” under a question, or “Show all answers”. Neither the questions nor the answers are official, so there may be mistakes." if kind=="w" else " Press an option to test yourself, or press “Show all answers”. Neither the questions nor the answers are official.")
        main=f'\n<div class="wrap page">\n<nav class="toc" aria-label="{w["here"]}">\n'+"\n".join(toc)+'\n</nav>\n<main id="main" class="prose">\n\n'+"\n".join(secs)+"\n</main>\n</div>\n"
        open(out+slug+".html","w").write(page(L,slug,name,(f"{name}, {num(len(papers))}টি পরীক্ষা থেকে।" if bn else f"{name}, from {len(papers)} exams."),name,sub,f'    <p class="crumb"><a href="index.html">{w["h"]}</a></p>\n',main,["quiz"]))
        ab=f"{num(len(papers))}টি পরীক্ষা, {num(n)}টি প্রশ্ন" if bn else f"{len(papers)} exams, {n} questions"
        lis.append(f'    <li class="ready"><h2><a href="{slug}.html">{name}</a></h2><p>{ab}</p><span>{w["look"]}</span></li>')
    # topics.html: every question again, sorted by topic; topics.js shows one topic at a time
    N=sum(tot.values()); tname="বিষয় ধরে প্রশ্ন" if bn else "Questions by topic"; blk=[]; H3=dict(w="লিখিত প্রশ্ন" if bn else "Written questions",m="MCQ")
    for t in TN:
        part=""
        for kd in "wm":
            x=[e[1] for e in sorted(by[t][kd],key=lambda e:e[0],reverse=True)]
            if x: part+=f'<section id="{tid(t)}-{kd}" data-kind="{kd}">\n  <h3>{H3[kd]}</h3>\n  {SC(bn)}  <ol class="qs"{" lang="+chr(34)+"en"+chr(34) if bn else ""}>\n'+"\n".join(x)+"\n  </ol>\n</section>\n"
        les=f'<a href="../{LK[t]}.html">{written.title(LK[t],L)}</a>'
        blk.append(f'<div class="by-topic" id="{tid(t)}">\n<h2>{t}</h2>\n<p class="paper">{"পড়ার পাতা" if bn else "Lesson"}: {les}</p>\n{part}</div>\n')
    assert sum(len(v[k]) for v in by.values() for k in v)==N
    pick=lambda name,label,o,on=None:f'  <label>{label}\n    <select name="{name}">'+"".join(f'<option value="{v}"{" selected" if v==on else ""}>{x}</option>' for v,x in o)+"</select>\n  </label>\n"
    form='<form class="sift" autocomplete="off" hidden>\n'+pick("topic","বিষয়" if bn else "Topic",[(tid(t),t) for t in TN])+pick("post","পদ" if bn else "Post",[("","সব পদ" if bn else "All posts")]+list(dict.fromkeys((d[0].rsplit("-",1)[0],d[1]) for d in data)))+pick("kind","ধরন" if bn else "Type",[("","লিখিত ও MCQ" if bn else "Written and MCQ"),("written",H3["w"]),("mcq","MCQ")])+'  <p role="status"></p>\n</form>\n'
    sub2=f"সব {num(N)}টি প্রশ্ন, বিষয় ধরে সাজানো, নতুনটি আগে। বিষয়গুলো হাতে ভাগ করা। প্রশ্ন বা উত্তর কোনোটিই official নয়, তাই ভুল থাকতে পারে।" if bn else f"All {N} questions, sorted by topic, newest first. We sorted them by hand. Neither the questions nor the answers are official, so there may be mistakes."
    main=f'<main id="main" class="wrap prose">\n{form}<script>document.documentElement.classList.add("one-topic")</script>\n'+"\n".join(blk)+"</main>\n"
    open(out+"topics.html","w").write(page(L,"topics",tname,sub2,tname,sub2,f'    <p class="crumb"><a href="index.html">{w["h"]}</a></p>\n',main,["quiz","topics"]))
    lis.insert(0,f'    <li class="ready"><h2><a href="topics.html">{tname}</a></h2><p>{f"{num(len(TN))}টি বিষয়, সব {num(N)}টি প্রশ্ন" if bn else f"{len(TN)} topics, all {N} questions"}</p><span>{w["look"]}</span></li>')
    # practice.html: a timed test with MCQs picked at random by practice.js
    D=Counter(t for t,_ in drill); M=len(drill); pname="MCQ practice"
    form='<form class="sift" autocomplete="off" hidden>\n'+pick("topic","বিষয়" if bn else "Topic",[("",f"সব বিষয় ({num(M)})" if bn else f"All topics ({M})")]+[(tid(t),f"{t} ({num(D[t])})") for t in TN if D[t]])+pick("many","প্রশ্ন" if bn else "Questions",[(str(x),f"{num(x)}টি" if bn else str(x)) for x in(10,20,40)],"20")+pick("pace","সময়" if bn else "Time",[("60","প্রশ্নপ্রতি ১ মিনিট" if bn else "1 minute each"),("30","প্রশ্নপ্রতি ৩০ সেকেন্ড" if bn else "30 seconds each"),("0","সময় বাঁধা নেই" if bn else "No time limit")])+f'  <p>{"সময় শেষ হলে বা “শেষ করুন” চাপলে ফল আর উত্তর দেখা যাবে।" if bn else "You see the result and the answers when the time is up or when you press “Finish”."}</p>\n  <button type="submit">{"শুরু করুন" if bn else "Start"}</button>\n</form>\n'
    sub3=f"আগের পরীক্ষার {num(M)}টি MCQ থেকে এলোমেলো করে বেছে একটি ছোট পরীক্ষা, ঘড়ি ধরে। প্রশ্ন বা উত্তর কোনোটিই official নয়।" if bn else f"A short timed test with questions picked at random from {M} past MCQs. Neither the questions nor the answers are official."
    main='<main id="main" class="wrap prose">\n'+f'<noscript><p class="paper">{"এই পাতার জন্য JavaScript চালু থাকতে হবে।" if bn else "This page needs JavaScript."} <a href="topics.html">{tname}</a></p></noscript>\n'+form+f'<div class="outcome" tabindex="-1" hidden>\n  <h2></h2>\n  <p></p>\n  <p class="revise"></p>\n  <div><button type="button" class="again-new">{"নতুন practice" if bn else "New practice"}</button><button type="button" class="only-wrong" aria-pressed="false">{"শুধু যেগুলো ঠিক হয়নি" if bn else "Only the ones I missed"}</button></div>\n</div>\n<div class="test-paper" tabindex="-1" hidden>\n<p class="score"><span class="tally"></span><b><span class="time-left" role="timer"></span><button type="button" class="finish">{"শেষ করুন" if bn else "Finish"}</button></b></p>\n<ol class="qs"{" lang="+chr(34)+"en"+chr(34) if bn else ""}>\n'+"\n".join(x for _,x in drill)+"\n</ol>\n</div>\n</main>\n"
    open(out+"practice.html","w").write(page(L,"practice",pname,sub3,pname,sub3,f'    <p class="crumb"><a href="index.html">{w["h"]}</a></p>\n',main,["practice"]))
    lis.insert(1,f'    <li class="ready"><h2><a href="practice.html">{pname}</a></h2><p>{"এলোমেলো প্রশ্ন, ঘড়ি ধরে, শেষে ফল" if bn else "Random questions, a timer, and your result at the end"}</p><span>{w["look"]}</span></li>')
    # exam.html: how the exam works and what to read first; its words are in exam.py
    ename,edesc,etoc,emain=exam.text(L,num,data,WR,[r[0] for r in rows],tid,written.title)
    main=f'\n<div class="wrap page">\n<nav class="toc" aria-label="{w["here"]}">\n{etoc}\n</nav>\n<main id="main" class="prose">\n\n{emain}\n</main>\n</div>\n'
    open(out+"exam.html","w").write(page(L,"exam",ename,edesc,ename,edesc,f'    <p class="crumb"><a href="index.html">{w["h"]}</a></p>\n',main))
    lis.insert(0,f'    <li class="ready"><h2><a href="exam.html">{ename}</a></h2><p>{"নম্বর ভাগ, সময়, আর আগে কী পড়বেন" if bn else "Marks, time, and what to read first"}</p><span>{w["look"]}</span></li>')
    tr="".join(f'\n      <tr><th scope="row"><a href="topics.html#{tid(t)}">{t}</a></th><td>{num(a)}</td><td>{num(b)}</td></tr>' for t,a,b,c in rows)
    if bn: tb=("কোন বিষয় বেশি আসে","লিখিত পরীক্ষার কয়টিতে বিষয়টি এসেছে। হাতে ভাগ করা, তাই মোটামুটি ধারণা হিসেবে নিন। নামে চাপ দিলে ওই বিষয়ের সব প্রশ্ন দেখা যাবে।","বিষয়",f"Officer (IT), {num(PO)}টিতে",f"সব মিলিয়ে, {num(PA)}টিতে"); sub="Bank-এর IT পদের পরীক্ষায় ২০১৯ থেকে ২০২৬ পর্যন্ত যা এসেছে। সব প্রশ্নের উত্তর আছে; লিখিত প্রশ্নের উত্তরগুলো English-এ।"; pr="প্রশ্নগুলো বিভিন্ন question bank-এর website থেকে নেওয়া, অনেক সময় পরীক্ষার পরে মনে করে লেখা। তাই তারিখ বা শব্দে ভুল থাকতে পারে। অঙ্ক, বাংলা, অনুবাদ আর সাধারণ জ্ঞান বাদ দেওয়া হয়েছে।"
    else: tb=("What comes up most","How many of the written papers asked about each topic. Sorted by hand, so take it as a rough guide. Press a name to see all its questions.","Topic",f"Officer (IT), out of {PO}",f"All, out of {PA}"); sub="What the exams for bank IT posts asked, from 2019 to 2026. Every question has an answer."; pr="The questions come from question-bank websites, often written down from memory after the exam, so a date or a word may be wrong. Maths, Bangla, translation and general knowledge are left out."
    main=f'<main id="main" class="wrap">\n  <ol class="lessons">\n'+"\n".join(lis)+f'\n  </ol>\n  <section class="prose often">\n  <h2>{tb[0]}</h2>\n  <p>{tb[1]}</p>\n  <table class="counts">\n    <thead><tr><th scope="col">{tb[2]}</th><th scope="col">{tb[3]}</th><th scope="col">{tb[4]}</th></tr></thead>\n    <tbody>{tr}\n    </tbody>\n  </table>\n  <p>{pr}</p>\n  </section>\n</main>\n'
    open(out+"index.html","w").write(page(L,"index",w["h"],sub,w["h"],sub,"",main))

assert used==set(ANS),set(ANS)-used
assert wused==set(WR),set(WR)-wused
print('written answers',len(wused),'missing',len(missing),missing[:3])
