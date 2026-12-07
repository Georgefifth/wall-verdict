import json,re,subprocess,urllib.request
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"
def get(u,n=1200000):
    return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=60).read(n)
def txt(u):
    raw=get(u); return re.sub(r"\s+"," ",re.sub(r"(?is)<(script|style).*?</\1>"," ",raw.decode("utf8","ignore")))
def snip(t,n,c=170):
    import html as H; t=H.unescape(t)
    m=re.search(re.escape(n),t,re.I)
    return "…"+t[max(0,m.start()-c):m.end()+c].strip()+"…" if m else f"[MISS {n!r}]"
for lab,u,n in [
 ("EEVblog 60dB","https://www.eevblog.com/forum/projects/sallen-key-hp-filter-driving-me-nuts/","60dB"),
 ("EEVblog 60 dB","https://www.eevblog.com/forum/projects/sallen-key-hp-filter-driving-me-nuts/","60 dB"),
 ("WUFI price","https://wufi.de/en/products/","€"),
 ("WUFI 1-year","https://wufi.de/en/products/","12 months"),
 ("SkyCiv free","https://skyciv.com/free-beam-calculator/","free"),
 ("wiki thermal cond","https://en.wikipedia.org/wiki/List_of_thermal_conductivities","Thermal conductivity"),
 ("rftools active filter","https://www.rftools.net/ActiveFilterDesign","Sallen"),
 ("mepcalculators npsh","https://mepcalculators.com/calculators/npsh-suction-lift-calculator/","account"),
]:
    try: print(f"\n### {lab}\n{snip(txt(u),n)}")
    except Exception as e: print(f"\n### {lab} ERR {type(e).__name__} {str(e)[:70]}")
def ghsearch(q):
    u="https://api.github.com/search/repositories?per_page=6&q="+urllib.parse.quote(q)
    d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=45))
    print(f"\n## GH search: {q}  total={d['total_count']}")
    for it in d["items"]: print(f"   {it['full_name']:44s} stars={it['stargazers_count']:<5} {it['language']} | {(it['description'] or '')[:95]} | {it['html_url']}")
import urllib.parse
for q in ["primer dimer nearest neighbor typescript","multiplex pcr primer set compatibility","glaser condensation calculator javascript","oligotm nearest neighbor javascript","sallen key filter E-series capacitor","ISO 13788 hygrothermal browser"]:
    try: ghsearch(q)
    except Exception as e: print(f"\n## GH search {q} ERR {type(e).__name__} {str(e)[:60]}")
try:
    d=json.load(urllib.request.urlopen(urllib.request.Request("https://registry.npmjs.org/primd",headers={"User-Agent":UA}),timeout=45))
    print(f"\n### npm primd: {d.get('description','')[:200]} | latest {list(d.get('versions',{}))[-1]} | {d.get('homepage')}")
except Exception as e: print(f"\n### npm primd ERR {e}")
