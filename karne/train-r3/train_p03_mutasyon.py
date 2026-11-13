#!/usr/bin/env python3
"""RN R-3 (TRAIN-ESLIK dalga 1, P03 `cagri`) — `__tests__/p03.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r3): SK_SUNUCU_KOK=<Server worktree> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p03_mutasyon.py
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
P = T + 'kalip/P03Parcalar.tsx'
V = T + 'kalip/KalipCagri.tsx'
TEST = T + '__tests__/p03.test.tsx'

M = [
    ('S1 ok yönü ters', P, "(yon === 1 ? '↑' : yon === -1 ? '↓' : '')", "(yon === 1 ? '↓' : yon === -1 ? '↑' : '')"),
    ('S2 puanlanan yok → 0', P, "`${n === null ? '—' : tam(n, dil)}/", "`${n === null ? '0' : tam(n, dil)}/"),
    ('S3 sekme izliyor amber', P, "(s.tur === 'uzaklik' ? 'veri' : 'amber')", "(s.tur === 'uzaklik' ? 'amber' : 'amber')"),
    ('S4 izleme yüzdesi işaretli', P, "yuzdeSabit(Math.abs(p), dil, hane)", "yuzdeSabit(p, dil, hane)"),
    ('S5 puanlanıyor rolü veri', P, "case 'puanlaniyor': return { soz: 'amber', deger: 'metin' };", "case 'puanlaniyor': return { soz: 'amber', deger: 'veri' };"),
    ('S6 sıradaki mod yok', P, "sayac((Math.max(0, sayilan) % turBoyu) + 1, turBoyu, dil)", "sayac(Math.max(0, sayilan) + 1, turBoyu, dil)"),
    ('S7 dolar hanesi farkın kendisi', P, "const b = fiyatBasamagi(referans);", "const b = fiyatBasamagi(f);"),
    ('S8 dışarıda $ da yazılır', P, "  if (p < 0) return { disarida: true, metin: yuzde(p, 3, dil) };\n", ""),
    ('S9 sayaç aşağı yuvarlar', P, "Math.ceil(Math.max(0, kalanSn)) / cagriSn", "Math.floor(Math.max(0, kalanSn)) / cagriSn"),
    ('S10 sayaç 1\'e kırpılmaz', P, "Math.min(1, Math.max(0, Math.ceil(", "(Math.max(0, Math.ceil("),
    ('S11 seçim yazılmış BEKLIYOR amber', P, "bekliyor && secim === null;", "bekliyor;"),
    ('S12 bekleme başı en eski', P, "return adaylar.length ? Math.max(...adaylar) : null;", "return adaylar.length ? Math.min(...adaylar) : null;"),
    ('S13 seçili sekme listede değilse de', P, "if (secili !== null && semboller.includes(secili)) return secili;", "if (secili !== null) return secili;"),
    ('S14 seviye eşiği kenara eşitte ayrı', P, "(ust === null || Math.abs(seviye - ust) > 1e-9)", "(ust === null || Math.abs(seviye - ust) >= 0)"),
    ('S15 yön 0 işaret çizer', P, "yon === null || yon === 0) return null;", "yon === null) return null;"),
    ('S16 üçlü sefer sürerken ara sayı', P, "if ((o.seferAcik && !o.cumleVar) || n === null", "if (n === null"),
    ('S17 kısa ad USDT\'yi her yerde siler', T + 'defter/sunum.ts', "(s.endsWith('USDT') && s.length > 4 ? s.slice(0, -4) : s)", "s.replace('USDT', '')"),
    ('V1 yerel saat tuşları kilitler', V, "acik={!mesgul} basildi={() => sec(GIR)}", "acik={!mesgul && (kalanMs === null || kalanMs > 0)} basildi={() => sec(GIR)}"),
    ('V2 409 tuşları bırakır', V, "if (h?.tur === 'pencereKapali') setKapananTur(x.id);", ""),
    ('V3 BEKLE yerine GEC', V, "basildi={() => sec(BEKLE)}", "basildi={() => sec(GEC)}"),
    ('V4 bant son N mum', V, "o.aralikMumu + 1 }]", "o.aralikMumu }]"),
    ('V5 aralık bekleyenden değil izlemeden', V, "const a = o.bekleyen && o.bekleyen.sembol === o.sembol &&", "const a = false &&"),
    ('V6 sınır çizgisi düz', V, "stil: 'kesik', baslik: t('sk.train.p03.aralikTepe')", "stil: 'duz', baslik: t('sk.train.p03.aralikTepe')"),
    ('V7 okuma hatasında da izleniyor', V, "const beklemeGovdesiVar = sefer.durum === 'ACIK' && baglam.okumaHatasi === null;", "const beklemeGovdesiVar = sefer.durum === 'ACIK';"),
    ('V8 sayılan turYeri sormaz', V, "x.kalip === 'cagri' && gorunur(x)?.turYeri != null", "x.kalip === 'cagri'"),
    ('V9 seçmediklerin eski üstte', V, ".sort((a, b) => b.sira - a.sira)", ".sort((a, b) => a.sira - b.sira)"),
    ('V10 başka cagri dersi de oynar', T + 'bicim.ts', "export const cagriOynanirMi = (dersId: string | undefined): boolean => dersId === 'P03';", "export const cagriOynanirMi = (dersId: string | undefined): boolean => dersId !== undefined;"),
    ('R1 cagri kayıtsız', T + 'kalip/kayit.tsx', "  cagri: KalipCagri,", "  cagri: KalipIskeleti,"),
    ('R2 P03 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P03: P03Bolumu,", "  P03: null,"),
    ('K1 karne BRÜT → NET işlemsiz de', P, "deger={islem ? `${pnlYaz(n(k, 'brutP1x'))} → ${pnlYaz(n(k, 'netP1x'))}` : '—'}", "deger={`${pnlYaz(n(k, 'brutP1x'))} → ${pnlYaz(n(k, 'netP1x'))}`}"),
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
