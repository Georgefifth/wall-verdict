import re,urllib.request,json
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"
def get(u,n=3000000):
    return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=90).read(n)
def kw(t,name,needle,ctx=140):
    m=re.search(re.escape(needle),t,re.I)
    print(f"  {name} {needle!r}: "+("…"+re.sub(r"\s+"," ",t[max(0,m.start()-ctx):m.end()+ctx]).strip()+"…" if m else "MISS"))
print("### Biopython MeltingTemp source (BSD reference impl):")
try:
    s=get("https://raw.githubusercontent.com/biopython/biopython/master/Bio/SeqUtils/MeltingTemp.py").decode("utf8","ignore")
    print("  bytes:",len(s))
    for n in ["SantaLucia","Owczarcy","Marmur"," Schildkraut","hygienic","Tm_NearestNeighbour","license","BSD","thermo"]:
        kw(s,"MeltingTemp",n,110)
except Exception as e: print("  ERR",type(e).__name__,str(e)[:80])
print("\n### biopython repo license:")
try:
    d=json.loads(get("https://api.github.com/repos/biopython/biopython"))
    print("  ",d["license"]["spdx_id"], d["stargazers_count"],"stars")
except Exception as e: print("  ERR",e)
print("\n### UK gov R1_M10 keywords:")
import subprocess
t=re.sub(r"\s+"," ",subprocess.run(["pdftotext","-","-"],input=get("https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf"),capture_output=True).stdout.decode("utf8","ignore"))
for n in ["0.38","W/mK","W/m K","mould index","Index","fRsi","surface temperature factor","Table","Annex","vapour resistance","sd-value","Breathability"]:
    kw(t,"gov",n,130)
print("\n### Mosart condensation tool inputs:")
m=re.sub(r"(?is)<(script|style).*?</\1>"," ",get("https://mosartgroup.com/tools/condensation-dew-point").decode("utf8","ignore"))
m=re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",m))
for n in ["Dew point","U-value","fRsi","Glaser","Monthly","Compare","Material","Layer","Download","result"]:
    kw(m,"mosart",n,120)
print("\n### Promega Biomath features:")
p=re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",get("https://www.promega.com/resources/tools/biomath/").decode("utf8","ignore")))
for n in ["Melting Temperature","Tm","nearest","Calculate","primer","dsDNA"]:
    kw(p,"promega",n,110)
