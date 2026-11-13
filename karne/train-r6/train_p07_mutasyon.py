#!/usr/bin/env python3
"""RN R-6 (TRAIN-ESLIK dalga 1, P07 `likidite`) — `__tests__/p07.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r6): SK_IOS_KOK=<iOS> SK_IOS_REF=<ref> SK_SERVER_DIR=<Server> SK_SERVER_REF=<ref> \
  python3 tools/nobet/train_p07_mutasyon.py [S1 V2 …]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
S = T + 'likidite/sunum.ts'
K = T + 'likidite/karne.ts'
V = T + 'kalip/KalipLikidite.tsx'
P = T + 'kalip/DefterMerdiveni.tsx'
TEST = T + '__tests__/p07.test.tsx'

M = [
    ('S1 üst pay yok', S, "y: yukseklik - kirp01(y) * Math.max(0, yukseklik - 4),", "y: yukseklik - kirp01(y) * yukseklik,"),
    ('S2 eşitlikte son basamak', S, "if (Math.abs(b.x - oran) < Math.abs(enIyi.x - oran)) enIyi = b;", "if (Math.abs(b.x - oran) <= Math.abs(enIyi.x - oran)) enIyi = b;"),
    ('S3 ilk basış ilk basamak', S, "  } else i = orta;\n", "  } else i = 0;\n"),
    ('S4 basamak dışı tahmin kalır', S, "    if (j < 0) return merdiven[orta];\n", "    if (j < 0) return tahmin;\n"),
    ('S5 eksik tahmin OFFLINE\'dan önce', S, "  if (sira.length === 0 || sira.some(s => !defterVar.has(s))) return 'cevrimdisi';\n  if (sira.some(s => !(s in tahminler) || !merdiven.includes(tahminler[s]))) return 'eksikTahmin';",
     "  if (sira.some(s => !(s in tahminler) || !merdiven.includes(tahminler[s]))) return 'eksikTahmin';\n  if (sira.length === 0 || sira.some(s => !defterVar.has(s))) return 'cevrimdisi';"),
    ('S6 basamak dışı tahmin kabul', S, "if (t === undefined || !merdiven.includes(t)) return null;", "if (t === undefined) return null;"),
    ('S7 sayaç aşağı yuvarlar', S, "{ tur: 'sayiyor', n: Math.ceil(kalanMs / 1000) }", "{ tur: 'sayiyor', n: Math.floor(kalanMs / 1000) }"),
    ('S8 dar eksende hepsi', S, "if (!(genislik < esik) || adet <= 2)", "if (true || adet <= 2)"),
    ('S9 EN eksen baştaki 0 kalır', S, "const kisa = tam.startsWith('0.') ? tam.slice(1) : tam;", "const kisa = tam;"),
    ('S10 çift sembol kabul', S, "if (!g || new Set(g.sira).size !== g.sira.length ||", "if (!g ||"),
    ('S11 tahmin hanesi', S, "(g < 0.01 ? 3 : g < 0.1 ? 2 : g < 1 ? 1 : 0)", "(g < 0.01 ? 3 : g < 0.1 ? 2 : 1)"),
    ('K1 OFF BY tersi alınmaz', K, "const k = fazla ? kat : 1 / kat;", "const k = kat;"),
    ('K2 taban altı «<» yok', K, "slip < taban ? `<${yuzde(taban, 3, dil)}` :", "false ? `<${yuzde(taban, 3, dil)}` :"),
    ('K3 defter bitti ≥ yok', K, "(out ? '≥' : '') + yuzdeSabit(-slip", "'' + yuzdeSabit(-slip"),
    ('K4 $100 üstü kuruşlu', K, "  if (Math.abs(p1x) < 10000) return p1xMetni(p1x, dil);\n", "  return p1xMetni(p1x, dil);\n"),
    ('K5 puan rolü eşiği', K, "(p ?? 0) >= 85 ? 'veri'", "(p ?? 0) >= 90 ? 'veri'"),
    ('K6 gösterim sırası sunucunun', K, "const sirali = ayni ? gosterim : sunucuSirasi;", "const sirali = sunucuSirasi;"),
    ('K7 BOOK OUT rolü metin', K, "rol: out ? DEFTER_BITTI_ROLU : 'metin' }] },", "rol: 'metin' }] },"),
    ('K8 fiyat hanesi', K, "(f >= 1000 ? 2 : f >= 1 ? 4 : f >= 0.01 ? 5 : 7)", "(f >= 1000 ? 2 : f >= 1 ? 3 : f >= 0.01 ? 5 : 7)"),
    ('K9 iz ölçeği MERDIVEN ucundan değil', K, "const uclar = g.merdiven.filter(x => x > 0);", "const uclar = g.merdiven.filter(x => x >= 0.01);"),
    ('K10 TOTAL SCORE eksikte de', K, "if (top === null || tavan === null) return [];", "if (top === null) return [];"),
    ('V1 kilit gövdesi sarmalsız', V, "baglam.kararVer(tur.id, { tahminler: govde })", "baglam.kararVer(tur.id, govde)"),
    ('V2 eksik tahmin etiketi yok', V, "etiket={bekleme === 'eksikTahmin' ?", "etiket={false ?"),
    ('V3 OFFLINE sebep satırı yok', V, "{bekleme === 'cevrimdisi' ? <SkYuzeyDurumu", "{false ? <SkYuzeyDurumu"),
    ('V4 yoklama sınırı yok', V, "      if (n > S.DOLUM_YOKLAMA_SINIRI) { clearInterval(id); return; }\n", ""),
    ('V5 VOID satırı yok', V, "{baglam.tur?.durum === 'VOID' ?", "{false ?"),
    ('V6 kilit sonrası yerel tahmin', V, "const gosterilen = tahminAsamasi ? tahminler : (g.tahminler ?? {});", "const gosterilen = tahminler;"),
    ('P1 tahmin işareti artı', P, "yuzdeSabit(-tahmin, dil, S.tahminHanesi(tahmin))", "yuzdeSabit(tahmin, dil, S.tahminHanesi(tahmin))"),
    ('P2 OFFLINE etiketi yok', P, "{noktalar === null ? (\n        <SkYazi testID=\"p07-merdiven-offline\"", "{false ? (\n        <SkYazi testID=\"p07-merdiven-offline\""),
    ('P3 sefer puanları açıkları da', P, "sefer.turlar.filter(x => x.durum === 'KAPANDI')", "sefer.turlar.filter(x => x.durum !== 'VOID')"),
    ('R1 likidite kayıtsız', T + 'kalip/kayit.tsx', "  likidite: KalipLikidite,", "  likidite: KalipIskeleti,"),
    ('R2 karne tur defteri yok', T + 'karne/TrainKarne.tsx', "{tur && tur.netP1x !== null && tur.kalip === 'likidite' ?", "{false ?"),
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
