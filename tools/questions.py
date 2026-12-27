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
("officer-mcq","Officer (IT): MCQ","Officer (IT)","m",["৯৯টির মধ্যে ১ থেকে ৬০ নম্বর, অর্থাৎ technical অংশ।","Technical অংশের ৪০টি প্রশ্নের সবগুলো। উৎসে option আছে, উত্তর নেই; উত্তরগুলো আমাদের।"]),
("senior-officer-written","Senior Officer (IT): written","Senior Officer (IT)","w",
 ["পুরো IT অংশ। ১১ থেকে ১৫ নম্বর প্রশ্ন typed copy থেকে।","সবার জন্য খোলা copy-র ১৩টি computer-এর প্রশ্নের সবগুলো। সেখানে ১৩ নম্বর প্রশ্ন নেই, আর ১৫ নম্বরে ১৪ নম্বরটিই আবার এসেছে।","পুরো প্রশ্নপত্র। Question bank-এর PDF-এ পদটি Officer (IT), কিন্তু পরীক্ষার official notice (105/2025) অনুযায়ী Senior Officer (IT)।","পুরো প্রশ্নপত্র।","১১টি পরিষ্কার প্রশ্ন; আরও ৪টির শুধু বিষয়ের নাম পাওয়া গেছে।","দুটি উৎসে প্রশ্ন বেশ আলাদা, তাই এখানে দুটি version-ই আছে।","৭টি প্রশ্ন।",None]),
