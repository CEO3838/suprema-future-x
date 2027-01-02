#!/usr/bin/env python3
"""Riscrive sitemap.xml: pagine fisse + tutti i Point attivi (chiesti al motore sfx-point, azione point_mappa).
Se il motore non risponde, la mappa resta com'è (nessun Point viene tolto per errore)."""
import json, re, sys, urllib.request
API = "https://evqtdeuunzdywpbynvwb.supabase.co/functions/v1/sfx-point"
FISSE = [("", "1.0"), ("abbonamento/", "0.8"), ("abbonamento/lancio/", "0.8"), ("documenti.html", "0.3")]
try:
    req = urllib.request.Request(API, data=json.dumps({"action": "point_mappa"}).encode(), method="POST",
                                 headers={"Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=30))
    assert r.get("status") == "success" and isinstance(r.get("point"), list)
except Exception as e:
    print("Motore non raggiungibile, mappa invariata:", e); sys.exit(0)
righe = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for p, pr in FISSE:
    righe.append(f"  <url><loc>https://supremafuturex.com/{p}</loc><priority>{pr}</priority></url>")
for x in r["point"]:
    i = str(x.get("id", ""))
    if not re.fullmatch(r"[a-z0-9-]{3,40}", i): continue
    agg = str(x.get("agg") or "")[:10]
    lm = f"<lastmod>{agg}</lastmod>" if re.fullmatch(r"\d{4}-\d\d-\d\d", agg) else ""
    righe.append(f"  <url><loc>https://supremafuturex.com/point/?id={i}</loc>{lm}<priority>0.6</priority></url>")
righe.append("</urlset>")
open("sitemap.xml", "w", encoding="utf-8").write("\n".join(righe) + "\n")
print("Point nella mappa:", len(r["point"]))
