import re,sys
s=open('index.html').read(); f=open('proposte/landing-v44-sezioni.html').read()
m=f.index('<!-- ====== SOSTITUZIONE SEC-MAT')
add,sost=f[:m],f[m:]
css=add[add.index('<style>'):add.index('</style>')+8]
lead=add[add.index('<!-- SEC-LEAD'):add.index('<!-- SEC-TEST')]
test=add[add.index('<!-- SEC-TEST'):add.index('<script>\n/* V44')]
js=add[add.index('<script>\n/* V44'):]
css2=sost[sost.index('<style>'):sost.index('</style>')+8]
sec2=sost[sost.index('<!-- SEC-MAT'):sost.index('</section>',sost.index('<!-- SEC-MAT'))+10]
js2=sost[sost.index('<script>\n/* Materiali'):sost.rindex('</script>')+9]
i=s.index('<!-- SEC-MAT'); j=s.index('</section>',i)+10; s=s[:i]+sec2+s[j:]
i=s.index('<script>\n/* Materiali pubblici (V36)'); j=s.index('</script>',i)+9; s=s[:i]+js2+s[j:]
for a,b in [('</head>',css+css2+'\n</head>'),('<!-- SEC-06 · SUPREMA GOLD CARD -->',lead+'<!-- SEC-06 · SUPREMA GOLD CARD -->'),('<!-- SEC-11 · FEEDBACK E NEWSLETTER -->',test+'<!-- SEC-11 · FEEDBACK E NEWSLETTER -->'),('</body>',js+'\n</body>')]:
    assert s.count(a)==1,a; s=s.replace(a,b,1)
open(sys.argv[1],'w').write(s)
if len(sys.argv)>2:
    a=re.sub(r'<script defer src="https://cloud\.umami\.is/script\.js"[^>]*></script>','',s)
    a=a.replace('href="documenti.html','href="https://supremafuturex.com/documenti.html')
    a=re.sub(r'<title>[^<]*</title>','<title>Anteprima novità landing</title>',a,count=1)
    demo=open(sys.argv[2]).read()
    a=re.sub(r'(<body[^>]*>)',lambda m:m.group(1)+demo,a,count=1)
    open(sys.argv[3],'w').write(a)