("senior-officer-mcq","Senior Officer (IT): MCQ","Senior Officer (IT)","m",["Technical অংশের ৬০টি প্রশ্নের প্রথম ১৫টি; বাকি ৪৫টি দেখতে উৎসে login লাগে। উৎসে উত্তর নেই; উত্তরগুলো আমাদের।",None,"৪১ থেকে ১০০ নম্বর, অর্থাৎ technical অংশ। পদ নিয়ে মিল নেই: আরেকটি website এই তারিখের পরীক্ষাকে Officer (IT) বলে, official notice আমরা পাইনি।"]),
("assistant-programmer-written","Assistant Programmer: written","Assistant Programmer","w",["Computer-এর ১৫টি প্রশ্নের সবগুলো।","পুরো প্রশ্নপত্র।","পুরো প্রশ্নপত্র।","পুরো প্রশ্নপত্র।","পুরো প্রশ্নপত্র। আরেকটি উৎসে তারিখ ৩ ফেব্রুয়ারি ২০২৪।","পুরো প্রশ্নপত্র।","লিখিত অংশ।"]),
("assistant-programmer-mcq","Assistant Programmer: MCQ","Assistant Programmer","m",["Technical অংশের ৪১টি প্রশ্নের ৩৬টি; প্রশ্ন করেছে ঢাকা বিশ্ববিদ্যালয়, দিনটি জানা যায়নি। তিনটি প্রশ্নের ছবি উৎসে নেই, আর দুটি একই প্রশ্ন আবার। উৎসে উত্তর নেই; উত্তরগুলো আমাদের।"]),
("assistant-engineer-written","Assistant Engineer (IT): written","Assistant Engineer (IT)","w",["Computer-এর ১৫টি প্রশ্নের সবগুলো।","১১টি প্রশ্ন। উৎস বলছে এর বেশি পায়নি, আর একজন পাঠক বলেছেন কিছু প্রশ্ন বাদ আছে।","Technical ১১টি প্রশ্নের ১০টি; প্রশ্ন করেছে BIBM, Assistant Maintenance Engineer পদের জন্যও একই প্রশ্ন ছিল। একটি বাদ: উৎসে লেখা শুধু “নিচের শব্দগুলোর পার্থক্য লিখুন”, শব্দগুলো নেই।","উৎসের ১৪টি প্রশ্নের সবগুলো। একই প্রশ্নপত্র ছিল তিনটি পদের জন্য: Assistant Engineer (IT), Assistant Hardware Maintenance Engineer আর Senior Officer। আরেকটি copy-তে ১৩টি প্রশ্ন, আর কিছু সংখ্যা আলাদা।"]),
("assistant-engineer-mcq","Assistant Engineer (IT): MCQ","Assistant Engineer (IT)","m",["Technical অংশের ৬০টি প্রশ্নের সবগুলো। একই প্রশ্নপত্র ছিল তিনটি পদের জন্য: Assistant Engineer (IT), Senior Officer (Assistant Hardware Engineer) আর Assistant Hardware Maintenance Engineer। উৎসে উত্তর নেই; উত্তরগুলো আমাদের।"])]
# first letter of a question's id in practice.html and writing.html; saved results use these ids, so never change one
LET={"officer":"o","senior-officer":"s","assistant-programmer":"a","assistant-engineer":"e"}
assert len(set(LET.values()))==len(LET)
FLAG={("officer-mcq",1,22):("সবার আগের ৬৪-bit operating system এখানে নেই; এই চারটির মধ্যে যেটি আগে, সেটিই উত্তর ধরা হয়েছে।","The very first 64-bit operating system is not among these; the answer is the earliest of the four."),
("assistant-engineer-mcq",0,10):("একাধিক option ঠিক মনে হয়।","More than one option looks correct."),
("assistant-engineer-mcq",0,50):("একাধিক option ঠিক মনে হয়।","More than one option looks correct."),
("assistant-programmer-mcq",0,10):("একাধিক option ঠিক মনে হয়।","More than one option looks correct."),
("senior-officer-mcq",1,9):("একাধিক option ঠিক মনে হয়।","More than one option looks correct."),
("senior-officer-mcq",2,42):("উৎসে প্রশ্নটি এলোমেলো ছিল; যা বোঝাতে চেয়েছিল মনে হয়, তা-ই লেখা।","The question was garbled in the source; this is what it seems to mean."),
("senior-officer-mcq",2,46):("কোনো option-ই ঠিক মনে হয় না।","No option looks correct."),
("senior-officer-mcq",2,93):("উৎসে প্রশ্নটি পরিষ্কার ছিল না; যা বোঝাতে চেয়েছিল মনে হয়, তা-ই লেখা।","The question was unclear in the source; this is what it seems to mean."),
("senior-officer-mcq",2,85):("উৎসে loop-এর শেষটা হারিয়ে গেছে; i &lt; n আমাদের অনুমান।","The end of the loop was lost in the source; i &lt; n is our guess."),
("senior-officer-mcq",2,92):("উৎসে ভেতরের loop-এর সীমা হারিয়ে গেছে; ৫ আমাদের অনুমান।","The limit of the inner loop was lost in the source; 5 is our guess."),
("officer-mcq",0,39):("উৎসে তিনটি option হারিয়ে গেছে; A, C আর D আমাদের লেখা।","Three options were lost in the source; A, C and D are ours."),
("senior-officer-mcq",2,94):("কোনো option-ই ঠিক মনে হয় না।","No option looks correct.")}
# written questions that need a table, code or picture the source did not have: nobody can answer them on paper, so writing.html leaves them out
NEEDS={("officer-written","p-2024-10-04"):[15],("officer-written","p-2023-10-14"):[1,6],("officer-written","p-2021-12-11"):[7,11,13,14],
("senior-officer-written","p-2025-10-17"):[1],("senior-officer-written","p-2024-05-17"):[11],("senior-officer-written","p-2022-01-31"):[1,5,7,9,12],("senior-officer-written","p-2020-11-16"):[1,4,5],
("assistant-programmer-written","p-2026-06-27"):[2],("assistant-programmer-written","p-2024-02-09"):[4,5],("assistant-programmer-written","p-2023-02-03"):[1,4,6],("assistant-programmer-written","p-2023-02-03-2"):[1,2],
("assistant-engineer-written","p-2021-12-24"):[12]}
left=set()
def inl(s):
    s=html.escape(s,quote=False); s=re.sub(r"`([^`]+)`",r"<code>\1</code>",s)
    return re.sub(r"\*\*([^*]+)\*\*",r"<strong>\1</strong>",s)
def links(s): return re.findall(r"\[([^\]]+)\]\((http[^)]+)\)",s)
ANS={}
for k in(("officer-mcq",0),("officer-mcq",1),("senior-officer-mcq",0),("senior-officer-mcq",1),("senior-officer-mcq",2),("assistant-programmer-mcq",0),("assistant-engineer-mcq",0)):
    for l in open(H+"answers/%s-%d.txt"%k):
        n,key,b,e=l.rstrip("\n").split("|"); ANS[k+(int(n),)]=(key,b,e)
TEACH={} # MCQ -> its lesson, or "-"
for l in open(H+"answers/mcq-lessons.txt"):
    if l[0]=="=": _,s,k=l.split(); at=(s,int(k))
    elif l[0]!="#":
        les,ns=l.split(":"); assert les=="-" or all(os.path.exists(R+x+les+".html") for x in("","en/")),les
        for n in ns.split(): assert at+(int(n),) not in TEACH,(at,n); TEACH[at+(int(n),)]=les
