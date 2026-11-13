#!/usr/bin/env python3
"""RN Blok 573 (R-B Train grafiği) elle mutasyon: her mutant tek değişiklik, grafik.test koşar, kırmızı = tuttu. Dosya her turda geri yazılır."""
import subprocess, sys, os, pathlib
KOK = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2])
G = 'src/sk/ekranlar/train/grafik/'
T = 'src/sk/terminal/grafik/'
GT = 'src/sk/ekranlar/train/__tests__/grafik.test.tsx'
T149 = 'src/sk/terminal/__tests__/grafikHazir149.test.tsx'
M = [
 ('M1 mumSayisi 39', G+'sunum.ts', 'export const MUM_SAYISI = 40;', 'export const MUM_SAYISI = 39;'),
 ('M2 zaman payı 30', G+'sunum.ts', 'export const ZAMAN_EKSENI_PAYI = 32;', 'export const ZAMAN_EKSENI_PAYI = 30;'),
 ('M3 tik hacmi sıfırlanır', G+'sunum.ts', '        ...son,\n        high:', '        ...son,\n        hacim: 0,\n        high:'),
 ('M4 yeni mum floor yerine ceil', G+'sunum.ts', 'const bas = Math.floor(simdi / aralikSn) * aralikSn;', 'const bas = Math.ceil(simdi / aralikSn) * aralikSn;'),
 ('M5 konum en az 1 yok', G+'sunum.ts', 'yukseklik: Math.max(1, Math.abs(y1 - y2))', 'yukseklik: Math.abs(y1 - y2)'),
 ('M6 mum fitil denetimi yok', G+'sunum.ts', "!(m.high >= Math.max(m.open, m.close)) ||", ''),
 ('M7 OFFLINE renk ters', G+'sunum.ts', '    ? { yukselen: soluk, dusen: soluk }\n    : { yukselen: veri, dusen: zarar };', '    ? { yukselen: veri, dusen: zarar }\n    : { yukselen: soluk, dusen: soluk };'),
 ('M8 ay aralığı kabul', G+'sunum.ts', "    default:\n      return null;\n  }\n};", "    case 'M':\n      return n * 2_592_000;\n    default:\n      return null;\n  }\n};"),
 ('M9 geri çekilme tavanı 60', G+'sunum.ts', 'taban: 1, tavan: 30', 'taban: 1, tavan: 60'),
 ('M10 4xx kalıcı değil', G+'sunum.ts', "return n === 'hesapGerekli' || n === 'istekReddi' ? 'kalici' : 'hata';", "return n === 'hesapGerekli' ? 'kalici' : 'hata';"),
 ('M11 503 ulaşılamadı', G+'sunum.ts', "if (d === 503) return 'kaynakYok';", ''),
 ('M12 isaretY tek tur', G+'sunum.ts', 'for (let n = 0; n < cizgiler.length; n++) {', 'for (let n = 0; n < Math.min(1, cizgiler.length); n++) {'),
 ('M13 sayfa: kırpma yok', G+'sayfa.ts', "kes=K.kirp(k,alan);", "kes=k;"),
 ('M14 sayfa: eksen genişliği düşülmez', G+'sayfa.ts', 'width:Math.max(0,W-eksen-bx)', 'width:Math.max(0,W-bx)'),
 ('M15 sayfa: bant başlangıcı x1', G+'sayfa.ts', 'bx=Math.max(0,(xb+xa)/2)', 'bx=Math.max(0,xa)'),
 ('M16 sayfa: bar önceliği yok', G+'sayfa.ts', "var m=(b.baslangicSn!=null?K.barMumlari(b.baslangicSn,acilislar):null)||", "var m="),
 ('M17 sayfa: fiyat ekseni sürüklemesi açık', G+'sayfa.ts', 'axisPressedMouseMove:{time:true,price:false}', 'axisPressedMouseMove:{time:true,price:true}'),
 ('M18 sayfa: log eksen yok', G+'sayfa.ts', 'mode:LC.PriceScaleMode.Logarithmic,', ''),
 ('M19 sayfa: hacim rengi ters', G+'sayfa.ts', 'return K.hacimYuksek(v,h.ortalama)?renk.hacimYuksek:renk.hacimDusuk;', 'return K.hacimYuksek(v,h.ortalama)?renk.hacimDusuk:renk.hacimYuksek;'),
 ('M20 sayfa: ölçek kapsamı yok', G+'sayfa.ts', 'seri.applyOptions({autoscaleInfoProvider:KAPSAM(r)});', ''),
 ('M21 sayfa: dikey kesir yok', G+'sayfa.ts', 'var dx=K.dikeyX(x0,x(da.acilis+d.aralikSn),da.kesir);', 'var dx=x0;'),
 ('M22 sayfa: ölçek her seferinde', G+'sayfa.ts', 'if(o!==sonOlcek){sonOlcek=o;', 'if(true){sonOlcek=o;'),
 ('M23 sayfa: eksen etiketi hep açık', G+'sayfa.ts', 'axisLabelVisible:c.eksenEtiketi!==false', 'axisLabelVisible:true'),
 ('M24 sayfa: işaret etiket kaçışı yok', G+'sayfa.ts', 'K.isaretY(uc,s.yukari,a.isaretPayi,cy,a.cizgiEtiketi)', 'K.isaretY(uc,s.yukari,a.isaretPayi,[],a.cizgiEtiketi)'),
 ('M25 KATMAN_JS kirp sınırı', G+'sayfa.ts', "if(!(h>0)||!(a>u))return null;return {y:u,yukseklik:a-u};", "if(!(a>u))return null;return {y:u,yukseklik:a-u};"),
 ('M26 köprü: </ kaçışı yok', G+'kopru.ts', ".replace(/<\\//g, '<\\\\/')", ''),
 ('M27 çevirici: alan sınırı yok', G+'kopru.ts', "if (!o || !(y >= 0) || !(y <= o.alan)) return null;\n    return logFiyat", "if (!o) return null;\n    return logFiyat"),
 ('M28 çevirici: sıfır fiyat kabul', G+'kopru.ts', 'c(fiyat !== null && fiyat > 0 ? fiyat : null);', 'c(fiyat);'),
 ('M29 bileşen: IV yokken istek', G+'TrainGrafigi.tsx', "      if (aralik === null) {\n        setNot('kaynakYok');\n        return 'kalici';\n      }\n", ''),
 ('M30 bileşen: tik kısılmaz', G+'TrainGrafigi.tsx', '      if (bekleyenTik.current) return;\n', ''),
 ('M31 bileşen: yeni mumda yeniden istek yok', G+'TrainGrafigi.tsx', '        setUyandirma(u => u + 1);\n      }\n    },', '      }\n    },'),
 ('M32 bileşen: perp spot tik alır', G+'TrainGrafigi.tsx', '    if (perp || !etkin || !hazir) return;', '    if (!etkin || !hazir) return;'),
 ('M33 bileşen: soluk örtü yok', G+'TrainGrafigi.tsx', '  const ortu = cevrimdisi && mumVar && not', '  const ortu = false && mumVar && not'),
 ('M34 bileşen: 40 yerine sabit 50', G+'TrainGrafigi.tsx', '  mumSayisi = MUM_SAYISI,', '  mumSayisi = 50,'),
 ('M35 bileşen: boş yanıt mumları siler', G+'TrainGrafigi.tsx', '        else if (yeni.length)\n          mumlar.current = gecmisBirlestir', '        else\n          mumlar.current = gecmisBirlestir'),
 ('M36 bileşen: cizimYok satırı yok', G+'TrainGrafigi.tsx', "    if (cizimYok) return t('sk.terminal.grafik.cizimYok');\n", ''),
 ('M37 bileşen: ortalama rengi OFFLINE amber kalır', G+'TrainGrafigi.tsx', 'ortalama: cevrimdisi ? mumRengi.yukselen : r.amber,', 'ortalama: r.amber,'),
 # Emülatör turunda bulunan üç kusurun onarımları (B10–B12 + gecmisBirlestir tablosu).
 ('M38 bileşen: yükleme olayı hazırı siler', G+'TrainGrafigi.tsx', '          androidLayerType="hardware"', '          onLoadStart={() => setSayfa(0)}\n          androidLayerType="hardware"'),
 ('M39 bileşen: yeniden yüklenen sayfa kurulmaz', G+'TrainGrafigi.tsx', '          setSayfa(n => n + 1);', '          setSayfa(1);'),
 ('M40 bileşen: yanıt bayat hazırla yazılır', G+'TrainGrafigi.tsx', '        veriYazGuncel.current(false);', '        veriYaz(false);'),
 ('M41 bileşen: bayat yanıt canlı mumu siler', G+'TrainGrafigi.tsx', 'mumlar.current = gecmisBirlestir(mumlar.current, yeni, mumSayisi);', 'mumlar.current = yeni;'),
 ('M42 birleştirme penceresi yok', G+'sunum.ts', 'return birlesik.length > n ? birlesik.slice(birlesik.length - n) : birlesik;', 'return birlesik;'),
 # X150 son görülen (KARAR 97): gerçek son tik ya da son KAPANMIŞ mum.
 ('M43 son görülen oluşan mumu kullanır', G+'sunum.ts', 'if (yanit[i].kapanis * 1000 <= simdiMs) {', 'if (true) {'),
 ('M44 son görülen hep mum (tik ezilir)', G+'sunum.ts', 'return tik.zaman >= g.zaman ? tik : g;', 'return g;'),
 ('M45 son görülen eşit anda mum', G+'sunum.ts', 'return tik.zaman >= g.zaman ? tik : g;', 'return tik.zaman > g.zaman ? tik : g;'),
 ('M46 perp spot tiki son görülene karışır', G+'TrainGrafigi.tsx', '      const nokta = perp\n        ? null\n        : sonGorulen(', '      const nokta = false\n        ? null\n        : sonGorulen('),
 # iOS 578 ölçümü: yanıtın son mumu (önbellek anında oluşan) son görülen kaynağı değil; kaynak birleşik dizi değil yanıt.
 ('M54 son görülen yanıtın son mumunu da alır', G+'sunum.ts', 'for (let i = yanit.length - 2; i >= 0; i--) {', 'for (let i = yanit.length - 1; i >= 0; i--) {'),
 ('M55 son görülen birleşik diziden', G+'TrainGrafigi.tsx', 'sonGorulen(beslemeSaati.son(sembol), yanitMumlari.current, simdi)', 'sonGorulen(beslemeSaati.son(sembol), mumlar.current, simdi)'),
 # iOS 578 eşi: bayat yanıtın son mumu yerelle birleşir (BIRLESTIR tablosu).
 ('M50 birleşik kapanış yanıtın', G+'sunum.ts', '      close: y.close,', '      close: sonYeni.close,'),
 ('M51 birleşik tepe yanıtın', G+'sunum.ts', '      high: Math.max(sonYeni.high, y.high),', '      high: sonYeni.high,'),
 ('M52 birleşik hacim yanıtın', G+'sunum.ts', '      hacim: Math.max(sonYeni.hacim, y.hacim),', '      hacim: sonYeni.hacim,'),
 ('M53 son mum birleşmez', G+'sunum.ts', '    if (y.acilis !== sonYeni.acilis) continue;', '    if (true) continue;'),
 # X149 terminal grafiği hazır yarışı (sınav: grafikHazir149).
 ('M47 terminal: yükleme olayı hazırı siler', T+'SkTerminalGrafigi.tsx', '        androidLayerType="hardware"', '        onLoadStart={() => setSayfa(0)}\n        androidLayerType="hardware"', T149),
 ('M48 terminal: yeniden yüklenen sayfa kurulmaz', T+'SkTerminalGrafigi.tsx', "setSayfa(n => n + 1)", "setSayfa(1)", T149),
 ('M49 terminal: kuruluş sayfa sayısına bağlı değil', T+'SkTerminalGrafigi.tsx', '  }, [hazir, sayfa, odakta, gecmis.data, ayar, sembol, calistir]);', '  }, [hazir, odakta, gecmis.data, ayar, sembol, calistir]);', T149),
]
env = dict(os.environ)
sonuc = []
for ad, dosya, eski, yeni, *sinav in M:
    sinav = sinav[0] if sinav else GT
    p = KOK / dosya
    orj = p.read_text()
    if orj.count(eski) != 1:
        sonuc.append((ad, f'ÇAPA {orj.count(eski)}')); print(ad, 'ÇAPA', orj.count(eski), flush=True); continue
    p.write_text(orj.replace(eski, yeni))
    try:
        r = subprocess.run(['npx', 'jest', sinav, '--silent'], cwd=KOK, env=env, capture_output=True, text=True)
        durum = 'TUTTU' if r.returncode != 0 else 'KAÇTI'
    finally:
        p.write_text(orj)
    sonuc.append((ad, durum)); print(ad, durum, flush=True)
tut = sum(1 for _, d in sonuc if d == 'TUTTU')
print(f'== {tut}/{len(M)} tuttu')
