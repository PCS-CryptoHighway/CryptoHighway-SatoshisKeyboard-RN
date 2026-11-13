#!/usr/bin/env python3
"""RN R-14 (TRAIN-ESLIK dalga 2, P14 `zamana-yayma` «Valuation pace») — `__tests__/p14.test.tsx` sınavının mutasyon sınavı.
Her mutant tek değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar
DÜZENLENMEZ. R-5 `train_p06_mutasyon.py` yöntemi.

Kullanım (kök RN-r14): SK_SERVER_DIR=<Server worktree> SK_SERVER_REF=<ref> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p14_mutasyon.py [kod …]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
Z = T + 'kalip/zamanaYayma/'
S, V, R, I, X = Z + 'p14Sunum.ts', Z + 'P14.tsx', Z + 'P14Parcalar.tsx', Z + 'IkiPlanTablosu.tsx', Z + 'index.tsx'
TEST = T + '__tests__/p14.test.tsx'

M = [
    ('S1 kurulum P14 kipi sormaz', S, "  if (!p14Mu(Object.keys(s))) return null;\n  const metin", "  const metin"),
    ('S2 alım bölgesi sınırı yok', S, "if (typeof z !== 'number' || !Number.isFinite(z) || z < 0 || z > 100) return null;", "if (typeof z !== 'number') return null;"),
    ('S3 bozuk adım listesi kabul', S, "if (ti.length !== tut.length || ni.length !== adm.length) return null;", ""),
    ('S4 plan rolleri ters', S, "{ flat: PLAN_ROLU.now, paced: PLAN_ROLU.spread }", "{ flat: PLAN_ROLU.spread, paced: PLAN_ROLU.now }"),
    ('S5 başlangıç adları ters', S, "ham === 'gentle' ? t('sk.train.p14.baslangic.yumusak') : ham === 'catch' ? t('sk.train.p14.baslangic.yetis') : BOS",
     "ham === 'gentle' ? t('sk.train.p14.baslangic.yetis') : ham === 'catch' ? t('sk.train.p14.baslangic.yumusak') : BOS"),
    ('S6 pahalı zarar rengi', S, "(b === 'ucuz' ? 'veri' : 'soluk')", "(b === 'ucuz' ? 'veri' : b === 'pahali' ? 'zarar' : 'soluk')"),
    ('S7 pay başlangıçtan değil', S, "const pay = baslangic === 'gentle' ? g.pay.gentle : baslangic === 'catch' ? g.pay.catch : null;", "const pay = g.pay.gentle;"),
    ('S8 bayat önizleme kabul', S, "o && ayniP14Plan(o.plan, plan) ? o : null", "o"),
    ('S9 başlangıç eşleşmede yok', S, "a.aralik === b.aralik && a.baslangic === b.baslangic", "a.aralik === b.aralik"),
    ('S10 kilit gösterge önce', S, "  if (k.o === null) return BOS;\n  if (k.o.gosterge === null) return t('sk.train.p14.gostergeYok');\n  if (k.secim === null) return t('sk.train.yayma.secimYok');",
     "  if (k.o === null) return BOS;\n  if (k.secim === null) return t('sk.train.yayma.secimYok');\n  if (k.o.gosterge === null) return t('sk.train.p14.gostergeYok');"),
    ('S11 önizleme hatası OFFLINE değil', S, "if (!k.beslemeCanli || k.onizlemeHatali || ", "if (!k.beslemeCanli || "),
    ('S12 seçili coin canlı kontrolü yok', S, " || (k.o !== null && k.o.canli[k.sembol] == null)) return", ") return"),
    ('S13 ret satırı canlı sözü yok', S, "h.tur === 'fiyatYok' ? t('sk.train.p14.kur.alimYokCanli')\n    : ", ""),
    ('S14 adım anında da sayar', S, "return kalan > 0 ? { evre: 'siradaki', kalanMs: kalan } : { evre: 'adimAni' };", "return { evre: 'siradaki', kalanMs: kalan };"),
    ('S15 bitti turu sayar', S, "  if (g.turBitisMs !== null) return { evre: 'tamam' };\n", ""),
    ('S16 OFFLINE satırı canlıda da', S, "cevrimdisiSatirMs !== null && !canliVar && simdiMs >= cevrimdisiSatirMs", "cevrimdisiSatirMs !== null && simdiMs >= cevrimdisiSatirMs"),
    ('S17 VOID satırı tam yazılır', S, "  if (not === 'void') return notEtiketi('void');\n", ""),
    ('S18 pay notla birlikte', S, "  else if (s.pay > 0) parca.push(", "  if (s.pay > 0) parca.push("),
    ('S19 kayıt etiketi yok', S, "  if (s.kayit) parca.push(t('sk.train.p14.defter.kayit'));\n", ""),
    ('S20 canlısız değer kalır', S, "simdi: deger(canli(a.deger)), parcali: deger(canli(b.deger))", "simdi: deger(a.deger), parcali: deger(b.deger)"),
    ('S21 canlısız net kalır', S, "simdi: yonluUsd(canli(a.net)), parcali: yonluUsd(canli(b.net))", "simdi: yonluUsd(a.net), parcali: yonluUsd(b.net)"),
    ('S22 kalan nakit düz', S, "simdi: duz(para(a.kalanP1x)), parcali: duz(para(b.kalanP1x))", "simdi: duz(para(b.kalanP1x)), parcali: duz(para(a.kalanP1x))"),
    ('S23 düz önde fark işareti', S, "  if (onde === 'flat') return pnl(-f);", "  if (onde === 'flat') return pnl(f);"),
    ('S24 berabere işaretli', S, "tf('sk.train.ikiplan.berabere', para(Math.abs(f)))", "tf('sk.train.ikiplan.berabere', pnl(f))"),
    ('S25 nakit tükendi adımı 0 tabanlı', S, "tf('sk.train.p14.karne.nakitTukendi', tam(d + 1))", "tf('sk.train.p14.karne.nakitTukendi', tam(d))"),
    ('S26 kayıttan eki yok', S, "return k.plan.kayittanAdim > 0 ? `${v} · ${tf('sk.train.p14.karne.kayittan', tam(k.plan.kayittanAdim))}` : v;", "return v;"),
    ('S27 karne net brütten', S, "simdi: yonluP1x(a.netP1x), parcali: yonluP1x(b.netP1x)", "simdi: yonluP1x(a.brutP1x), parcali: yonluP1x(b.brutP1x)"),
    ('S28 PICK sütunu sabit', S, "  return i < 0 ? null : i;", "  return i < 0 ? null : 0;"),
    ('V1 erteleme yok', V, "    }, ONIZLEME_ERTELEMESI_MS);", "    }, 0);"),
    ('V2 arkada da sorar', V, "const etkin = baglam.etkin && sefer.durum === 'ACIK' && !suruyor;", "const etkin = sefer.durum === 'ACIK' && !suruyor;"),
    ('V3 hata bayrağı düşmez', V, "          setOnizlemeHatali(!!s.hata);", "          setOnizlemeHatali(false);"),
    ('V4 sorguda başlangıç yok', V, "{ sembol: p.sembol, tutar: p.tutar, adim: p.adim, aralik: p.aralik, baslangic: p.baslangic });", "{ sembol: p.sembol, tutar: p.tutar, adim: p.adim, aralik: p.aralik });"),
    ('V5 gövdede secim yok', V, "baslangic: plan.baslangic, secim,\n    });", "baslangic: plan.baslangic,\n    });"),
    ('V6 okuma hatası canlı sayılır', V, "const canliVar = g.canli !== null && baglam.okumaHatasi === null;", "const canliVar = g.canli !== null;"),
    ('V7 LEAVE eylemi yanlış', V, "{ eylem: 'birak' }", "{ secim: 'birak' }"),
    ('V8 hızlı ortalama düz çizgi', V, "stil: 'kesik', baslik: t('sk.train.p14.plan.hizli')", "stil: 'duz', baslik: t('sk.train.p14.plan.hizli')"),
    ('V9 noktalar alımsız adımlar da', V, "(a.bP1x > 0 && a.fiyat !== null", "(a.fiyat !== null"),
    ('V10 grafik ham sembol', V, "          <TrainGrafigi\n            sembol={sembol}", "          <TrainGrafigi\n            sembol={g.plan.sembol}"),
    ('V11 son satır OFFLINE değil', V, "const sonSatir = cevrimdisiSatiri(g.cevrimdisiSatirMs, simdi, canliVar)", "const sonSatir = false"),
    ('V12 besleme son işlem canlı', V, "const beslemeCanli = besleme.hal === 'canli';", "const beslemeCanli = besleme.hal !== 'cevrimdisi';"),
    ('R1 defter eskiden yeniye', R, "{[...g.adimlar].reverse().map(a => (", "{[...g.adimlar].map(a => ("),
    ('R2 karne sabit not yok', R, "{[...notlar, sabitNot()].map(", "{[...notlar].map("),
    ('R3 boş hâl yok', R, "    return sefer.durum === 'ACIK'\n", "    return false\n"),
    ('R4 VOID tam satırı yok', R, "          ekTamSatirlar={[{ etiket: t('sk.train.p14.karne.voidAdim'), deger: k.voidAdim, rol: 'metin' }]}\n", ""),
    ('R5 ibre göstergesizken de', R, "        {gosterge ? (\n          <View testID={`${testID}-ibre`}", "        {true ? (\n          <View testID={`${testID}-ibre`}"),
    ('I1 ek tam satırlar çizilmez', I, "      {ekTamSatirlar.map((s, i) => tam(s, i + 1))}\n", ""),
    ('I2 seçim sütunu yok sayılır', I, "const sutun = secimSutunu !== undefined ? secimSutunu : ", "const sutun = "),
    ('I3 başlık çağırandan değil', I, "const [b0, b1] = basliklar ?? [", "const [b0, b1] = ["),
    ('X1 P14 iskelete düşer', X, "  if (p14) return <KalipP14 baglam={baglam} kurulum={p14} />;\n", ""),
    ('K1 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P14: P14Bolumu,", "  P14: null,"),
    ('K2 START P14 açar', Z + 'kip.ts', "export const zamanaYaymaOynanirMi = (s: Sabitler): boolean => !p14Mu(Object.keys(s)) && yaymaKurulumu(s) !== null;",
     "export const zamanaYaymaOynanirMi = (s: Sabitler): boolean => true;"),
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