assert set(TEACH)==set(ANS),set(TEACH)^set(ANS)
missing=[]
used=set()
sys.dont_write_bytecode=True; import written,exam
WR=written.load(); wused=set()
def label(c,bn): # how the questions of a paper reached us; index.html#copies explains the three
    if c=="typed": return "Typed copy"
    if c=="unknown": return "কীভাবে copy করা, জানা নেই" if bn else "Not known how it was copied"
    a,b=c[6:].split("-"); return f"ছবির সঙ্গে মেলানো: প্রশ্ন {bnd(a)} থেকে {bnd(b)}" if bn else f"Checked with a photo: questions {a} to {b}"
data=[];tot=Counter();top=defaultdict(lambda:[0,0,0])
for slug,head,post,kind,notes in P:
    body=T.split("## "+head+"\n",1)[1]; body=re.split(r"\n## ",body)[0]
    papers=[]
    for k,sec in enumerate(re.split(r"\n### ","\n"+body)[1:]):
        title,rest=sec.split("\n",1); 
        intro,qs=rest.strip().split("\n\n",1); src=links(intro); cp=re.search(r"Copy: (typed|photo \d+-\d+|unknown)\. Source: ",intro); assert cp,(slug,title,"say how it was copied: Copy: typed. / photo 1-10. / unknown."); en=re.sub(r"\s*Copy: .*$","",intro).strip()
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
        date,_,bank=title.partition(", "); d=date.split(); papers.append(dict(when=(int(d[-1]),MN.index(d[1]) if len(d)>1 else 0,int(d[0]) if len(d)>1 else 0),date=date,bank=bank,en=en,copy=cp[1],bn=notes[k],src=src,items=items))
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
    w=W[L]; bn=L=="bn"; out=R+("" if bn else "en/")+"questions/"; os.makedirs(out,exist_ok=True); num=bnd if bn else str; lis=[]; by=defaultdict(lambda:dict(w=[],m=[])); drill=[]; pen=[]; sheet=defaultdict(list) # sheet: MCQ paper -> its name, once for each question; topic -> its questions; MCQs for practice.html; written questions for writing.html
    for slug,post,kind,papers in data:
        kindname=w["w"] if kind=="w" else w["m"]; name=f"{post}: {kindname}"; n=sum(len(p["items"]) for p in papers); exams=f"{len(papers)} exam"+"s"*(len(papers)>1); seen=Counter(); toc=[];secs=[]
        for k,p in enumerate(papers):
            i=pid(p["date"],seen); d=bdate(p["date"]) if bn else p["date"]; toc.append(f'  <a href="#{i}">{d}</a>')
            bank=p["bank"] or post; note=p["bn"] if bn else p["en"]; s=", ".join(f'<a href="{html.escape(u)}">{html.escape(t)}</a>' for t,u in p["src"])
            q=[]
            for no,topic,text,code,opts in p["items"]:
                A=ANS.get((slug,k,no)); used.add((slug,k,no)) if A else None
                at=f' data-a="{A[0]}"' if A and opts else ""; h=f"<p>{inl(text)}</p>"
                for c in code: h+=f'<pre tabindex="0"><code>{html.escape(c.rstrip(),quote=False)}</code></pre>'
                if opts: h+='\n      <ol class="opts">'+"".join(f'<li><button type="button">{inl(o)}</button></li>' for _,o in opts)+"</ol>"
                if opts: assert [o[0] for o in opts]==list("ABCDE")[:len(opts)],(slug,no,opts)
                if (slug,k,no) in FLAG: h+=f'<p class="flag" lang="{L}">{FLAG[slug,k,no][0 if bn else 1]}</p>'
                if A:
                    why=html.escape(A[1 if bn else 2],quote=False)
                    les=TEACH[slug,k,no]; read="" if les=="-" else f' <a href="../{les}.html">{"পড়ুন" if bn else "Read"}: {written.title(les,L)}</a>'
                    if opts: h+=f'<p class="why" lang="{L}" hidden><strong></strong> {why}{read}</p>'
                    else: h+=f'<details lang="{L}"><summary>{"উত্তর দেখুন" if bn else "Show the answer"}</summary><p>{why}</p></details>'
                wk=(slug,k,no); where=f'<small lang="{L}"><a href="{slug}.html#{i}">{post}, {d}</a>, {"প্রশ্ন "+num(no) if bn else f"question {no}"}</small>'
                if wk in WR and no in NEEDS.get((slug,i),()): left.add((slug,i,no))
                elif wk in WR: pen.append((tgroup(topic),f'    <li data-q="{LET[slug.rsplit("-",1)[0]]}{i[1:]}-{no}" data-topic="{tid(tgroup(topic))}" data-post="{slug.rsplit("-",1)[0]}">{where}{h}\n      <details lang="en" hidden><summary lang="{L}">{"উত্তর" if bn else "Answer"}</summary>{written.render(WR[wk],L)}</details></li>'))
                if wk in WR:
                    wused.add(wk); h+=f'\n      <details lang="en"><summary lang="{L}">{"উত্তর দেখুন" if bn else "Show the answer"}</summary>{written.render(WR[wk],L)}</details>'
                elif kind=="w" and L=="en": missing.append(wk)
                q.append(f'    <li id="{i}-q{no}"{at}>'+(f"<small>{topic}</small>" if kind=="w" else "")+h+"</li>")
                rest=f'{where}{h}</li>'
                by[tgroup(topic)][kind].append((p["when"],f'    <li{at} data-post="{slug.rsplit("-",1)[0]}">{rest}'))
                if opts and len(A[0])==1: drill.append((tgroup(topic),f'    <li{at} data-q="{LET[slug.rsplit("-",1)[0]]}{i[1:]}-{no}" data-topic="{tid(tgroup(topic))}" data-post="{slug.rsplit("-",1)[0]}">{rest}')); sheet[LET[slug.rsplit("-",1)[0]]+i[1:]].append(f"{post}, {d}")
            st=p["items"][0][0]; sc="  "+SC(bn) if kind=="m" or any((slug,k,i[0]) in WR for i in p["items"]) else ""
            secs.append(f'<section id="{i}">\n  <h2>{d}</h2>\n  <p class="paper"><strong>{html.escape(bank)}</strong> <a class="came-by" href="index.html#copies">{label(p["copy"],bn)}</a> {html.escape(note or "",quote=False)} {w["src"]}: {s}</p>\n{sc}  <ol class="qs"{"" if st==1 else f" start={chr(34)}{st}{chr(34)}"}{" lang="+chr(34)+"en"+chr(34) if bn else ""}>\n'+"\n".join(q)+"\n  </ol>\n</section>\n")
        if bn: sub=f"{num(len(papers))}টি পরীক্ষার {num(n)}টি প্রশ্ন{', নতুনটি আগে' if len(papers)>1 else ''}। "+("প্রশ্নগুলো ছোট করে, নিজের ভাষায় লেখা।" if kind=="w" else "প্রশ্নগুলো নিজের ভাষায় লেখা।")+(" উত্তরগুলো English-এ: প্রশ্নের নিচে “উত্তর দেখুন” চাপুন, অথবা “সব উত্তর দেখুন”। প্রশ্ন বা উত্তর কোনোটিই official নয়, তাই ভুল থাকতে পারে।" if kind=="w" else " Option-এ চাপ দিয়ে নিজেকে যাচাই করুন, অথবা “সব উত্তর দেখুন” চাপুন। প্রশ্ন বা উত্তর কোনোটিই official নয়।")
        else: sub=f"{n} questions from {exams}{', newest first' if len(papers)>1 else ''}. "+("They are shortened and reworded." if kind=="w" else "They are in our own words.")+(" Press “Show the answer” under a question, or “Show all answers”. Neither the questions nor the answers are official, so there may be mistakes." if kind=="w" else " Press an option to test yourself, or press “Show all answers”. Neither the questions nor the answers are official.")
        main=f'\n<div class="wrap page">\n<nav class="toc" aria-label="{w["here"]}">\n'+"\n".join(toc)+'\n</nav>\n<main id="main" class="prose">\n\n'+"\n".join(secs)+"\n</main>\n</div>\n"
        open(out+slug+".html","w").write(page(L,slug,name,(f"{name}, {num(len(papers))}টি পরীক্ষা থেকে।" if bn else f"{name}, from {exams}."),name,sub,f'    <p class="crumb"><a href="index.html">{w["h"]}</a></p>\n',main,["quiz"]))
        ab=f"{num(len(papers))}টি পরীক্ষা, {num(n)}টি প্রশ্ন" if bn else f"{exams}, {n} questions"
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
    form='<form class="sift" autocomplete="off" hidden>\n'+pick("sheet","প্রশ্নপত্র" if bn else "Paper",[("","এলোমেলো, সব পরীক্ষা থেকে" if bn else "Mixed, from all papers")]+[(k,f"{v[0]} ({num(len(v))})") for k,v in sheet.items()])+pick("post","পদ" if bn else "Post",[("","সব পদ" if bn else "All posts")]+list(dict.fromkeys((d[0].rsplit("-",1)[0],d[1]) for d in data if d[2]=="m")))+pick("which","কোনগুলো" if bn else "Which ones",[("","যেকোনো" if bn else "Any"),("due","যেগুলো ভুল হয়েছিল" if bn else "Ones I missed")])+pick("topic","বিষয়" if bn else "Topic",[("",f"সব বিষয় ({num(M)})" if bn else f"All topics ({M})")]+[(tid(t),f"{t} ({num(D[t])})") for t in TN if D[t]])+pick("many","প্রশ্ন" if bn else "Questions",[(str(x),f"{num(x)}টি" if bn else str(x)) for x in(10,20,40)],"20")+pick("pace","সময়" if bn else "Time",[("60","প্রশ্নপ্রতি ১ মিনিট" if bn else "1 minute each"),("36","প্রশ্নপ্রতি ৩৬ সেকেন্ড (পরীক্ষার গতি)" if bn else "36 seconds each (exam pace)"),("0","সময় বাঁধা নেই" if bn else "No time limit")])+f'  <p role="status"></p>\n  <p>{"সময় শেষ হলে বা “শেষ করুন” চাপলে ফল আর উত্তর দেখা যাবে। যে প্রশ্ন ভুল হবে, তা একটি তালিকায় জমা থাকবে। ঠিক উত্তর দিলে সেটি ৩ দিন বিশ্রাম নেবে, আবার ঠিক হলে তালিকা থেকে বাদ যাবে।" if bn else "You see the result and the answers when the time is up or when you press “Finish”. Questions you miss go on a list. Answer one right and it rests for 3 days. Right again, and it leaves the list."}</p>\n  <button type="submit">{"শুরু করুন" if bn else "Start"}</button>\n</form>\n'
    sub3=f"আগের পরীক্ষার {num(M)}টি MCQ থেকে ঘড়ি ধরে পরীক্ষা দিন: এলোমেলো প্রশ্ন, অথবা পুরো একটি প্রশ্নপত্রের IT অংশ। প্রশ্ন বা উত্তর কোনোটিই official নয়।" if bn else f"A timed test from {M} past MCQs: mixed questions, or the whole IT part of one paper. Neither the questions nor the answers are official."
    main='<main id="main" class="wrap prose">\n'+f'<noscript><p class="paper">{"এই পাতার জন্য JavaScript চালু থাকতে হবে।" if bn else "This page needs JavaScript."} <a href="topics.html">{tname}</a></p></noscript>\n'+form+f'<div class="outcome" tabindex="-1" hidden>\n  <h2></h2>\n  <p></p>\n  <p class="marks"><span></span> <a href="exam.html#unknown">{"সত্যিই কি নম্বর কাটে?" if bn else "Are marks really taken off?"}</a></p>\n  <p class="revise"></p>\n  <div><button type="button" class="again-new">{"নতুন practice" if bn else "New practice"}</button><button type="button" class="only-wrong" aria-pressed="false">{"শুধু যেগুলো ঠিক হয়নি" if bn else "Only the ones I missed"}</button></div>\n</div>\n<div class="test-paper" tabindex="-1" hidden>\n<p class="score"><span class="tally"></span><b><span class="time-left" role="timer"></span><button type="button" class="finish">{"শেষ করুন" if bn else "Finish"}</button></b></p>\n<ol class="qs"{" lang="+chr(34)+"en"+chr(34) if bn else ""}>\n'+"\n".join(x for _,x in drill)+"\n</ol>\n</div>\n</main>\n"
    open(out+"practice.html","w").write(page(L,"practice",pname,sub3,pname,sub3,f'    <p class="crumb"><a href="index.html">{w["h"]}</a></p>\n',main,["practice"]))
    lis.insert(1,f'    <li class="ready"><h2><a href="practice.html">{pname}</a></h2><p>{"এলোমেলো প্রশ্ন বা পুরো একটি প্রশ্নপত্র, ঘড়ি ধরে" if bn else "Mixed questions or a whole paper, against the clock"}</p><span>{w["look"]}</span></li>')
    # writing.html: written questions one at a time, by writing.js
    D=Counter(t for t,_ in pen); M=len(pen); wname="লিখিত practice" if bn else "Written practice"; ask=lambda b,e:b if bn else e
    form='<form class="sift" autocomplete="off" hidden>\n'+pick("topic",ask("বিষয়","Topic"),[("",ask(f"সব বিষয় ({num(M)})",f"All topics ({M})"))]+[(tid(t),f"{t} ({num(D[t])})") for t in TN if D[t]])+pick("post",ask("পদ","Post"),[("",ask("সব পদ","All posts"))]+[(d[0].rsplit("-",1)[0],d[1]) for d in data if d[2]=="w"])+pick("which",ask("কোনগুলো","Which ones"),[("",ask("যেকোনো","Any")),("new",ask("আগে করিনি","Not done yet")),("again",ask("আবার করার","Ones to do again"))])+pick("many",ask("প্রশ্ন","Questions"),[(str(x),ask(f"{num(x)}টি",str(x))+(ask(" (পুরো IT অংশ)"," (a whole IT part)") if x==15 else "")) for x in(1,3,5,15)],"3")+pick("pace",ask("সময়","Time"),[("360",ask("প্রশ্নপ্রতি ৬ মিনিট","6 minutes each")),("600",ask("প্রশ্নপ্রতি ১০ মিনিট","10 minutes each")),("0",ask("সময় বাঁধা নেই","No time limit"))])
    form+=f'  <p role="status"></p>\n  <p>{ask("পরীক্ষায় ১০ নম্বরের একটি প্রশ্নে গড়ে ৬ মিনিট পাবেন। শুরুতে ১০ মিনিট নিয়ে পরে কমাতে পারেন। অনেক প্রশ্নে এই ছক কাজে দেয়: সংজ্ঞা, ছোট ব্যাখ্যা, একটি ছবি বা টেবিল, আর একটি উদাহরণ।","In the exam you have about 6 minutes for a 10-mark question. You can begin with 10 minutes and cut it later. For many questions this order works well: a definition, a short explanation, a drawing or table, and an example.")}</p>\n  <button type="submit">{ask("শুরু করুন","Start")}</button>\n</form>\n'
    sub4=ask(f"আগের পরীক্ষার {num(M)}টি লিখিত প্রশ্ন, একবারে একটি, ঘড়ি ধরে। কাগজে লিখুন, তারপর উত্তর মিলিয়ে নিজেই যাচাই করুন। প্রশ্ন বা উত্তর কোনোটিই official নয়।",f"{M} written questions from past exams, one at a time, against the clock. Write on paper, then compare with the answer and check your own work. Neither the questions nor the answers are official.")
    ticks="".join(f'\n    <label><input type="checkbox"> {x}</label>' for x in(("প্রশ্নের সব অংশের উত্তর দিয়েছি","মূল কথাগুলো মিলেছে","যেখানে দরকার, ছবি, টেবিল, code বা হিসাব দিয়েছি (দরকার না হলেও টিক দিন)") if bn else ("I answered every part of the question","My main points match the answer","I gave the drawing, table, code or working it needs (tick this if it needs none)")))
    main='<main id="main" class="wrap prose">\n'+f'<noscript><p class="paper">{ask("এই পাতার জন্য JavaScript চালু থাকতে হবে।","This page needs JavaScript.")} <a href="topics.html">{tname}</a></p></noscript>\n'+form+f'<div class="outcome" tabindex="-1" hidden>\n  <h2></h2>\n  <p></p>\n  <p class="revise"></p>\n  <div><button type="button" class="again-new">{ask("নতুন practice","New practice")}</button><button type="button" class="only-wrong" aria-pressed="false">{ask("শুধু যেগুলো আবার করার","Only the ones to do again")}</button></div>\n</div>\n<div class="test-paper" tabindex="-1" hidden>\n<p class="score"><span class="tally"></span><b><span class="time-left" role="timer"></span><button type="button" class="show">{ask("উত্তর দেখুন","Show the answer")}</button><button type="button" class="finish">{ask("শেষ করুন","Finish")}</button></b></p>\n<ol class="qs"{" lang="+chr(34)+"en"+chr(34) if bn else ""}>\n'+"\n".join(x for _,x in pen)+f'\n</ol>\n<p class="write-note">{ask("কাগজে লিখুন, পরীক্ষার মতো করে। লেখা শেষ হলে “উত্তর দেখুন” চাপুন।","Write on paper, as in the exam. When you have finished, press “Show the answer”.")}</p>\n<div class="check" hidden>\n  <fieldset>\n    <legend>{ask("নিজের লেখার সঙ্গে মেলান","Compare it with what you wrote")}</legend>{ticks}\n  </fieldset>\n  <p class="took"></p>\n  <button type="button" class="next"></button>\n</div>\n</div>\n</main>\n'
    open(out+"writing.html","w").write(page(L,"writing",wname,sub4,wname,sub4,f'    <p class="crumb"><a href="index.html">{w["h"]}</a></p>\n',main,["writing"]))
    lis.insert(2,f'    <li class="ready"><h2><a href="writing.html">{wname}</a></h2><p>{ask("একবারে একটি প্রশ্ন, ৬ মিনিটের ঘড়ি, নিজেই যাচাই","One question at a time, a 6-minute clock, and you check your own answer")}</p><span>{w["look"]}</span></li>')
    # exam.html: how the exam works and what to read first; its words are in exam.py
    ename,edesc,etoc,emain=exam.text(L,num,data,WR,[r[0] for r in rows],tid,written.title)
    main=f'\n<div class="wrap page">\n<nav class="toc" aria-label="{w["here"]}">\n{etoc}\n</nav>\n<main id="main" class="prose">\n\n{emain}\n</main>\n</div>\n'
    open(out+"exam.html","w").write(page(L,"exam",ename,edesc,ename,edesc,f'    <p class="crumb"><a href="index.html">{w["h"]}</a></p>\n',main))
    lis.insert(0,f'    <li class="ready"><h2><a href="exam.html">{ename}</a></h2><p>{"নম্বর ভাগ, সময়, আর আগে কী পড়বেন" if bn else "Marks, time, and what to read first"}</p><span>{w["look"]}</span></li>')
    tr="".join(f'\n      <tr><th scope="row"><a href="topics.html#{tid(t)}">{t}</a></th><td>{num(a)}</td><td>{num(b)}</td></tr>' for t,a,b,c in rows)
    if bn: tb=("কোন বিষয় বেশি আসে","লিখিত পরীক্ষার কয়টিতে বিষয়টি এসেছে। হাতে ভাগ করা, তাই মোটামুটি ধারণা হিসেবে নিন। নামে চাপ দিলে ওই বিষয়ের সব প্রশ্ন দেখা যাবে।","বিষয়",f"Officer (IT), {num(PO)}টিতে",f"সব মিলিয়ে, {num(PA)}টিতে"); sub="Bank-এর IT পদের পরীক্ষায় ২০১৯ থেকে ২০২৬ পর্যন্ত যা এসেছে। সব প্রশ্নের উত্তর আছে; লিখিত প্রশ্নের উত্তরগুলো English-এ।"; pr="প্রশ্নগুলো বিভিন্ন question bank-এর website থেকে নেওয়া, অনেক সময় পরীক্ষার পরে মনে করে লেখা। তাই তারিখ বা শব্দে ভুল থাকতে পারে। অঙ্ক, বাংলা, অনুবাদ আর সাধারণ জ্ঞান বাদ দেওয়া হয়েছে।"
    else: tb=("What comes up most","How many of the written papers asked about each topic. Sorted by hand, so take it as a rough guide. Press a name to see all its questions.","Topic",f"Officer (IT), out of {PO}",f"All, out of {PA}"); sub="What the exams for bank IT posts asked, from 2019 to 2026. Every question has an answer."; pr="The questions come from question-bank websites, often written down from memory after the exam, so a date or a word may be wrong. Maths, Bangla, translation and general knowledge are left out."
    CN=Counter(p["copy"].split()[0] for d in data for p in d[3]); cr=lambda name,k,means:f'\n      <tr><th scope="row">{name}</th><td class="plain">{num(CN[k])}</td><td>{means}</td></tr>'
    copies=(f'  <section class="prose often" id="copies">\n  <h2>{ask("প্রশ্নগুলো কীভাবে পাওয়া","How the questions reached us")}</h2>\n  <p>{ask("প্রতিটি প্রশ্নপত্রের নামের পাশে একটি label আছে। তা দেখে বুঝবেন প্রশ্নের কথা আর সংখ্যায় কতটা ভরসা করা যায়।","Each paper has a label beside its name. It tells you how far to trust the exact words and numbers.")}</p>\n  <table class="versus tall">\n    <thead><tr><th scope="col">Label</th><th scope="col">{ask("কয়টি প্রশ্নপত্র","Papers")}</th><th scope="col">{ask("মানে","What it means")}</th></tr></thead>\n    <tbody>'
      +cr(ask("ছবির সঙ্গে মেলানো","Checked with a photo"),"photo",ask("Label-এ লেখা প্রশ্নগুলো আমরা আসল প্রশ্নপত্রের ছবির সঙ্গে মিলিয়েছি। বাকিগুলো typed copy থেকে।","We compared the questions named in the label with a photo of the real paper. The others come from a typed copy."))
      +cr("Typed copy","typed",ask("কেউ প্রশ্নগুলো type করে website বা PDF-এ দিয়েছেন, কখনো পরীক্ষার পরে মনে করে। আসল প্রশ্নপত্রের ছবি আমরা দেখিনি, তাই কোনো শব্দ বা সংখ্যা আলাদা হতে পারে।","Somebody typed the questions out for a website or a PDF, sometimes from memory after the exam. We have not seen a photo of the real paper, so a word or a number may differ."))
      +cr(ask("কীভাবে copy করা, জানা নেই","Not known how it was copied"),"unknown",ask("উৎসের পাতাটি আমরা খুলে দেখতে পারিনি, তাই বলতে পারছি না।","We could not open the source page to look, so we cannot say."))
      +f'\n    </tbody>\n  </table>\n  <p>{ask("সব প্রশ্ন আমরা নিজের ভাষায় লিখেছি, তাই label যা-ই হোক, এগুলো হুবহু প্রশ্নপত্রের কথা নয়।","We wrote every question in our own words, so whatever the label, these are not the exact words of the paper.")}</p>\n  </section>\n')
    main=f'<main id="main" class="wrap">\n  <ol class="lessons">\n'+"\n".join(lis)+f'\n  </ol>\n  <section class="prose often">\n  <h2>{tb[0]}</h2>\n  <p>{tb[1]}</p>\n  <table class="counts">\n    <thead><tr><th scope="col">{tb[2]}</th><th scope="col">{tb[3]}</th><th scope="col">{tb[4]}</th></tr></thead>\n    <tbody>{tr}\n    </tbody>\n  </table>\n  <p>{pr}</p>\n  </section>\n{copies}</main>\n'
    open(out+"index.html","w").write(page(L,"index",w["h"],sub,w["h"],sub,"",main))

