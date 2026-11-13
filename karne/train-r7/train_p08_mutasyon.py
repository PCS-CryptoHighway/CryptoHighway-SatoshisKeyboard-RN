#!/usr/bin/env python3
"""RN R-7 (TRAIN-ESLIK dalga 1, P08 `tasfiye`) — `__tests__/p08.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r7): SK_SERVER_DIR=<Server worktree> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p08_mutasyon.py [kod …]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
S, V, P = T + 'kalip/tasfiye/sunum.ts', T + 'kalip/KalipTasfiye.tsx', T + 'kalip/tasfiye/P08Parcalar.tsx'
TEST = T + '__tests__/p08.test.tsx'

M = [
    ('S1 gösterge alt sınırı yok', S, "return Math.max(0.02, Math.min(1, mesafe / olcek));", "return Math.min(1, mesafe / olcek);"),
    ('S2 çentik ölçek ucunda çizilir', S, "!(esik < olcek)", "!(esik <= olcek)"),
    ('S3 teminat sıralanmaz', S, "return l.map(Number).sort((a, b) => a - b);", "return l.map(Number);"),
    ('S4 kapı: RED saatten sonra', S, "  if (o.red === true) return 'reddedildi';\n  if (saatOturuyor) return 'saatOturuyor';", "  if (saatOturuyor) return 'saatOturuyor';\n  if (o.red === true) return 'reddedildi';"),
    ('S5 bakiye null açılır', S, "if (o.bakiyeYeter !== true) return 'yetersiz';", "if (o.bakiyeYeter === false) return 'yetersiz';"),
    ('S6 funding tasfiyeden önce', S, "  if (g.tasfiyeBekliyor === true) return 'tasfiyeEdiliyor';\n  if (Number.isFinite(simdiMs) && simdiMs >= g.funding.sonrakiMs) return 'fundingBekliyor';",
     "  if (Number.isFinite(simdiMs) && simdiMs >= g.funding.sonrakiMs) return 'fundingBekliyor';\n  if (g.tasfiyeBekliyor === true) return 'tasfiyeEdiliyor';"),
    ('S7 bayat kaldıraç notu', S, "if (!o || taslak === null || o.istenen !== taslak) return null;", "if (!o || taslak === null) return null;"),
    ('S8 RED de gönderilir', S, "  if (o && o.istenen === hedef && o.red === true) return false;\n", ""),
    ('S9 yarım canlı canlı sayılır', S, "g.markFiyat !== null && g.sonIslem !== null && g.mesafe !== null && g.uyari !== null && g.kzNetP1x !== null && g.ucretP1x !== null", "g.markFiyat !== null"),
    ('S10 ATR eşiği 10', S, "const h = Math.abs(a) >= 100 ? 0 : 1;", "const h = Math.abs(a) >= 10 ? 0 : 1;"),
    ('S11 çizgi 0 fiyat yazılır', S, "return f > 0 ? fiyatHane(f, 2) : t('sk.train.p08.yok');", "return fiyatHane(f, 2);"),
    ('S12 ücret eksisiz', S, "export const eksiP1x = (p1x: number): string => (pnlRolu(p1x) === 'soluk' ? para(p1x) : `-${para(p1x)}`);", "export const eksiP1x = (p1x: number): string => para(p1x);"),
    ('S13 formülde SHORT da eksi', S, "const i = yon === 'long' ? '-' : '+';", "const i = '-';"),
    ('S14 ⓘ canlı yokken de', S, "  if (!canliVar) return [];\n", ""),
    ('S15 durum: uyarı akıştan önce', S, "  if (!canliVar) return { metin: t('sk.train.p08.akisYok'), rol: 'amber' };\n  if (g.uyari === true)",
     "  if (g.uyari === true) return { metin: t('sk.train.tasfiye.uyari'), rol: 'zarar' };\n  if (!canliVar) return { metin: t('sk.train.p08.akisYok'), rol: 'amber' };\n  if (g.uyari === true)"),
    ('S16 kurulum varsayılan aralık dışı', S, "|| !(lmin <= lv && lv <= lmax)) return null;", ") return null;"),
    ('S17 kısa adet hanesi 2', S, "`${sayiMetni(o.adet, dil(), { min: 4, max: 4 })} ${taban}`", "`${sayiMetni(o.adet, dil(), { min: 2, max: 2 })} ${taban}`"),
    ('S18 başa baş short da artı', S, "basaBas = `${yon === 'long' ? '+' : '-'}", "basaBas = `${'+'}"),
    ('S19 tasfiye dökümü oyuncuda da', S, "  if (tasfiye) {\n    // LKQGRXRH", "  if (tur) {\n    // LKQGRXRH"),
    ('S20 iflas satırı yok', S, "  if (metinAl(k.seferSonu) === 'IFLAS') out.push", "  if (false) out.push"),
    ('S21 mesafe yüzdesi okunmaz', S, "if (!o || typeof o.yuzde !== 'number' || !Number.isFinite(o.yuzde)) return null;", "if (!o) return null;"),
    ('S22 ölçek 0 kabul', S, "|| !(g.olcekAtr > 0)) return null;", ") return null;"),
    ('V1 erteleme yok', V, "    }, ONIZLEME_ERTELEMESI_MS);", "    }, 0);"),
    ('V2 saat başı beklemez', V, "if (h?.tur === 'saatOturuyor') { setSaatOturuyor(true); setKararHatasi(null); } else setKararHatasi(h);", "setKararHatasi(h);"),
    ('V3 tazeleme okuma hatasında sürer', V, "const tazeleEtkin = acik !== null && g !== null && baglam.etkin && baglam.okumaHatasi === null;", "const tazeleEtkin = acik !== null && g !== null && baglam.etkin;"),
    ('V4 okuma hatası canlı sayılır', V, "const canliVar = g !== null && canliMi(g) && baglam.okumaHatasi === null;", "const canliVar = g !== null && canliMi(g);"),
    ('V5 kaydırıcı aynı taslağı yeniden sorar', V, "if (ucan || hedef === null || hedef === sorulan || Date.now() < sonraki) return;", "if (ucan || hedef === null || Date.now() < sonraki) return;"),
    ('V6 RED kapısı bypass', V, "if (mesgul || !kaldiracGonderilir(kOnizleme, hedef, gd.kaldirac)) { setTaslak(null); return; }", "if (mesgul) { setTaslak(null); return; }"),
    ('V7 spot kaynak', V, "kaynak={{ tur: 'perpMark', canli: g?.markFiyat ?? null }}", "kaynak={{ tur: 'spot' }}"),
    ('V8 LIQ önizleme düz', V, "stil: 'noktali', baslik: liq }];", "stil: 'duz', baslik: liq }];"),
    ('V9 şerit pozisyonsuz canlı', V, "const son = g === null ? eslesen?.canli?.sonIslem ?? null : canliSon;", "const son = canliSon ?? eslesen?.canli?.sonIslem ?? null;"),
    ('V10 fiyatYok genel satır', V, "(h.tur === 'fiyatYok' ? t('sk.train.p08.akisYok') : hataMetni(h))", "hataMetni(h)"),
    ('V11 bozuk görünürde kutu', V, "      {acik ? (\n        g ? (", "      {acik && g ? (\n        g ? ("),
    ('P1 kapat canlı yokken açık', P, "  const kapatAcik = !kilitli && canliVar;", "  const kapatAcik = !kilitli;"),
    ('P2 MARK OFFLINE da yazılır', P, "deger={canliVar && g.markFiyat !== null ? fiyatHane(g.markFiyat, 2) : BOS}", "deger={g.markFiyat !== null ? fiyatHane(g.markFiyat, 2) : BOS}"),
    ('P3 LIQUIDATING yerine CLOSE', P, "etiket={ara === 'tasfiyeEdiliyor' ? t('sk.train.tasfiye.tasfiyeEdiliyor') : t('sk.train.p08.kapat')}", "etiket={t('sk.train.p08.kapat')}"),
    ('P4 funding bekleme satırı yok', P, "{ara === 'fundingBekliyor' ? (", "{false ? ("),
    ('P5 başa baş ek ATR düşer', P, "      {k.satirlar.map((s, i) => s.ek ? (", "      {k.satirlar.map((s, i) => false ? ("),
    ('R1 kayıt iskelet', T + 'kalip/kayit.tsx', "  tasfiye: KalipTasfiye,", "  tasfiye: KalipIskeleti,"),
    ('R2 tur bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P08: P08TurBolumu,\n", ""),
    ('R3 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P08: P08Bolumu,", "  P08: null,"),
]


def kos() -> int:
    return subprocess.run(['npx', 'jest', '--no-cache', '--testTimeout=60000', TEST], cwd=KOK, capture_output=True, text=True).returncode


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
