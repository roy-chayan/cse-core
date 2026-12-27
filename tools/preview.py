"""Puts the link preview tags in the head of every page, so that a link shared on Facebook, Messenger or WhatsApp shows a title, a line of text and a picture.
Everything comes from the page's own title and description. questions.py and search.py run it at their end. Run alone: python3 tools/preview.py"""
import re,os,glob
SITE="https://roy-chayan.github.io/cse-core/" # change this if the site moves: previews need full addresses
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+"/"
ALT={"bn":"CSE ভিত্তি","en":"CSE Foundations","questions-bn":"আগের বছরের প্রশ্ন","questions-en":"Previous Questions"} # preview/<name>.png, 1200 x 630
def tags(page,t):
    L="en" if page.startswith("en/") else "bn"; pic=("questions-" if "questions/" in page else "")+L
    title,brand=re.search(r"<title>(.*?)</title>",t)[1].rsplit(" · ",1); desc=re.search(r'<meta name="description" content="([^"]*)">',t)[1]
    if page in("index.html","en/index.html"): title,brand=f"{title} · {brand}",title # on the home page the site's name comes first
    m=[("type","website" if page.endswith("index.html") else "article"),("site_name",brand),("title",title),("description",desc),("url",SITE+re.sub(r"index\.html$","",page)),
       ("locale","bn_BD" if L=="bn" else "en_US"),("image",f"{SITE}preview/{pic}.png"),("image:width","1200"),("image:height","630"),("image:alt",ALT[pic])]
    return "".join(f'<meta property="og:{k}" content="{v.replace(chr(34),"&quot;")}">\n' for k,v in m)+'<meta name="twitter:card" content="summary_large_image">\n'
def run():
    n=0
    for f in sorted(glob.glob(R+"**/*.html",recursive=True)):
        page=f[len(R):]; old=open(f).read()
        t=re.sub(r'(?m)^<meta (?:property="og:|name="twitter:)[^\n]*\n',"",old)
        t,k=re.subn(r'(?m)^<meta name="description" content="[^"]*">\n',lambda m:m[0]+tags(page,t),t,count=1); assert k==1,page
        if t!=old: open(f,"w").write(t); n+=1
    print("link previews: changed",n,"pages")
if __name__=="__main__": run()