assert used==set(ANS),set(ANS)-used
assert left=={(*k,n) for k,v in NEEDS.items() for n in v}
assert wused==set(WR),set(WR)-wused
# search-questions.js: the questions for the search box, one file for both languages because the questions are in English on both
import json,unicodedata
wordy=lambda s:re.findall(r"[a-z0-9\u0980-\u09ff+#]+",re.sub("['’\u200c\u200d]","",unicodedata.normalize("NFC",html.unescape(s)).lower()))
sp=[];sq=[]
for slug,post,kind,papers in data:
    seen=Counter()
    for k,p in enumerate(papers):
        i=pid(p["date"],seen); sp.append([slug,i,f"{post}, {bdate(p['date'])}, {'লিখিত' if kind=='w' else 'MCQ'}",f"{post}, {p['date']}, {'written' if kind=='w' else 'MCQ'}"])
        for no,topic,text,code,opts in p["items"]:
            text=" ".join(re.sub(r"\*\*([^*]+)\*\*",r"\1",text).replace("`","").split()); les=[x for x in (TEACH.get((slug,k,no),"-"),) if x!="-"]+list(WR[slug,k,no][1] if (slug,k,no) in WR else [])
            own=set(wordy(text)); about=[w for x in les for w in wordy(x.split("/")[1]+" "+written.title(x,"bn")+" "+written.title(x,"en"))]+wordy(tgroup(topic)); inside=wordy(" ".join([o for _,o in opts]+code)+(" output" if re.search(r"\bprints?\b",text) else "")) # people look for "java output"
            about=[w for w in dict.fromkeys(about) if w not in own and len(w)>1]; inside=[w for w in dict.fromkeys(inside) if w not in own and w not in about and len(w)>1 and not w.isdigit()]
            sq.append([len(sp)-1,no,text," ".join(about)," ".join(inside)])
