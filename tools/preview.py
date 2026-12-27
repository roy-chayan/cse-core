"""Puts the link preview tags in the head of every page, so that a link shared on Facebook, Messenger or WhatsApp shows a title, a line of text and a picture.
Also tells search engines the one address of each page and its twin in the other language, and lists every page in sitemap.xml.
Everything comes from the page's own title and description. questions.py and search.py run it at their end. Run alone: python3 tools/preview.py"""
import re,os,glob
SITE="https://roy-chayan.github.io/cse-core/" # change this if the site moves: previews need full addresses
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+"/"
ALT={"bn":"CSE ভিত্তি","en":"CSE Foundations","questions-bn":"আগের বছরের প্রশ্ন","questions-en":"Previous Questions"} # preview/<name>.png, 1200 x 630
def address(page): return SITE+re.sub(r"(^|/)index\.html$",r"\1",page) # .../networking/ and .../networking/index.html are one page
def twins(page): # the same page for each language; "x-default" is for readers of any other language
    bn=page[3:] if page.startswith("en/") else page; assert os.path.exists(R+bn) and os.path.exists(R+"en/"+bn),page
    return [("bn",address(bn)),("en",address("en/"+bn)),("x-default",address("en/"+bn))]
def tags(page,t):
    L="en" if page.startswith("en/") else "bn"; pic=("questions-" if "questions/" in page else "")+L
    title,brand=re.search(r"<title>(.*?)</title>",t)[1].rsplit(" · ",1); desc=re.search(r'<meta name="description" content="([^"]*)">',t)[1]
    if page in("index.html","en/index.html"): title,brand=f"{title} · {brand}",title # on the home page the site's name comes first
    m=[("type","website" if page.endswith("index.html") else "article"),("site_name",brand),("title",title),("description",desc),("url",address(page)),
       ("locale","bn_BD" if L=="bn" else "en_US"),("image",f"{SITE}preview/{pic}.png"),("image:width","1200"),("image:height","630"),("image:alt",ALT[pic])]
    return f'<link rel="canonical" href="{address(page)}">\n'+"".join(f'<link rel="alternate" hreflang="{l}" href="{a}">\n' for l,a in twins(page))+"".join(f'<meta property="og:{k}" content="{v.replace(chr(34),"&quot;")}">\n' for k,v in m)+'<meta name="twitter:card" content="summary_large_image">\n'
def run():
    n=0; urls=[]
    for f in sorted(glob.glob(R+"**/*.html",recursive=True)):
        page=f[len(R):]; old=open(f).read()
        if page=="404.html": # shown at wrong addresses: not in the sitemap, and its links are full paths
            assert f'href="{re.sub("https://[^/]+","",SITE)}style.css"' in old,"SITE has moved: change the paths in 404.html"
            continue
        urls.append(page)
        t=re.sub(r'(?m)^<(?:meta (?:property="og:|name="twitter:)|link rel="(?:canonical|alternate)")[^\n]*\n',"",old)
        t,k=re.subn(r'(?m)^<meta name="description" content="[^"]*">\n',lambda m:m[0]+tags(page,t),t,count=1); assert k==1,page
        if t!=old: open(f,"w").write(t); n+=1
    open(R+"sitemap.xml","w").write('<?xml version="1.0" encoding="UTF-8"?>\n<!-- Made by tools/preview.py. Do not edit. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+
        "".join(f"<url><loc>{address(p)}</loc>"+"".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{a}"/>' for l,a in twins(p))+"</url>\n" for p in urls)+"</urlset>\n")
    print("page tags: changed",n,"pages; sitemap:",len(urls))
if __name__=="__main__": run()
