#!/usr/bin/env python3
"""RN R-17 (TRAIN-ESLIK dalga 2, P17 `kabul-ret`) — `__tests__/p17.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r17): SK_SERVER_DIR=<Server worktree> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p17_mutasyon.py [kod …]   ·   --capa: yalnız çapaları say (jest yok)
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
S, V, P = T + 'kalip/kabulRet/sunum.ts', T + 'kalip/KalipKabulRet.tsx', T + 'kalip/kabulRet/P17Parcalar.tsx'
TEST = T + '__tests__/p17.test.tsx'

M = [
    ('S1 held P04 sözü', S, "case 'held': return 'sk.train.p17.durum.held';", "case 'held': return 'sk.train.p03.tuttu';"),
    ('S2 GEÇTİ soluk', S, "st === 'broken' ? 'zarar' : 'soluk'", "st === 'broken' ? 'soluk' : 'soluk'"),
    ('S3 doğru veri rolü', S, "export const dogruRolu = (d: boolean): Rol => (d ? 'kazanc' : 'zarar');", "export const dogruRolu = (d: boolean): Rol => (d ? 'veri' : 'zarar');"),
    ('S4 dogru null rozet', S, "(d == null ? null : d ? 'sk.train.p09.dogru' : 'sk.train.p09.yanlis')", "(d ? 'sk.train.p09.dogru' : 'sk.train.p09.yanlis')"),
    ('S5 fitil aralık dışı yazılır', S, "!sonlu(f) || f < 0 || f > 1 ? TIRE", "!sonlu(f) || f < 0 ? TIRE"),
    ('S6 fitil 1 hane', S, "oranMetni(oranYuzdesi(f), dil, 0)", "oranMetni(oranYuzdesi(f), dil, 1)"),
    ('S7 uzaklık doları fiyat hanesiyle', S, "`${iki(atr, dil)} ATR · $${tam(fiyat, dil)}`", "`${iki(atr, dil)} ATR · ${fiyatDolar(fiyat, dil)}`"),
    ('S8 geri hareket AWAY yok yazılır', S, "${sonlu(away) ? iki(away, dil) : TIRE} ATR", "${iki(away ?? 0, dil)} ATR"),
    ('S9 MUM puanlananda +1 yok', S, "if (st === 'eval') return Math.min(Math.max(closes ?? 0, 0) + 1, tavan);", "if (st === 'eval') return Math.min(Math.max(closes ?? 0, 0), tavan);"),
    ('S10 MUM kıstırılmaz', S, "if (sinanmis(st)) return Math.min(Math.max(closes ?? 0, 0), tavan);", "if (sinanmis(st)) return Math.max(closes ?? 0, 0);"),
    ('S11 K 0 tavan', S, "const tavan = Math.max(k, 1);", "const tavan = k;"),
    ('S12 N1 önizleme önce', S, "sonlu(gorunurAtr) ? gorunurAtr : sonlu(onizlemeAtr) ? onizlemeAtr : null", "sonlu(onizlemeAtr) ? onizlemeAtr : sonlu(gorunurAtr) ? gorunurAtr : null"),
    ('S13 ATR başlığı iki hane', S, "(atr === null ? TIRE : `$${tam(atr, dil)}`)", "(atr === null ? TIRE : `$${iki(atr, dil)}`)"),
    ('S14 liste 3 kesilmez', S, "return [...acik, ...biten].slice(0, 3);", "return [...acik, ...biten];"),
    ('S15 biten eski önce', S, "sort((a, b) => (b.resT ?? 0) - (a.resT ?? 0))", "sort((a, b) => (a.resT ?? 0) - (b.resT ?? 0))"),
    ('S16 odak VOID sınanmış', S, "const d = enCok(zs.filter(z => sinanmis(z.st)), z => z.resT ?? 0);", "const d = enCok(zs.filter(z => !aktif(z.st)), z => z.resT ?? 0);"),
    ('S17 odak uzaklıksız bekleyen', S, "zs.filter(z => z.st === 'wait' && z.uzaklikAtr !== null)", "zs.filter(z => z.st === 'wait')"),
    ('S18 biten bant pencere dışı', S, "if (pencereBasMs === null || z.resT === null || !(z.resT >= pencereBasMs)) return [];", "if (z.resT === null) return [];"),
    ('S19 taslak dolgu .16', S, "rol: 'taslak', dolgu: DOLGU_TASLAK })", "rol: 'taslak', dolgu: DOLGU_IZLENEN })"),
    ('S20 panel: kayıt taslaktan sonra', S, "  if (p.kayitBekleniyor) return { tur: 'kayit' };\n  if (p.taslakVar) return { tur: 'taslak' };",
     "  if (p.taslakVar) return { tur: 'taslak' };\n  if (p.kayitBekleniyor) return { tur: 'kayit' };"),
    ('S21 panel: önizleme OFFLINE kilit', S, "if (p.okumaDustu || p.grafikCevrimdisi || p.onizlemeNeden === 'OFFLINE')", "if (p.okumaDustu || p.grafikCevrimdisi)"),
    ('S22 MAXZ kilit sözü', S, "neden === 'MAXZ' || neden === 'TUR_DOLU' ? `sk.train.p17.ret.${neden}`", "neden === 'TUR_DOLU' ? `sk.train.p17.ret.${neden}`"),
    ('S23 tanınmayan ret açar', S, "kilitAcik && ret === null && !mesgul && !cevrimdisi", "kilitAcik && !mesgul && !cevrimdisi"),
    ('S24 önizleme yokken çizim açık', S, "cevrimdisi || kilitAcik !== true || !cizimAraligi", "cevrimdisi || kilitAcik === false || !cizimAraligi"),
    ('S25 4SA çizim açık', S, "cevrimdisi || kilitAcik !== true || !cizimAraligi", "cevrimdisi || kilitAcik !== true"),
    ('S26 sorgu dokunus true/false', S, "dokunus: x.dokunus ? '1' : '0' }", "dokunus: String(x.dokunus) }"),
    ('S27 karar okumasız', S, "okuma === 'KABUL' || okuma === 'RET' ? { cizim:", "true ? { cizim:"),
    ('S28 karne bilinmeyen okuma yazılır', S, "okuma: { metin: okumaMetni(dize(o.okuma)), rol: 'soluk' },", "okuma: { metin: dize(o.okuma) ?? TIRE, rol: 'soluk' },"),
    ('S29 oran b=0 yazılır', S, "(var_ && b > 0 ? `${tam(a, dil)} / ${tam(b, dil)}` : TIRE)", "(var_ ? `${tam(a, dil)} / ${tam(b, dil)}` : TIRE)"),
    ('S30 VOID satırı hep', S, "  if (x.voidN > 0) s.push(", "  s.push("),
    ('S31 kapanış: tur VOID süreden önce', S, "  if (p.seferDurumu === 'SURESI_DOLDU') return { rozet: { metin: t('sk.train.durum.suresiDoldu'), rol: 'soluk' }, aciklama: p.sureSatiri };\n  if (p.turVoid || p.seferDurumu === 'VOID')",
     "  if (p.turVoid || p.seferDurumu === 'VOID') return { rozet: { metin: t('sk.train.p09.durum.void'), rol: 'vurgu' }, aciklama: null };\n  if (p.seferDurumu === 'SURESI_DOLDU') return { rozet: { metin: t('sk.train.durum.suresiDoldu'), rol: 'soluk' }, aciklama: p.sureSatiri };\n  if (p.turVoid || p.seferDurumu === 'VOID')"),
    ('S32 ders hazır dogru yokken', S, "  if (d.dogruOk === null || d.dogruN === null) {", "  if (d.dogruOk === null && d.dogruN === null && d.puanlanan < 0) {"),
    ('S33 ziyaret ort. 2 hane', S, "sayiMetni(d.ortZiyaret, dil, { min: 1, max: 1 })", "sayiMetni(d.ortZiyaret, dil, { min: 2, max: 2 })"),
    ('V1 ham sembol grafiğe', V, "<TrainGrafigi sembol={kisaAd(sembol)}", "<TrainGrafigi sembol={sembol}"),
    ('V2 sorgu taslaksız', V, "S.onizlemeSorgusu(taslakRef.current)", "S.onizlemeSorgusu(null)"),
    ('V3 kabulde taslak kalır', V, "      if (!h) setTaslak(null);\n", ""),
    ('V4 ret dersle çevrilmez', V, "setCizimHatasi(h ? dersle(h, ders) : null);", "setCizimHatasi(h);"),
    ('V5 etkin değilken sorar', V, "    if (!etkin) return undefined;\n    return onizlemeRitmi", "    return onizlemeRitmi"),
    ('V6 ritim 15 sn değil', V, "      bekle: () => S.ONIZLEME_RITMI_MS,", "      bekle: () => null,"),
    ('V7 açılışta çift istek', V, "    if (seferRef.current === sefer.id) return;\n", ""),
    ('V8 soket kopuk çevrimdışı değil', V, "const cevrimdisi = baglam.okumaHatasi !== null || !isConnected || okunamadi", "const cevrimdisi = baglam.okumaHatasi !== null || okunamadi"),
    ('V9 kuyruk yok', V, "metin: k ? `${metin} ${t(k)}` : metin", "metin"),
    ('V10 olay sesi yok', V, "    if (c) cal(c);\n", ""),
    ('V11 YENİDEN istek atar', V, "    setTaslak(null);\n    setCizimHatasi(null);\n    setTik(x => x + 1);\n  };", "    setTaslak(null);\n    setCizimHatasi(null);\n    setTik(x => x + 1);\n    baglam.turAc({}).catch(() => undefined);\n  };"),
    ('V12 MINGAP eşiği yok', V, "tf(a, sayiMetni(mingap, dil(), { min: 0, max: 2 }))", "t(a)"),
    ('V13 HAZIR_DEGIL kilitMum yok', V, "return neden === 'HAZIR_DEGIL' ? tf(a, typeof kilitMum === 'number' ? tam(kilitMum) : '—') : t(a);", "return t(a);"),
    ('V14 4SA örtülü', V, "kilitOrtusu={seferAcik && cevrimdisi}", "kilitOrtusu={kilitli}"),
    ('V15 4SA grafiği değişmez', V, "const aralik = aralikSecimi ?? iv;", "const aralik = iv;"),
    ('V16 taslak bandı yok', V, "taslak: taslak ? onizleme?.taslak ?? null : null", "taslak: null"),
    ('V17 dönme eşiği çizgisi düz', V, "stil: 'kesik', baslik: t('sk.train.p17.donmeEsigi')", "stil: 'duz', baslik: t('sk.train.p17.donmeEsigi')"),
    ('V18 izliyor okuma hatasında', V, "{baglam.okumaHatasi === null && tum.some(z => S.aktif(z.st)) ? (", "{tum.some(z => S.aktif(z.st)) ? ("),
    ('V19 fiyat çevrimdışı yazılır', V, "{cevrimdisi || canliFiyat === null ? '—' : fiyatDolar(canliFiyat, dil())}", "{canliFiyat === null ? '—' : fiyatDolar(canliFiyat, dil())}"),
    ('P1 tablo satırları sabit', P, "satirlar={S.bolgeSatirlari(ham, d).map(s => [s.ad, s.okuma, s.fitil, s.sonuc, s.isaret])}", "satirlar={S.bolgeSatirlari(ham, d).slice(0, 1).map(s => [s.ad, s.okuma, s.fitil, s.sonuc, s.isaret])}"),
    ('P2 kapanan turda görünür bölgeler', P, "    if (Array.isArray(k)) return k;\n", ""),
    ('P3 tur VOID okunmaz', P, "turVoid: sonTur?.durum === 'VOID',", "turVoid: false,"),
    ('P4 TÜM TURLAR yok', P, "<KarneSatiri etiket={t('sk.train.p09.tumTurlar')} deger={tum}", "<KarneSatiri etiket={t('sk.train.p09.tumTurlar')} deger={'—'}"),
    ('R1 kayıt iskelet', T + 'kalip/kayit.tsx', "  'kabul-ret': KalipKabulRet,", "  'kabul-ret': KalipIskeleti,"),
    ('R2 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P17: P17Bolumu,", "  P17: null,"),
]


def kos() -> int:
    return subprocess.run(['npx', 'jest', '--no-cache', '--testTimeout=60000', TEST], cwd=KOK, capture_output=True, text=True).returncode


if '--capa' in sys.argv:
    bozuk = [(ad, (KOK / y).read_text().count(e)) for ad, y, e, _ in M if (KOK / y).read_text().count(e) != 1]
    print(f'{len(M)} mutant · bozuk çapa {bozuk}')
    sys.exit(1 if bozuk else 0)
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