open(R+"search-questions.js","w").write("/* Made by tools/questions.py. Do not edit. Papers: page, id, name in Bangla, in English. Questions: paper, number, text, words of its topic and lesson, words of its options and code. */\nwindow.CORE_PAPERS = "+json.dumps(sp,ensure_ascii=False,separators=(",",":"))+";\nwindow.CORE_QUESTIONS = [\n"+",\n".join(json.dumps(x,ensure_ascii=False,separators=(",",":")) for x in sq)+"\n];\n")
print("search-questions.js",len(sq),"questions",os.path.getsize(R+"search-questions.js")//1024,"KB")
# the numbers on the two home pages
for f,pat,new in(("index.html",r"[০-৯]+টি প্রশ্ন: [০-৯]+টি লিখিত, [০-৯]+টি MCQ","{}টি প্রশ্ন: {}টি লিখিত, {}টি MCQ"),("en/index.html",r"\d+ questions from bank IT exams, 2019 to 2026: \d+ written and \d+ MCQ","{} questions from bank IT exams, 2019 to 2026: {} written and {} MCQ")):
    nw=sum(n for s,n in tot.items() if s.endswith("-written")); al=sum(tot.values()); t=open(R+f).read(); u=bnd if f=="index.html" else str
    t,k=re.subn(pat,new.format(u(al),u(nw),u(al-nw)),t); assert k==1,(f,k); open(R+f,"w").write(t)
print('MCQs without a lesson',sum(v=="-" for v in TEACH.values()),'of',len(TEACH)); print('written answers',len(wused),'missing',len(missing),missing[:3])
import preview; preview.run()
