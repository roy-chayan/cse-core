"""Builds search-bn.js and search-en.js, the word lists behind the search box. Run after changing a lesson: python3 tools/search.py"""
import html,json,os,re,sys,unicodedata
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+"/"
plain=lambda s:unicodedata.normalize("NFC"," ".join(html.unescape(re.sub(r"<[^>]+>"," ",s)).split()))
words=lambda s:re.findall(r"[a-z0-9\u0980-\u09ff+#]+",re.sub("['’\u200c\u200d]","",s.lower()))
SMALL=set("a an and are as at be but by can do does for from has have how if in into is it its not of on one or so that the then there they this to was what when which who will with you your".split())
def pairs(s):   # "sql injection" is also kept as sqlinjection, so a phrase is found as a phrase
    for piece in re.split(r"[^a-z0-9+# /-]+",re.sub("['’\u200c\u200d]","",s.lower())):
        w=words(piece); yield from (a+b for a,b in zip(w,w[1:]) if not {a,b}&SMALL and len(a+b)>4 and not (a+b).isdigit())
def one(pattern,text): return plain(re.search(pattern,text,re.S)[1])
order=re.findall(r'href: "([a-z-]+)/index\.html"',open(R+"subjects.js").read())
def lessons(up):
    for subject in order:
        page=open(f"{R}{up}{subject}/index.html").read(); name=one(r"<h1>(.*?)</h1>",page)
        for file,about in re.findall(r'<li class="ready"><h2><a href="([a-z0-9-]+)\.html">.*?</h2><p>(.*?)</p>',page):
            yield f"{subject}/{file}",name,plain(about),open(f"{R}{up}{subject}/{file}.html").read()
english={path:one(r"<h1>(.*?)</h1>",text) for path,_,_,text in lessons("en/")}
for lang,up in(("bn",""),("en","en/")):
    out=[];often={}
    for path,subject,about,text in lessons(up):
        main=text.split('class="prose">')[1].split("</main>")[0]; parts=[]
        for id_,body in re.findall(r'<section id="([^"]+)">(.*?)</section>',main,re.S):
            head=one(r"<h2>(.*?)</h2>",body); bold=[plain(b) for b in re.findall(r"<(?:strong|h3)>(.*?)</(?:strong|h3)>",body,re.S)]
            terms=list(dict.fromkeys(b.rstrip(":।.") for b in bold if len(b)<=40))
            found={w for w in words(plain(body)) if len(w)>1 and not w.isdigit()}; two=set(pairs(plain(re.sub(r"<pre.*?</pre>"," ; ",body,flags=re.S))))-found
            for w in found: often[w]=often.get(w,0)+1
            for w in two: often[w]=often.get(w,0)+1
            parts.append([id_,head,"|".join(terms),found,two])
        assert parts,path
        title=one(r"<h1>(.*?)</h1>",text); also=path.split("/")[1].replace("-"," ")+("" if lang=="en" or english[path]==title else "|"+english[path])
        about+=" "+html.unescape(re.search(r'<meta name="description" content="([^"]*)"',text)[1])
        out.append([path,title,subject,about,also,parts])
    total=sum(len(l[5]) for l in out)
    for l in out:
        for p in l[5]:
            known=set(words(p[1]+" "+p[2])); p[3]=" ".join(sorted([w for w in p[3] if w not in known and often[w]<total*.12]+[w for w in p.pop() if often[w]>1]))   # words that are everywhere help nobody
    assert len(out)==len(english)
    open(f"{R}search-{lang}.js","w").write("/* Made by tools/search.py. Do not edit. Each lesson: page, title, subject, about, other names, parts [id, heading, terms, words]. */\nwindow.CORE_SEARCH = [\n"+",\n".join(json.dumps(l,ensure_ascii=False,separators=(",",":")) for l in out)+"\n];\n")
    print(lang,len(out),"lessons",total,"parts",os.path.getsize(f"{R}search-{lang}.js")//1024,"KB")
sys.dont_write_bytecode=True; import preview; preview.run()
