#!/usr/bin/env python3
"""RN R-12 (TRAIN-ESLIK dalga 2, P12 `tp-sl-tur/P12`) — `__tests__/p12.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r12; RN tam jest kilidi `~/sk-data/log/rn-tam-jest.lock` altında):
  SK_IOS_KOK=<iOS ayna> SK_IOS_REF=<ref> SK_SUNUCU_KOK=<Server ayna> SK_SERVER_DIR=<Server ayna> SK_SERVER_REF=<ref> \
  python3 tools/nobet/train_p12_mutasyon.py [kod …]
"""
import os, pathlib, signal, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
P, V = T + 'kalip/tpSlTur/P12Parcalar.tsx', T + 'kalip/tpSlTur/P12.tsx'
TEST = T + '__tests__/p12.test.tsx'

M = [
    # P12A-SAF · açık tur
    ('H1 OFFLINE cevabı sonra', P, "  if (o.offlineCevap) return 'cevrimdisi';\n", ""),
    ('H2 besleme sorulmaz', P, "  if (!o.canliVar) return o.beslemeCanli ? 'kayitOkunuyor' : 'cevrimdisi';", "  if (!o.canliVar) return 'cevrimdisi';"),
    ('H3 istek kapanıyor değil', P, "  return o.kapatIstegiMs === null ? 'acik' : 'kapaniyor';", "  return 'acik';"),
    ('H4 meşgulken çift açık', P, "acikTur && hal === 'acik' && !mesgul;", "acikTur && hal === 'acik';"),
    ('H5 ROUND_CLOSED hata satırı', P, "h.tur === 'turKapali' ? 'yenile' :", ""),
    ('H6 ters sıra süre', P, "sonraMs === null || t1Ms === null || sonraMs < t1Ms ? null", "sonraMs === null || t1Ms === null ? null"),
    ('H7 VOID sonrası yok sayılır', P, "  if (sonra === 'VOID') return { tur: 'okunamadi', i: n };\n", ""),
    ('H8 çıkışsız vardı', P, "return cikis === null ? { tur: 'yok' } : { tur: 'vardi'", "return { tur: 'vardi'"),
    # bilet
    ('B1 net OFFLINE iken basılır', P, "const net = hal === 'acik' || hal === 'kapaniyor' ? g?.canli?.acik?.netP1x ?? null : null;", "const net = g?.canli?.acik?.netP1x ?? null;"),
    ('B2 kapanıyor notu soluk', P, "notRolu: hal === 'kapaniyor' ? 'vurgu' : 'soluk',", "notRolu: 'soluk',"),
    ('B3 elle rozeti yol sözü', P, "rozet: res === 'HAND' ? t('sk.train.p12.elleKapandi') : yolSozu(res),", "rozet: yolSozu(res),"),
    ('B4 VOID sırası tur sırası', P, "if (son?.durum === 'VOID') return { void: kapanan.length + 1 };", "if (son?.durum === 'VOID') return { void: son.sira };"),
    ('B5 ATR fark hanesi sabit', P, "farkDolar(o.atr.deger, o.canli?.fiyat ?? p?.giris ?? null, dil())", "farkDolar(o.atr.deger, 1, dil())"),
    ('B6 ücret % iki hane önizlemede', P, "ucretYuzdesi(fee, 1)", "ucretYuzdesi(fee, 0)"),
    # karne
    ('K1 oynanmamış karne sayı basar', P, "  const oyn = (n ?? 0) > 0;", "  const oyn = true;"),
    ('K2 çubuk tavansız', P, "Math.min(x / ust, 1)", "x / 1000"),
    ('K3 ELLE seviye rolünde', P, "if (res === 'HAND') return { metin: t('sk.train.p12.elle'), rol: 'veri' };", "if (res === 'HAND') return { metin: t('sk.train.p12.elle'), rol: 'amber' };"),
    ('K4 izlenen «…» yok', P, "  if (sonra == null) return { metin: '…', rol: 'soluk' };\n", ""),
    ('K5 kesirli kalan', P, "kalan < AZAMI_SATIR && Number.isInteger(kalan)", "kalan < AZAMI_SATIR"),
    ('K6 izleniyor eki yok', P, "  if (izleniyor !== null && izleniyor > 0) s += ` · ${tamSayi(izleniyor)} …`;\n", ""),
    ('K7 n yokken taraf boş', P, "const var_ = n !== null ? n > 0 :", "const var_ = n !== null ? n >= 0 :"),
    ('K8 oran iki hane', P, "carpanMetni(oran, dil(), { min: 1, max: 1 })", "carpanMetni(oran, dil(), { min: 2, max: 2 })"),
    ('K9 X198 sıfır ücret zarar', P, "UCRET_ROLU[ucretP1x > 0 && h.rol !== 'soluk' ? 'odendi' : 'sifir']", "UCRET_ROLU[ucretP1x > 0 ? 'odendi' : 'sifir']"),
    ('K10 açık satır n + 1 değil kapanan', P, "const k = n !== null && n >= 0 && Number.isInteger(n) && n < AZAMI_SATIR ? n : kapanan;", "const k = kapanan;"),
    ('K11 bekleme sefer bitince de', P, "  if (!o.seferAcik || dolu || o.hedef === null) return null;", "  if (dolu || o.hedef === null) return null;"),
    ('K12 sıfır sent işaretli', P, "return { metin: rol === 'soluk' ? para(0) : pnl(p1x), rol };", "return { metin: pnl(p1x), rol };"),
    # görünüm
    ('V1 429 son cevabı siler', V, "          if (s.hata.tur !== 'sinirli') setOnizleme(null);", "          setOnizleme(null);"),
    ('V2 süren turda önizleme sorar', V, "  const etkin = baglam.etkin && acik && suren === null;", "  const etkin = baglam.etkin && acik;"),
    ('V3 START gövdesine stop', V, "baglam.turAc({});", "baglam.turAc({ slAtr: 1 });"),
    ('V4 kapat gövdesi yanlış', V, "baglam.kararVer(x.id, { islem: 'kapat' });", "baglam.kararVer(x.id, { islem: 'kapa' });"),
    ('V5 OFFLINE cevabı kalmaz', V, "    if (c === 'cevrimdisi') setOfflineCevap(true);\n", ""),
    ('V6 yeni canlı an OFFLINE\'ı kaldırmaz', V, "  React.useEffect(() => { setOfflineCevap(false); }, [canliAni]);\n", ""),
    ('V7 grafiğe ham sembol', V, "<TrainGrafigi sembol={kisaAd(sembol)}", "<TrainGrafigi sembol={sembol}"),
    ('V8 tur öncesi plan çizgisi yok', V, "  if (p.plan) {\n    c.push(seviyeCizgisi('tp', p.plan.tp));", "  if (false) {\n    c.push(seviyeCizgisi('tp', p.plan.tp));"),
    ('V9 TUT istek yollar', V, "kapat={() => { kapat(suren); }} tut={() => {}}", "kapat={() => { kapat(suren); }} tut={() => { kapat(suren); }}"),
    ('V10 hata satırı ROUND_CLOSED\'da', V, "setKararHatasi(c === 'hata' ? h : null);", "setKararHatasi(h);"),
    ('V11 LOADING yerine CONNECTING', V, "(t0.tur === 'baglaniyor' ? t('sk.train.p12.yukleniyor') : tusMetni(t0, simdiMs))", "tusMetni(t0, simdiMs)"),
    ('V12 BIRAK fazında çizgi', V, "      if (g.faz === 'birak') return c;\n", ""),
    # kayıt
    ('R1 kip seçici iskelet', T + 'kalip/tpSlTur/index.tsx', "      return <KalipP12 baglam={baglam} />;\n", ""),
    ('R2 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P12: P12Bolumu,", "  P12: null,"),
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
