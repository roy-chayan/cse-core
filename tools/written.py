"""Reads ans/answers/<slug>-<paper>.txt: '=== n lesson' (or several lessons, with spaces between, or - for none) or '=== n = slug:paper:n', then %e (text) and %c (code or diagram) parts."""
import re,html,os,glob
H=os.path.dirname(os.path.abspath(__file__))+"/"; A=H+"answers/"; R=os.path.dirname(H[:-1])+"/"
def load():
    out={}
    for f in sorted(glob.glob(A+"*-written-*.txt")):
        slug,k=re.match(r"(.*)-(\d+)\.txt",os.path.basename(f)).groups(); cur=None
        for l in open(f).read().split("\n"):
            m=re.match(r"=== (\d+) (.+)$",l)
            if m:
                key=(slug,int(k),int(m[1])); assert key not in out,key
                if m[2].startswith("= "):
                    a,b,c=m[2][2:].split(":"); out[key]=("same",(a,int(b),int(c))); cur=None
                else: cur=[]; out[key]=("ans",[] if m[2]=="-" else m[2].split(),cur)
            elif re.match(r"%[ec]$",l): cur.append([l[1],[]])
            elif cur: cur[-1][1].append(l)
            else: assert not l.strip(),(f,l)
    for k,v in list(out.items()):
        if v[0]=="same": assert out[v[1]][0]=="ans",(k,v); out[k]=out[v[1]]
    for k,v in out.items():
        assert all(os.path.exists(R+x+".html") for x in v[1]),(k,v[1]); kinds="".join(p[0] for p in v[2])
        assert "e" in kinds,(k,kinds)
        for p in v[2]:
            t="\n".join(p[1])
            if p[0]=="e": assert not re.search("[\u0980-\u09ff]",t),(k,re.search("[\u0980-\u09ff].*",t)[0])
    return out
def inl(s):
    s=html.escape(s,quote=False).replace("\\*","&#42;"); s=re.sub(r"`([^`]+)`",r"<code>\1</code>",s); return re.sub(r"\*\*(.+?)\*\*",r"<strong>\1</strong>",s)
def blocks(t):
    h=[]
    for b in re.split(r"\n\s*\n",t.strip("\n")):
        L=[x for x in b.split("\n") if x.strip()]
        if not L: continue
        if L[0].startswith("|"):
            rows=[[c.strip() for c in re.split(r"\s\|\s",x.strip()[1:-1]+" ")] if False else [c.strip() for c in x.strip()[1:-1].split(" | ")] for x in L]
            assert len({len(r) for r in rows})==1,rows
            h.append('<div class="wide" tabindex="0">'+"<table><thead><tr>"+"".join(f'<th scope="col">{inl(c)}</th>' if c else "<td></td>" for c in rows[0])+"</tr></thead><tbody>"+"".join("<tr>"+f'<th scope="row">{inl(r[0])}</th>'+"".join(f"<td>{inl(c)}</td>" for c in r[1:])+"</tr>" for r in rows[1:])+"</tbody></table></div>")
        elif all(x.startswith("- ") for x in L): h.append("<ul>"+"".join(f"<li>{inl(x[2:])}</li>" for x in L)+"</ul>")
        elif all(re.match(r"\d+\. ",x) for x in L): h.append("<ol>"+"".join(f"<li>{inl(x.split('. ',1)[1])}</li>" for x in L)+"</ol>")
        else:
            assert not any(re.match(r"(- |\d+\. |\|)",x) for x in L),L
            h.append("<p>"+inl(" ".join(L))+"</p>")
    return "".join(h)
T={}
def title(lesson,L):
    f=R+("" if L=="bn" else "en/")+lesson+".html"
    if f not in T: T[f]=re.sub(r"<[^>]+>","",re.search(r"<h1>(.*?)</h1>",open(f).read(),re.S)[1]).strip()
    return T[f]
def render(v,L):
    h=""
    for kind,lines in v[2]:
        t="\n".join(lines)
        if kind=="c": h+=f'<pre tabindex="0" lang="en"><code>{html.escape(t.strip(chr(10)),quote=False)}</code></pre>'
        elif kind=="e": h+=blocks(t)
    if not v[1]: return h
    lab="Lesson" if len(v[1])==1 else "Lessons"; return h+f'<p class="more">{lab}: '+", ".join(f'<a href="../{x}.html" lang="{L}">{title(x,L)}</a>' for x in v[1])+"</p>"
