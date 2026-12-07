import json,re,urllib.parse,urllib.request,time
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"
def gh(q,kind="repositories",n=8):
    u=f"https://api.github.com/search/{kind}?per_page={n}&sort=stars&q="+urllib.parse.quote(q)
    d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=45))
    print(f"\n## {kind}: {q}  total={d['total_count']}")
    for it in d["items"][:n]:
        if kind=="repositories":
            print(f"   {it['full_name']:42s}★{it['stargazers_count']:<5}{(it['language'] or '-')[:12]:13s}{(it['description'] or '')[:80]}")
            print(f"      {it['html_url']}  pushed {it['pushed_at'][:10]}")
        else:
            print(f"   {it['repository']['full_name']:38s} {it['path']}")
def npm(q,n=6):
    u="https://registry.npmjs.org/-/v1/search?size=%d&text="%n+urllib.parse.quote(q)
    d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=45))
    print(f"\n## npm: {q} total={d['total'] if isinstance(d.get('total'),int) else len(d['objects'])}")
    for o in d["objects"][:n]:
        p=o["package"]; print(f"   {p['name']:34s} v{p['version']:9s} {(p.get('description') or '')[:78]}")
for q in ["glaser condensation","hygrothermal building","sallen-key filter design","active filter designer","primer dimer thermodynamic","oligo tm calculator nearest neighbor","dna nearest neighbor thermodynamics","pump npsh calculator","hazen-williams darcy"]:
    gh(q); time.sleep(2)
for q in ["primd","primer3","oligotm","nearest-neighbor dna","glaser","sallen-key"]:
    try: npm(q,5)
    except Exception as e: print(f"\n## npm {q} ERR {str(e)[:60]}")
    time.sleep(1)
