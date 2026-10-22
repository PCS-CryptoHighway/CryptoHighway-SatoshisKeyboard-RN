# Blok 259 mutation: each line breaks one promise of the OFFLINE layer; tests/grafikCevrimdisi259 must go red.
import subprocess
T='src/sk/terminal/__tests__/grafikCevrimdisi259.test.tsx'
G='src/sk/terminal/grafik/SkTerminalGrafigi.tsx'; C='src/sk/terminal/grafik/cevrimdisi.ts'; Y='src/sk/terminal/dil/yerli.json'
M=[(G,"cevrimdisi && styles.soluk, ","",'soluk yok'),
(C,"return tik.zaman >= g.zaman ? tik : g;","return tik;",'hep tik'),
(C,".padStart(2, '0')","",'dakika dolgusu yok'),
(G,"const katman = cevrimdisi ?","const katman = !cevrimdisi ?",'katman ters'),
(G,"sonGercekNokta(tik, gecmis.data ?? [])","sonGercekNokta(tik, [])",'gecmis yok sayildi'),
(C,"  nokta\n    ? tTf(","  false\n    ? tTf(",'hep canliYok'),
(Y,'"%d sa %@ dk"','"%d sa %@ dk önce"','TR yas metni'),
(Y,'"OFFLINE · last seen %@ · %@ ago"','"last seen %@ · %@ ago"','OFFLINE sözü yok')]
red=0
for f,a,b,ad in M:
    s=open(f).read(); assert a in s,(f,a)
    open(f,'w').write(s.replace(a,b,1))
    try: r=subprocess.run(['npx','jest','--no-cache',T],capture_output=True,text=True)
    finally: open(f,'w').write(s)
    ok=r.returncode!=0; red+=ok; print('RED' if ok else 'GREEN!!',ad)
print(f'{red}/{len(M)}')
