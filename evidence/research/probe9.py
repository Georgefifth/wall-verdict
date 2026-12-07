import re,urllib.request
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"
def clean(u):
    raw=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=70).read(1500000)
    return re.sub(r"\s+"," ",re.sub(r"(?is)<(script|style).*?</\1>"," ",re.sub(r"<[^>]+>"," ",raw.decode("utf8","ignore"))))
def show(lab,u,needles):
    try:
        t=clean(u); print(f"\n### {lab}  [{len(t)} ch]")
        for n in needles:
            m=re.search(re.escape(n),t,re.I)
            print(f"   {n!r}: "+("OK …"+t[max(0,m.start()-90):m.end()+130].strip()+"…" if m else "MISS"))
    except Exception as e: print(f"\n### {lab} ERR {type(e).__name__} {str(e)[:70]}")
show("SnapGene pricing","https://www.snapgene.com/pricing",["Student","Academic","$149","$360","Per Year"])
show("Promega Biomath","https://www.promega.com/resources/tools/biomath/",["Melting","Oligo Tm","Primer","GC","Calculate Tm","Annealing"])
show("PrecisePrimer PMC4086104","https://pmc.ncbi.nlm.nih.gov/articles/PMC4086104/",["web-based","upload","nearest neighbor","free","open source"])
show("BetterBuilding","https://betterbuilding.io/hygrothermal-moisture-modelling-better-building",["ISO 13788","ASHRAE 160","Login","Book a demo","WUFI"])
show("IDT oligoanalyzer alt","https://eu.idtdna.com/calc/analyzer",["OligoAnalyzer","Tm","hairpin"])
show("thermtest u-value","https://thermtest.com/u-value-calculator",["U-value","calculate","login"])
