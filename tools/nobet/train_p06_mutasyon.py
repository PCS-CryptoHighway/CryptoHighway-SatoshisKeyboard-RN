#!/usr/bin/env python3
"""RN R-5 (TRAIN-ESLIK dalga 1, P06 `zamana-yayma`) — `__tests__/p06.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r5): SK_SERVER_DIR=<Server worktree> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p06_mutasyon.py [kod …]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
Z = T + 'kalip/zamanaYayma/'
S, V, K, P = Z + 'sunum.ts', Z + 'P06.tsx', Z + 'kip.ts', Z + 'IkiPlanTablosu.tsx'
TEST = T + '__tests__/p06.test.tsx'

M = [
    ('S1 başlık önde eski kayıttan', S, "const onde = nesneMi(k.defterFarki) ? metinAl(k.defterFarki.onde) : metinAl(s.onde);", "const onde = metinAl(s.onde);"),
    ('S2 berabere işaretli', S, "tf('sk.train.ikiplan.berabere', gap === null ? BOS : para(gap))", "tf('sk.train.ikiplan.berabere', gap === null ? BOS : pnl(gap))"),
    ('S3 ücret eksisiz', S, "(pnlRolu(p1x) === 'soluk' ? para(p1x) : `-${para(p1x)}`)", "para(p1x)"),
    ('S4 kaba eşiği 1000 dahil', S, "fiyatHane(f, f > 1000 ? 0 : 2)", "fiyatHane(f, f >= 1000 ? 0 : 2)"),
    ('S5 dip–tepe yüzdesi işaretli', S, "yuzdeMetni(yuzde, dil(), 2).replace('+', '')", "yuzdeMetni(yuzde, dil(), 2)"),
    ('S6 SOL adet hanesi 5', S, "({ BTC: 6, ETH: 5, SOL: 3 }", "({ BTC: 6, ETH: 5, SOL: 5 }"),
    ('S7 ortalama piyasa hanesi', S, "satir('sk.train.ikiplan.ortUcret', p => duz(ile(sayi(p.ort), x => fiyatHane(x, 2)))),", "satir('sk.train.ikiplan.ortUcret', p => duz(ile(sayi(p.ort), piyasaFiyati))),"),
    ('S8 en iyi sıfır işaretli', S, "export const usdPnl = (x: number): string => (yonRolu(x) === 'soluk' ? usdYaz(x, dil()) : usdIsaretli(x, dil()));", "export const usdPnl = (x: number): string => usdIsaretli(x, dil());"),
    ('S9 bayat önizleme özeti', S, "const p = o && ayniPlan(o.plan, secilen) ? o : null;", "const p = o;"),
    ('S10 ücret eşitse de iki', S, "return a === b ? a : `${a} · ${b}`;", "return `${a} · ${b}`;"),
    ('S11 kilit sırası seçim önce', S, "  if (!beslemeCanli || cevrimdisi) return 'cevrimdisi';\n  if (secim === null) return 'secimYok';", "  if (secim === null) return 'secimYok';\n  if (!beslemeCanli || cevrimdisi) return 'cevrimdisi';"),
    ('S12 önizleme OFFLINE yok', S, "o !== null && Object.prototype.hasOwnProperty.call(o.canli, sembol) && o.canli[sembol] == null", "false"),
    ('S13 saat üstünde saniye', S, "if (s < 3_600) return `${iki(dk)}:${iki(sn)}`;", "if (s < 360_000) return `${iki(dk)}:${iki(sn)}`;"),
    ('S14 sıfırda ENDING yerine 00:00', S, "  if (g.turBitisMs === null) return t('sk.train.ikiplan.kapaniyor');\n", ""),
    ('S15 canlı yokken değer kalır', S, "const deger = (x: number | null): Hucre => ({ ...parasal(canli(x)), rol: canliVar ? 'metin' : 'soluk' });", "const deger = (x: number | null): Hucre => parasal(x);"),
    ('S16 net canlı kapısı yok', S, "simdi: yonlu(canli(a.net)), parcali: yonlu(canli(b.net))", "simdi: yonlu(a.net), parcali: yonlu(b.net)"),
    ('S17 aralık uzun tekil/çoğul ters', S, "case 'h': return tf(n === 1 ? 'sk.train.yayma.birim.saat' : 'sk.train.yayma.birim.saatler', s);", "case 'h': return tf('sk.train.yayma.birim.saat', s);"),
    ('S18 hepsi şimdi rolü vurgu', S, "{ now: 'menekse', spread: 'veri' }", "{ now: 'vurgu', spread: 'veri' }"),
    ('K1 P14 tek anahtarla', K, "P14_AYIRT_EDICI.every(a => anahtarlar.includes(a))", "P14_AYIRT_EDICI.some(a => anahtarlar.includes(a))"),
    ('K2 bozuk parça listesi kabul', K, "if (ti.length !== tut.length || pi.length !== par.length) return null;", ""),
    ('K3 P14 oynanır', K, "export const zamanaYaymaOynanirMi = (s: Sabitler): boolean => !p14Mu(Object.keys(s)) && yaymaKurulumu(s) !== null;", "export const zamanaYaymaOynanirMi = (s: Sabitler): boolean => true;"),
    # V1 (seçimsiz START) eşdeğer mutant: seçim yokken kilit zaten `secimYok` (aynı fonksiyonda `kilit !== null` döner) — çıkarıldı.
    ('V2 erteleme yok', V, "    }, ONIZLEME_ERTELEMESI_MS);", "    }, 0);"),
    ('V3 arkada da sorar', V, "const etkin = baglam.etkin && sefer.durum === 'ACIK' && !suruyor;", "const etkin = sefer.durum === 'ACIK' && !suruyor;"),
    ('V4 okuma hatası canlı sayılır', V, "const canliVar = g.canli !== null && baglam.okumaHatasi === null;", "const canliVar = g.canli !== null;"),
    ('V5 LEAVE eylemi yanlış', V, "{ eylem: 'birak' }", "{ secim: 'birak' }"),
    ('V6 koşu grafiği mum', V, "seri=\"cizgi\"", "seri=\"mum\""),
    ('V7 parçalı ortalama düz', V, "stil: 'kesik', baslik: t('sk.train.ikiplan.parcaliOrt')", "stil: 'duz', baslik: t('sk.train.ikiplan.parcaliOrt')"),
    ('V8 gövdede secim yok', V, "aralik: plan.aralik, secim });", "aralik: plan.aralik });"),
    ('V9 kurulum grafiği sabit dışı', V, "mumSayisi={k.kurulumMumSayisi}", "mumSayisi={40}"),
    ('V10 besleme son işlem canlı', V, "const beslemeCanli = besleme.hal === 'canli';", "const beslemeCanli = besleme.hal !== 'cevrimdisi';"),
    ('P1 PICK sütunu ters', P, "parcali={secim === parcaliP ?", "parcali={secim === simdiP ?"),
    ('P2 karne çizgisi yok', P, "{ek.length > 0 ? <View testID={`${testID}-cizgi`}", "{false ? <View testID={`${testID}-cizgi`}"),
    ('P3 not şablonsuz', P, "const m = s ? cumleMetni(s, ders.sonucCumleleri ?? {}) : null;", "const m = s ? s.anahtar : null;"),
    ('P4 ücret oranı okunmaz', P, "const oran = ders.sabitler?.FEE?.deger;", "const oran = undefined;"),
    ('R1 kayıt iskelet', T + 'kalip/kayit.tsx', "  'zamana-yayma': KalipZamanaYayma,", "  'zamana-yayma': KalipIskeleti,"),
    ('R2 START kip sormaz', T + 'bicim.ts', "  && (d.kalip !== 'zamana-yayma' || zamanaYaymaOynanirMi(d.sabitler));", ";"),
    ('R3 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P06: P06Bolumu,", "  P06: null,"),
]


def kos() -> int:
    return subprocess.run(['npx', 'jest', '--no-cache', '--testTimeout=60000', TEST], cwd=KOK, capture_output=True, text=True).returncode


SECIM = set(sys.argv[1:])  # isteğe bağlı: yalnız bu kodlu mutantlar (S2 V5 …)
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
