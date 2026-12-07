import json,re,urllib.parse,urllib.request
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"
def get(u,n=1500000):
    return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=60).read(n)
def txt(u):
    raw=get(u); return re.sub(r"\s+"," ",re.sub(r"(?is)<(script|style).*?</\1>"," ",raw.decode("utf8","ignore")))
print("### WUFI products page text (pricing/licence words):")
t=txt("https://wufi.de/en/products/")
for m in re.finditer(r"(licen[cs]e|price|EUR|€|purchase|free version|trial|1 year|one year)",t,re.I):
    print("   …",t[max(0,m.start()-110):m.end()+110].strip(),"…")
print("\n### vibes-imma (browser Glaser prior art) README:")
try:
    d=json.loads(get("https://api.github.com/repos/bztes/vibes-imma"))
    print("   desc:",d.get("description"),"| stars",d.get("stargazers_count"),"| lang",d.get("language"),"| pushed",d.get("pushed_at"),"| created",d.get("created_at"))
    print("   homepage:",d.get("homepage"))
    for f in ["README.md","readme.md"]:
        try:
            r=get("https://raw.githubusercontent.com/bztes/vibes-imma/HEAD/"+f).decode("utf8","ignore")
            print("   README:",re.sub(r"\s+"," ",r)[:1400]); break
        except Exception as e: pass
except Exception as e: print("   ERR",e)
print("\n### Mosart tool: what inputs/outputs does it expose?")
m=txt("https://mosartgroup.com/tools/condensation-dew-point")
for kw in ["Glaser","dew point","U-value","fRsi","monthly","compare","mould","interface","ISO 13788"]:
    mm=re.search(kw,m,re.I)
    print(f"  {kw}: ", ("…"+re.sub(r"\s+"," ",m[max(0,mm.start()-100):mm.end()+130]).strip()+"…") if mm else "absent")
print("\n### SnapGene pricing lines:")
s=txt("https://www.snapgene.com/pricing")
for kw in ["Student","Academic","Per Year","$"]:
    mm=re.search(kw,s)
    print(f"  {kw}:", ("…"+re.sub(r"\s+"," ",s[max(0,mm.start()-80):mm.end()+120]).strip()+"…") if mm else "absent")
