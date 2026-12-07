import json,re,urllib.request,subprocess
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"
def get(u,n=2000000):
    return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=60).read(n)
def txt(u):
    return re.sub(r"\s+"," ",re.sub(r"(?is)<(script|style).*?</\1>"," ",get(u).decode("utf8","ignore")))
print("### Biopython MeltingTemp (BSD reference impl to validate against):")
try:
    t=txt("https://biopython.org/docs/1.25/Bio.DocHTML/Bio.SeqUtils.MeltingTemp.html")
    for kw in ["nearest neighbor","SantaLucia","Owczarzy","Tm_NearestNeighbour","salt corrections"]:
        m=re.search(kw,t,re.I); print(f"  {kw}:", "FOUND" if m else "MISS")
except Exception as e: print("  ERR",type(e).__name__,str(e)[:70])
print("\n### Glaser octave repo (validation anchor):")
try:
    for repo in ["michele-libralato/glaser_method_octave","SustainableUrbanSystemsLab/GlaserMethod"]:
        d=json.loads(get("https://api.github.com/repos/"+repo))
        print(f"  {repo}: ★{d['stargazers_count']} lang={d['language']} pushed={d['pushed_at'][:10]} license={(d.get('license') or {}).get('spdx_id')}")
        print(f"     desc: {d['description']}")
except Exception as e: print("  ERR",type(e).__name__,str(e)[:70])
print("\n### vibes-imma repo detail:")
try:
    d=json.loads(get("https://api.github.com/repos/bztes/vibes-imma"))
    print(f"  created={d['created_at'][:10]} pushed={d['pushed_at'][:10]} lang={d['language']} stars={d['stargazers_count']} homepage={d['homepage']} desc={d['description']}")
except Exception as e: print("  ERR",type(e).__name__,str(e)[:70])
print("\n### UK gov PDF: does it carry material conductivity / vapour data?")
try:
    t=subprocess.run(["pdftotext","-","-"],input=get("https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf"),capture_output=True).stdout.decode("utf8","ignore")
    t=re.sub(r"\s+"," ",t)
    for kw in ["W/(m","thermal conductivity","vapour","sd value","resistance factor","fRsi","mould","Index","Table G1","Annex"]:
        m=re.search(kw,t,re.I)
        print(f"  {kw}:", ("…"+t[max(0,m.start()-90):m.end()+150].strip()+"…") if m else "MISS")
except Exception as e: print("  ERR",type(e).__name__,str(e)[:70])
