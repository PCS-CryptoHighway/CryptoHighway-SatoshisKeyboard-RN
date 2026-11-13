#!/usr/bin/env python3
"""RN R-4 (TRAIN-ESLIK dalga 1, P04 `bolge`) — `__tests__/p04.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r4): SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> python3 tools/nobet/train_p04_mutasyon.py [S1 V2 …]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
S = T + 'bolge/sunum.ts'
V = T + 'kalip/KalipBolge.tsx'
TEST = T + '__tests__/p04.test.tsx'

M = [
    ('S1 değme olayı yok', S, "case 'eval': return 'degdi';", "case 'eval': return null;"),
    ('S2 tuttu sesi loss', S, "case 'tuttu': return { ses: 'win', haptik: 'successPop' };", "case 'tuttu': return { ses: 'loss', haptik: 'successPop' };"),
    ('S3 yeni seferde önceki iz kalır', V, "    oncekiIz.current = null;\n  }, [sefer.id]);", "  }, [sefer.id]);"),
    ('S4 yeni bölge olay sayılır', S, "    if (!o) continue;\n", "    if (!o) { const ol0 = olay(z.st); if (ol0) cikti.push({ bolgeId: z.id, olay: ol0, sesCalar: true }); continue; }\n"),
    ('S5 tur kapanışında da ses', S, "sesCalar: !(z.turBitti && !o.turBitti)", "sesCalar: true"),
    ('S6 tek ses ilk olay', S, "for (let i = olaylar.length - 1; i >= 0; i--)", "for (let i = 0; i < olaylar.length; i++)"),
    ('S7 resT farkı yok sayılır', S, " || (o.resT === null && z.resT !== null)", ""),
    ('S8 vuruş doğrusal', S, "return (1 - p) * (1 - p);", "return 1 - p;"),
    ('S9 izlenen dolgu .10', S, "export const DOLGU_IZLENEN = 0.16;", "export const DOLGU_IZLENEN = 0.1;"),
    ('S10 biten bant pencere dışı da', S, "if (pencereBasMs === null || z.resT === null || !(z.resT >= pencereBasMs)) return [];", "if (z.resT === null) return [];"),
    ('S11 taraf rengi ters', S, "rol: z.side === 'S' ? 'destek' : 'direnc'", "rol: z.side === 'S' ? 'direnc' : 'destek'"),
    ('S12 taslak eşitlikte destek', S, "return (bas + son) / 2 > canliY ? 'S' : 'R';", "return (bas + son) / 2 >= canliY ? 'S' : 'R';"),
    ('S13 yakınlık kırpılmaz', S, ": kirp01(1 - uzaklikAtr / far);", ": 1 - uzaklikAtr / far;"),
    ('S14 odak puanlananı atlar', S, "  if (e) return e;\n", ""),
    ('S15 odak VOID sınanmış', S, "z.st === 'held' || z.st === 'broken' || z.st === 'flat'), z => z.resT ?? 0);", "z.st === 'held' || z.st === 'broken' || z.st === 'flat' || z.st === 'void'), z => z.resT ?? 0);"),
    ('S16 kilit WS sormaz', S, "!canliVar || grafikCevrimdisi;", "!canliVar;"),
    ('S17 VOID rolü zarar', S, "case 'void': return turDurumRolu('VOID');", "case 'void': return 'zarar';"),
    ('S18 dokunuş payı 10', S, "export const DOKUNUS_PAYI = 6;", "export const DOKUNUS_PAYI = 10;"),
    ('S19 değme mumu pencere sormaz', S, " || !(touchTMs >= pencereBasMs)) return null;", ") return null;"),
    ('V1 dokunuşta b ikinci uçtan', V, "      let b = a;\n      if (!dokunus) {", "      let b = a + 1;\n      if (!dokunus) {"),
    ('V2 kilitliyken de çizer', V, "onStartShouldSetPanResponder: () => !kapali.current.mesgul && !kapali.current.kilitli,", "onStartShouldSetPanResponder: () => !kapali.current.mesgul,"),
    ('V3 tutma eşiği düz', V, "renk: o.renk('veri'), stil: 'kesik', baslik: t('sk.train.p04.tutmaEsigi')", "renk: o.renk('veri'), stil: 'duz', baslik: t('sk.train.p04.tutmaEsigi')"),
    ('V4 ret satırı yok', V, "      setCizimHatasi(h ? dersle(h, ders) : null);\n", ""),
    ('V5 boş liste yok', V, "{acik.length === 0 && seferAcik ? <BosListe /> : null}", "{null}"),
    ('V6 odak kartı yok', V, "{odakBolge ? <OdakKarti", "{false && odakBolge ? <OdakKarti"),
    ('V7 sınanan sayısı VOID dahil', V, "tum.filter(z => B.sinandiMi(z.st)).length", "tum.length"),
    ('V8 tost yok', V, "    if (metin) setToast({ id: `${son.bolgeId}·${son.olay}`, metin });\n", ""),
    ('V9 değme noktası yok', V, "return an === null ? [] : [{ id: `train.bolge.${z.id}.degme`", "return true ? [] : [{ id: `train.bolge.${z.id}.degme`"),
    ('V10 başka bolge dersi de oynar', T + 'bicim.ts', "export const bolgeOynanirMi = (dersId: string | undefined): boolean => dersId === 'P04';", "export const bolgeOynanirMi = (dersId: string | undefined): boolean => dersId !== undefined;"),
    ('V11 karne bozuk satırı da alır', S, "|| typeof o.st !== 'string' || !durumMu(o.st) || !sayiMi(o.turns)) return null;", "|| typeof o.st !== 'string') return null;"),
    ('R1 bolge kayıtsız', T + 'kalip/kayit.tsx', "  bolge: KalipBolge,", "  bolge: KalipIskeleti,"),
    ('R2 karne P04 tablosu yok', T + 'karne/TrainKarne.tsx', "{tur && tur.netP1x !== null && tur.kalip === 'bolge' ? <BolgeTuru tur={tur} /> : null}", "{null}"),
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
