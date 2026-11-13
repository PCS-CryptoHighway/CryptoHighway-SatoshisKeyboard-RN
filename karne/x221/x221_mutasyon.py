#!/usr/bin/env python3
"""RN X221 (iOS X102 + X208 + X212 eşi) — `sayi/__tests__/x221-eksen.test.ts` + `train/__tests__/grafik.test.tsx` (B16 · B17)
sınavlarının mutasyon sınavı. Her mutant tek değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır
(`finally`): koşarken bu dosyalar DÜZENLENMEZ. Her jest `perl alarm 300` sınırıyla. R-16 `train_p16_mutasyon.py` yöntemi.

Kullanım (kök RN-x221): SK_IOS_KOK=… SK_IOS_REF=… SK_SUNUCU_KOK=… SK_SERVER_DIR=… SK_SERVER_REF=… \
  python3 karne/x221/x221_mutasyon.py [kod …]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
G = 'src/sk/sayi/eksenGizle.ts'
T = 'src/sk/ekranlar/train/grafik/sayfa.ts'
M_ = 'src/sk/terminal/grafik/grafikSayfasi.ts'
H = 'android/app/src/main/assets/charts/grafik.html'
B = 'src/sk/ekranlar/train/grafik/TrainGrafigi.tsx'
TESTLER = ['src/sk/sayi/__tests__/x221-eksen.test.ts', 'src/sk/ekranlar/train/__tests__/grafik.test.tsx']

M = [
    # GIZLE_JS
    ('G1 oran aşağı yuvarlanır', G, "return {G:m.slice().sort(function(x,y){return x-y;}),r:Math.ceil(r/k)*k};", "return {G:m.slice().sort(function(x,y){return x-y;}),r:Math.floor(r/k)*k};"),
    ('G2 merkezin kendi etiketi gizlenir', G, "if(p!==g.G[i]&&Math.abs(p-g.G[i])<g.G[i]*g.r)return true;", "if(Math.abs(p-g.G[i])<g.G[i]*g.r)return true;"),
    ('G3 yuvarlak olmayan da gizlenir', G, "if(!g||!g.G.length||!(g.r>0)||!yuvarlak(p))return false;", "if(!g||!g.G.length||!(g.r>0))return false;"),
    ('G4 yalnız ilk merkez', G, "for(var i=0;i<g.G.length;i++){if(p!==g.G[i]", "for(var i=0;i<1;i++){if(p!==g.G[i]"),
    ('G5 küme sınırı kapalı', G, "if(p!==L&&Math.abs(p-L)<L*r&&yuvarlak(p))s.push(p);", "if(p!==L&&Math.abs(p-L)<=L*r*1.02&&yuvarlak(p))s.push(p);"),
    ('G6 ızgara kaba (adım ×10)', G, "us=Math.floor(Math.log(alt)/Math.LN10)-3", "us=Math.floor(Math.log(alt)/Math.LN10)-2"),
    ('G7 küme sayılmaz, her tikte yaz', G, "  if(yazili===null)return true;if(yazili===yeni)return false;", "  if(true)return true;if(yazili===yeni)return false;"),
    ('G8 aynı küme yine yazılır', G, "for(var i=0;i<a.length;i++){if(a[i]!==b[i])return true;}return false;};", "for(var i=0;i<a.length;i++){if(a[i]!==b[i])return true;}return true;};"),
    ('G9 ölçüm en büyük merkezde', G, "var c=Math.min.apply(null,ok)", "var c=Math.max.apply(null,ok)"),
    ('G10 pay 9', G, "export const GIZLE_PAYI = 18;", "export const GIZLE_PAYI = 9;"),
    # Train sayfası
    ('T1 canlı fiyat merkez değil', T, "if(yazilanCanli!==null)m.push(yazilanCanli);", ""),
    ('T2 canlı tikte her tik ölçülür', T, "  if(gz.r>0&&GZ.yenidenYaz(yazilanCanli,m.close,gz.r)){yazilanCanli=m.close;gizleyiPlanla();}", "  {yazilanCanli=m.close;gizleyiPlanla();}"),
    ('T3 canlı tik hiç ölçülmez', T, "  if(gz.r>0&&GZ.yenidenYaz(yazilanCanli,m.close,gz.r)){yazilanCanli=m.close;gizleyiPlanla();}", ""),
    ('T4 çizgi etiketi merkez değil', T, "if(cizgiler[id].etiket)m.push(cizgiler[id].fiyat);", ""),
    ('T5 veri yazılınca ölçülmez', T, "  chart.timeScale().fitContent();\n  planla();\n  gizleyiPlanla();", "  chart.timeScale().fitContent();\n  planla();"),
    ('T6 biçimleyici gizlemesiz', T, "var fiyatBicim=function(p){return GZ.gizli(p,gz)?'':EKSEN(", "var fiyatBicim=function(p){return EKSEN("),
    # Terminal sayfası
    ('M1 canlı fiyat merkez değil', M_, "if(sonKapanis!==null)m.push(sonKapanis);", ""),
    ('M2 canlı tikte her tik ölçülür', M_, "    if(gz.r>0&&GZ.yenidenYaz(yazilanCanli,m.close,gz.r)){yazilanCanli=m.close;gizleyiPlanla();}}", "    {yazilanCanli=m.close;gizleyiPlanla();}}"),
    ('M3 çizgi merkez değil', M_, "cizgiFiyatlari=liste.map(function(c){return c.fiyat;});", ""),
    ('M4 biçimleyici gizlemesiz', M_, "var fiyatBicim=function(p){return GZ.gizli(p,gz)?'':EKSEN(", "var fiyatBicim=function(p){return EKSEN("),
    ('M5 veri yazılınca ölçülmez', M_, "    sonKapanis=n?d[n-1].close:null;gizleyiPlanla();},", "    sonKapanis=n?d[n-1].close:null;},"),
    # Classic grafik.html
    ('H1 kopya ayrıştı', H, "r:Math.ceil(r/k)*k};", "r:Math.floor(r/k)*k};"),
    ('H2 canlı fiyat merkez değil', H, "GZ.olc(seri, sonKapanis !== null ? [sonKapanis] : [], GPAY)", "GZ.olc(seri, [], GPAY)"),
    ('H3 canlı tikte her tik ölçülür', H, "sonKapanis !== null && gz.r > 0 && GZ.yenidenYaz(yazilanCanli, sonKapanis, gz.r)", "sonKapanis !== null"),
    ('H4 biçimleyici gizlemesiz', H, "return GZ.gizli(p, gz) ? '' : EKSEN(p, hane, ayr[0], ayr[1]);", "return EKSEN(p, hane, ayr[0], ayr[1]);"),
    # X212
    ('X1 eski seri boşaltılmaz', B, "    calistir(komut('veri', []));\n", ""),
    ('X2 veri yokken de boşaltır', B, "    if (yazili.current.n === 0) return;\n    calistir(komut('veri', []));", "    calistir(komut('veri', []));"),
    # X3 ilk turda kaçtı: ayrı `[anahtar]` efekti eşdeğerdi (aşağıdaki efekt `veriYaz` anahtara bağlı olduğu için zaten
    # koşuyordu) → efekt kaldırıldı, mutant mevcut yolu bozar.
    ('X3 anahtar değişince beklenir', B, "    if (hazir && etkin) veriYaz(true);\n  }, [hazir, sayfa, etkin, veriYaz]);", "    if (hazir && etkin) veriYaz(true);\n    // eslint-disable-next-line react-hooks/exhaustive-deps\n  }, [hazir, sayfa, etkin]);"),
    ('X4 boşaltma yazılanı sıfırlamaz', B, "    yazili.current = { n: 0, ilk: null, son: null };\n  }, [calistir]);", "  }, [calistir]);"),
]


def kos() -> int:
    return subprocess.run(['perl', '-e', 'alarm 300; exec @ARGV', 'npx', 'jest', '--no-cache', '--testTimeout=60000', *TESTLER],
                          cwd=KOK, capture_output=True, text=True).returncode


SECIM = set(sys.argv[1:])
if SECIM:
    M = [m for m in M if m[0].split()[0] in SECIM]
if kos() != 0:
    sys.exit('taban yeşil değil')
print('taban yeşil', flush=True)
tuttu = 0
for ad, yol, eski, yeni in M:
    p = KOK / yol
    orj = p.read_text()
    if orj.count(eski) != 1:
        print(f'{ad}: ÇAPA {orj.count(eski)}', flush=True)
        continue
    try:
        p.write_text(orj.replace(eski, yeni))
        k = kos()
    finally:
        p.write_text(orj)
    tuttu += k != 0
    print(f"{ad}: {'TUTTU' if k != 0 else 'KAÇTI'}", flush=True)
print(f'{tuttu}/{len(M)}')
