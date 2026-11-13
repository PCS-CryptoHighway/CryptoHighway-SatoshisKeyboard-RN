#!/usr/bin/env python3
"""RN R-11 (TRAIN-ESLIK dalga 2, P11 `tp-sl-tur/P11`) — `__tests__/p11.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r11; RN tam jest kilidi `~/sk-data/log/rn-tam-jest.lock` altında):
  SK_IOS_KOK=<iOS ayna> SK_IOS_REF=<ref> SK_SUNUCU_KOK=<Server ayna> SK_SERVER_DIR=<Server ayna> SK_SERVER_REF=<ref> \
  python3 tools/nobet/train_p11_mutasyon.py [kod …]
"""
import os, pathlib, signal, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
P, V = T + 'kalip/tpSlTur/P11Parcalar.tsx', T + 'kalip/tpSlTur/P11.tsx'
TEST = T + '__tests__/p11.test.tsx'

M = [
    # saf katman · önizleme ve seçim
    ('S1 sıfır sent işaretli basılır', P, "return { metin: rol === 'soluk' ? para(0) : pnl(p1x), rol };", "return { metin: pnl(p1x), rol };"),
    ('S2 süren turun seçimi yerine oyuncunun', P, "  if (o.suren) return o.suren.slAtr === null ? null : { iv: o.suren.iv ?? o.varsayilanIv, slAtr: o.suren.slAtr };\n", ""),
    ('S3 geçerli cevapta mum sınanmaz', P, "o && s && o.iv === s.iv && ayniKat(", "o && s && ayniKat("),
    ('S4 ATR yokken canlı', P, "gecerli.atr === null || gecerli.plan === null ? 'bekleniyor' : 'canli'", "gecerli.plan === null ? 'bekleniyor' : 'canli'"),
    ('S5 son cevap canlısız OFFLINE değil', P, "  if (ham && ham.canli === null) return 'fiyatYok';\n", ""),
    ('S6 OFFLINE satırı hiç', P, "cevrimdisi: ham !== null && ham.canli === null,", "cevrimdisi: false,"),
    ('S7 ÜCRET ÷ R rolü metin', P, "    ucretR: { metin: p ? oranYazisi(p.ucretOrani) : BOS, rol: 'amber' },", "    ucretR: { metin: p ? oranYazisi(p.ucretOrani) : BOS, rol: 'metin' },"),
    ('S8 TP/SL yer değişir', P, "    tp: p ? yan(p.tp, p.hedefNetP1x) : BOS_HUCRE,\n    sl: p ? yan(p.sl, p.stopNetP1x) : BOS_HUCRE,",
     "    tp: p ? yan(p.sl, p.stopNetP1x) : BOS_HUCRE,\n    sl: p ? yan(p.tp, p.hedefNetP1x) : BOS_HUCRE,"),
    ('S9 eşikte ATR katı düşer', P, "${e.x === null ? '' : ` · ${katMetni(e.x)}`}", ""),
    ('S10 oran iki haneli', P, "export const oranYazisi = (o: number): string => oranMetni(oranYuzdesi(o), dil(), 0);", "export const oranYazisi = (o: number): string => oranMetni(oranYuzdesi(o), dil(), 2);"),
    ('S11 stop yüzdesi tek hane', P, "export const stopYazisi = (p: number): string => yuzdeSabit(p, dil(), 2);", "export const stopYazisi = (p: number): string => yuzdeSabit(p, dil(), 1);"),
    ('S12 uydurma mum adı', P, "iv === '15m' ? t('sk.train.p11.mum.15m') : BOS);", "iv === '15m' ? t('sk.train.p11.mum.15m') : iv);"),
    # bilet
    ('B1 bilet ödül/risk yer değişir', P, "    odul: g?.plan ? paraHucresi(g.plan.hedefNetP1x) : BOS_HUCRE,\n    risk: g?.plan ? paraHucresi(g.plan.stopNetP1x) : BOS_HUCRE,",
     "    odul: g?.plan ? paraHucresi(g.plan.stopNetP1x) : BOS_HUCRE,\n    risk: g?.plan ? paraHucresi(g.plan.hedefNetP1x) : BOS_HUCRE,"),
    ('B2 VOID açık turla da', P, "x.kalip === 'tp-sl-tur' && x.durum !== 'ACIK' && x.durum !== 'BEKLIYOR').sort", "x.kalip === 'tp-sl-tur').sort"),
    ('B3 VOID ilk biten', P, ".sort((a, b) => b.sira - a.sira)[0];\n  return son && son.durum === 'VOID'", ".sort((a, b) => a.sira - b.sira)[0];\n  return son && son.durum === 'VOID'"),
    ('B4 LOADING yerine CONNECTING', P, "(t0.tur === 'baglaniyor' ? t('sk.train.p11.yukleniyor') : tusMetni(t0, simdiMs))", "tusMetni(t0, simdiMs)"),
    # karne (P11-SAF)
    ('K1 açık satır tur sırası (VOID dahil)', P, "const k = n !== null && n >= 0 && Number.isInteger(n) && n < AZAMI_SATIR ? n : kapanan;", "const k = kapanan;"),
    ('K2 hedef doluyken açık satır', P, "  if (hedef !== null && sira > Math.min(hedef, AZAMI_SATIR)) return null;\n", ""),
    ('K3 kesirli i kabul', P, "i <= AZAMI_SATIR && Number.isInteger(i) && !turlar.has(i)", "i <= AZAMI_SATIR && !turlar.has(i)"),
    ('K4 açık turun STOP %\'si uydurulur', P, "          // STOP %: süren turun görünür durumunda alan yok; istemci türetmez (iOS T1).\n          BOS_HUCRE,",
     "          // STOP %: süren turun görünür durumunda alan yok; istemci türetmez (iOS T1).\n          { metin: '0%', rol: 'metin' },"),
    ('K5 TP/SL rolü düşer', P, "res !== null && cikisRolu ? { metin: res, rol: cikisRolu as P11Rol } : BOS_HUCRE,", "res !== null ? { metin: res, rol: 'metin' } : BOS_HUCRE,"),
    ('K6 oynanmamış karne sayı basar', P, "  const oynandi = (n ?? 0) > 0;", "  const oynandi = true;"),
    ('K7 ortalama sayısız', P, "c === null || !(c > 0) ? BOS_HUCRE", "c === null ? BOS_HUCRE"),
    ('K8 kalan turda n = hedef', P, "if (hedef !== null && n !== null && n >= 0 && n < hedef) {", "if (hedef !== null && n !== null && n >= 0 && n <= hedef) {"),
    ('K9 VOID sayısı 0 da', P, "if (voidSayisi !== null && voidSayisi > 0) p.push", "if (voidSayisi !== null) p.push"),
    ('K10 bekleme sefer bitince de', P, "  if (!o.seferAcik || dolu || o.hedef === null) return null;", "  if (dolu || o.hedef === null) return null;"),
    ('K11 X198: sıfır ücret zarar', P, "UCRET_ROLU[ucretP1x > 0 && h.rol !== 'soluk' ? 'odendi' : 'sifir']", "UCRET_ROLU[ucretP1x > 0 ? 'odendi' : 'sifir']"),
    ('K12 süre sınırı yok', P, "Math.min(gecenSaniye(girisMs, simdiMs), AZAMI_SURE);", "gecenSaniye(girisMs, simdiMs);"),
    ('K13 kayıp rolü metin', P, "kayip: oynandi && kayip !== null ? { metin: tamSayi(kayip), rol: 'vurgu' }", "kayip: oynandi && kayip !== null ? { metin: tamSayi(kayip), rol: 'metin' }"),
    # görünüm
    ('V1 429 son cevabı siler', V, "          if (s.hata.tur !== 'sinirli') setOnizleme(null);", "          setOnizleme(null);"),
    ('V2 öteki hata cevabı tutar', V, "          if (s.hata.tur !== 'sinirli') setOnizleme(null);", "          if (s.hata.tur === 'ulasilamadi' && false) setOnizleme(null);"),
    ('V3 seçim değişince yeniden kurulmaz', V, "  }, [etkin, onizlemeSor, sefer.id, sorIv, sorSl]);", "  }, [etkin, onizlemeSor, sefer.id]);"),
    ('V4 arkada da sorar', V, "  const etkin = baglam.etkin && acik && secim !== null;", "  const etkin = acik && secim !== null;"),
    ('V5 START gövdesine TP', V, "baglam.turAc({ iv: secim.iv, slAtr: secim.slAtr });", "baglam.turAc({ iv: secim.iv, slAtr: secim.slAtr, tpAtr: 2 * secim.slAtr });"),
    ('V6 grafiğe ham sembol', V, "<TrainGrafigi sembol={kisaAd(sembol)}", "<TrainGrafigi sembol={sembol}"),
    ('V7 mum açık turda açık', V, "acik={!kilitli} sec={x =>", "acik sec={x =>"),
    ('V8 tur öncesi önizleme çizgisi', V, "  if (!o.surenVar) return c;\n", "  if (!o.surenVar) { if (o.dolumFiyati !== null) c.push(seviyeCizgisi('giris', o.dolumFiyati)); return c; }\n"),
    ('V9 süren turda «aynı ücret» yok', V, "ayniUcretSatirlari((suren ? onizleme : gecerli)?.ayniUcret)", "ayniUcretSatirlari(gecerli?.ayniUcret)"),
    ('V10 BIRAK fazında çizgi', V, "    if (g.faz === 'birak') return c;\n", ""),
    # kayıt
    ('R1 kip seçici iskelet', T + 'kalip/tpSlTur/index.tsx', "      return <KalipP11 baglam={baglam} kurulum={kip.kurulum} />;\n", ""),
    ('R2 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P11: P11Bolumu,", "  P11: null,"),
]


SINIR_SN = 300  # tek jest koşusu bundan uzun sürerse süreç grubu (yalnız bu betiğin başlattığı) kapatılır


def kos() -> int:
    p = subprocess.Popen(['npx', 'jest', '--no-cache', '--testTimeout=60000', TEST], cwd=KOK, stdin=subprocess.DEVNULL,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    try:
        return p.wait(timeout=SINIR_SN)
    except subprocess.TimeoutExpired:
        os.killpg(p.pid, signal.SIGKILL)  # kendi oturum grubumuz (start_new_session): desen yok, yalnız bu PID'in grubu
        p.wait()
        return -999


SECIM = set(sys.argv[1:])
if SECIM:
    M = [m for m in M if m[0].split()[0] in SECIM]
if kos() != 0:
    sys.exit('taban yeşil değil (ya da zaman aşımı)')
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
    if k == -999:
        print(f'{ad}: ZAMAN AŞIMI ({SINIR_SN} sn) — sayılmadı', flush=True)
        continue
    tuttu += k != 0
    print(f"{ad}: {'TUTTU' if k != 0 else 'KAÇTI'}", flush=True)
print(f'{tuttu}/{len(M)}')
