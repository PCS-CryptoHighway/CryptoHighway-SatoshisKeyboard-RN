#!/usr/bin/env python3
"""LFA ödülü yalnız sunucuda, RN `lfa:action` WS yolu (KARAR 73 · DENETİM-LFA §5) — RN-lfa-ws, 2026-10-08.

Dört yasa:

  L1 PARA FORMÜLÜ 0 — `src/` (test ve `__contract__` dışı .ts/.tsx) hiçbir yerde
     LFA ödülünü hesaplamaz ya da ölü REST yoluna taşımaz: `calculateOverloadValue`,
     `DIFFICULTY_MULTIPLIER`, `totalUsdEarned`, `lfaClaim`/`lfaSubmit`/`getUserLfaStats`,
     `useLFAClaim`/`useLFASubmit`/`useAutoClaimOnLeave`, `usdMultiplier` çarpımı ve
     ham `lfa/claim|score|stats` yolu yok. "Earned" yalnız sunucunun `p1xEarned`i.
  L2 MESAJ SETİ = SERVER — RN `src/store/LFA/lfaSoket.ts` üç şeyi Server'dan
     bayt bayt taşır: sunucunun yolladığı `lfa:*` tipleri (`lfa.socket.ts` +
     `wssOnline.ts`), `LFActionEnum` değerleri ve `LFActionPayloadSchema` alanları
     (`lfa.types.ts`). `../Server` yoksa ⚪ (yeşil değil).
  L3 TEK SOKET — `src/` içinde `type: 'lfa:action'` göndericisi en az bir dosyada
     (`lfaSoket.ts`) ve `new WebSocket(` yalnız `WebSocketProvider.tsx`te.
  L4 BİLİNEN KIRIK — `src/services/__contract__/bilinen-kirik.json` içinde `lfa`
     yolu taşıyan kayıt 0 (liste yalnız küçülür; REST sözleşmesi bayat kaydı
     ayrıca kırar).
  L5 VURUŞ KUTUSU (X114-D4-5) — bağlantı kopukken vuruş düşmez: store'un göndericisi
     `lfaSoket.ts`te kutudan geçer (`bagla(… => kutu.vurus(…))`), doğrudan `sendMessage`
     değil; kutunun dört sınırı (`lfaKutusu.ts › KUTU`: tavan · yaş · aralık tabanı/tavanı)
     iOS `RealTimeService.swift` (`lfaOutboxCap` · `lfaOutboxMaxAgeMs` · `lfaReplayGapMinMs` ·
     `lfaReplayGapMaxMs`) ile aynı. iOS `git show <ref>` ile okunur; yoksa ⚪ (yeşil değil).

Dedektör her koşuda kendini sınar (mutasyon): kör bir sayaç "0" derse yeşil ile
"bakamadım" aynı şekle bürünürdü (RN/CLAUDE.md).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, KIRMIZI, OLCULEMEDI, YESIL, bitir, izlenen_dosyalar, kardes_kaynak  # noqa: E402
from hex_yok import yorumsuz  # noqa: E402

SOKET_DOSYA = "src/store/LFA/lfaSoket.ts"
SAGLAYICI = "src/providers/WebSocketProvider/WebSocketProvider.tsx"
KIRIK_DOSYA = "src/services/__contract__/bilinen-kirik.json"
SERVER_SOKET = "src/features/lfa/lfa.socket.ts"
SERVER_WSS = "src/sockets/wssOnline.ts"
SERVER_TIPLER = "src/features/lfa/lfa.types.ts"
KUTU_DOSYA = "src/store/LFA/lfaKutusu.ts"
IOS_SERVIS = "CryptoHighway/Service/RealTime/RealTimeService.swift"
KUTU_ALANLARI = (("tavan", "lfaOutboxCap"), ("azamiYasMs", "lfaOutboxMaxAgeMs"),
                 ("aralikTabanMs", "lfaReplayGapMinMs"), ("aralikTavanMs", "lfaReplayGapMaxMs"))
EN_AZ_KOD = 900  # 2026-10-08 ölçümü: 1.0xx test dışı .ts/.tsx; dip alarmı

PARA_ADI = re.compile(
    r"\b(calculateOverloadValue|DIFFICULTY_MULTIPLIER|totalUsdEarned|lfaClaim|lfaSubmit|getUserLfaStats"
    r"|useLFAClaim|useLFASubmit|useAutoClaimOnLeave)\b")
CARPIM = re.compile(r"\*\s*(?:\([^()]*?)?[\w.?!]*\busdMultiplier\b|\busdMultiplier\b\s*\)?\s*\*(?!\*)")
OLU_YOL = re.compile(r"""['"`]/?lfa/(?:claim|score|stats)\b""")
GONDERICI = re.compile(r"type:\s*'lfa:action'")
SOKET_KUR = re.compile(r"\bnew WebSocket\(")
LFA_TIP = re.compile(r"type:\s*'(lfa:[a-z_]+)'")
RN_TIP = re.compile(r"'(lfa:[a-z_]+)'")
LFA_KEY = re.compile(r"^\w+ /lfa(?:/|$)", re.IGNORECASE)


def kapsam(yol):
    return (yol.startswith("src/") and yol.endswith((".ts", ".tsx"))
            and "/__tests__/" not in yol and "/__contract__/" not in yol)


def l1(yol, metin):
    """Para formülü ve ölü REST yolu: kod yorumsuz, dize içi sayılır."""
    isabet = []
    for no, satir in enumerate(yorumsuz(metin).split("\n"), 1):
        for m in PARA_ADI.finditer(satir):
            isabet.append((yol, no, f"para_formulu:{m.group(1)}"))
        if CARPIM.search(satir):
            isabet.append((yol, no, "para_formulu:usdMultiplier_carpimi"))
        if OLU_YOL.search(satir):
            isabet.append((yol, no, "olu_rest_yolu"))
    return isabet


def l3(yol, metin):
    """Tek soket: `new WebSocket(` yalnız sağlayıcıda."""
    if yol == SAGLAYICI:
        return []
    return [(yol, no, "ikinci_soket") for no, satir in enumerate(yorumsuz(metin).split("\n"), 1)
            if SOKET_KUR.search(satir)]


def l4(metin):
    try:
        kayitlar = json.loads(metin)["kayitlar"]
    except (ValueError, KeyError, TypeError):
        return [(KIRIK_DOSYA, 0, "json_okunamadi")]
    return [(KIRIK_DOSYA, i + 1, f"lfa_kirik_kaydi:{k.get('key', '?')}")
            for i, k in enumerate(kayitlar) if LFA_KEY.search(str(k.get("key", "")))]


def _liste(kod, ad):
    """`export const AD = [ 'a', 'b' ] as const` → {'a','b'}."""
    m = re.search(rf"export const {ad}\b[^=]*=\s*\[([^\]]*)\]", kod)
    return set(re.findall(r"""['"]([A-Za-z:_]+)['"]""", m.group(1))) if m else None


def l2(rn_kod, soket_kod, wss_kod, tip_kod):
    """RN üçlüsü = Server üçlüsü (kümeler eşit)."""
    isabet = []
    rn = yorumsuz(rn_kod or "")
    sunucu_tipler = set(LFA_TIP.findall(yorumsuz(soket_kod))) | set(LFA_TIP.findall(yorumsuz(wss_kod)))
    rn_tipler = _liste(rn, "LFA_GELEN_TIPLER")
    if rn_tipler != sunucu_tipler:
        isabet.append((SOKET_DOSYA, 0, f"gelen_tipler:{sorted(rn_tipler or [])}!={sorted(sunucu_tipler)}"))
    m = re.search(r"LFActionEnum\s*=\s*z\.enum\(\[([^\]]*)\]", yorumsuz(tip_kod))
    sunucu_eylem = set(re.findall(r"""["']([A-Za-z]+)["']""", m.group(1))) if m else set()
    rn_eylem = _liste(rn, "LFA_EYLEMLERI")
    if not sunucu_eylem or rn_eylem != sunucu_eylem:
        isabet.append((SOKET_DOSYA, 0, f"eylemler:{sorted(rn_eylem or [])}!={sorted(sunucu_eylem)}"))
    m = re.search(r"LFActionPayloadSchema\s*=\s*z\.object\(\{(.*?)\}\)", yorumsuz(tip_kod), re.S)
    sunucu_alan = set(re.findall(r"^\s*(\w+)\s*:", m.group(1), re.M)) if m else set()
    rn_alan = _liste(rn, "LFA_GONDERI_ALANLARI")
    if not sunucu_alan or rn_alan != sunucu_alan:
        isabet.append((SOKET_DOSYA, 0, f"gonderi_alanlari:{sorted(rn_alan or [])}!={sorted(sunucu_alan)}"))
    return isabet


def _sayi(m):
    return float(m.group(1).replace("_", "")) if m else None


def l5(soket_kod, kutu_kod, ios_kod):
    """Vuruş kutusu: gönderici kutudan geçer · RN sınırları = iOS sınırları."""
    isabet = []
    soket = yorumsuz(soket_kod or "")
    if not re.search(r"\.bagla\(\s*\w+\s*=>\s*kutu\.vurus\(", soket):
        isabet.append((SOKET_DOSYA, 0, "gonderici_kutusuz"))
    if re.search(r"\.bagla\(\s*\w+\s*=>\s*ws\.sendMessage\(", soket):
        isabet.append((SOKET_DOSYA, 0, "dogrudan_gonderim"))
    kutu = yorumsuz(kutu_kod or "")
    ios = ios_kod or ""
    for rn_ad, ios_ad in KUTU_ALANLARI:
        rn = _sayi(re.search(rf"\b{rn_ad}:\s*([\d_]+)", kutu))
        iy = _sayi(re.search(rf"\blet {ios_ad}(?::\s*\w+)?\s*=\s*([\d_]+)", ios))
        if rn is None or iy is None or rn != iy:
            isabet.append((KUTU_DOSYA, 0, f"kutu_siniri:{rn_ad}={rn}!=iOS {ios_ad}={iy}"))
    return isabet


KUTU_SOKET_IYI = "store.bagla(action => kutu.vurus(action));"
KUTU_IYI = "export const KUTU = { tavan: 240, azamiYasMs: 25_000, aralikTabanMs: 12, aralikTavanMs: 400 } as const;"
IOS_IYI = """private let lfaOutboxCap = 240
private let lfaOutboxMaxAgeMs: Double = 25_000
private let lfaReplayGapMinMs: Double = 12
private let lfaReplayGapMaxMs: Double = 400"""
L5_MUTASYONLARI = [
    ((KUTU_SOKET_IYI, KUTU_IYI, IOS_IYI), set()),
    (("store.bagla(action => ws.sendMessage(lfaGonderisi(action)));", KUTU_IYI, IOS_IYI), {"gonderici_kutusuz", "dogrudan_gonderim"}),
    (("// store.bagla(action => kutu.vurus(action));", KUTU_IYI, IOS_IYI), {"gonderici_kutusuz"}),
    ((KUTU_SOKET_IYI, KUTU_IYI.replace("tavan: 240", "tavan: 300"), IOS_IYI), {"kutu_siniri"}),
    ((KUTU_SOKET_IYI, KUTU_IYI.replace("25_000", "30_000"), IOS_IYI), {"kutu_siniri"}),
    ((KUTU_SOKET_IYI, KUTU_IYI, IOS_IYI.replace("= 12", "= 8")), {"kutu_siniri"}),
    ((KUTU_SOKET_IYI, KUTU_IYI.replace("aralikTavanMs: 400", ""), IOS_IYI), {"kutu_siniri"}),
    ((KUTU_SOKET_IYI, KUTU_IYI, ""), {"kutu_siniri"}),
]


SOKET_IYI = """export const LFA_GELEN_TIPLER = ['lfa:state_update', 'lfa:action_rejected', 'lfa:omegatsu_result'] as const;
export const LFA_EYLEMLERI = ['Normal', 'Dash', 'Onegetsu', 'Ultimate', 'Omegatsu', 'Passive'] as const;
export const LFA_GONDERI_ALANLARI = ['action', 'timestamp'] as const;"""
SUNUCU_SOKET = "sendToClient(u, { type: 'lfa:action_rejected' }); x({ type: 'lfa:omegatsu_result' })"
SUNUCU_WSS = "ws.send(JSON.stringify({ type: 'lfa:state_update', payload }))"
SUNUCU_TIP = """export const LFActionEnum = z.enum(["Normal", "Dash", "Onegetsu", "Ultimate", "Omegatsu", "Passive"]);
export const LFActionPayloadSchema = z.object({
  action: LFActionEnum,
  timestamp: z.number().positive(),
});"""

MUTASYONLAR = [
    (l1, "src/store/LFA/a.ts", "const usd = state.calculateOverloadValue();", {"para_formulu:calculateOverloadValue"}),
    (l1, "src/store/LFA/a.ts", "const DIFFICULTY_MULTIPLIER = 1000;", {"para_formulu:DIFFICULTY_MULTIPLIER"}),
    (l1, "src/hook/LFA/a.ts", "export const useLFAClaim = () => useMutation();", {"para_formulu:useLFAClaim"}),
    (l1, "src/hook/LFA/a.ts", "import { useAutoClaimOnLeave } from './x';", {"para_formulu:useAutoClaimOnLeave"}),
    (l1, "src/store/LFA/a.ts", "finalCombo = state.combo * stats.usdMultiplier;", {"para_formulu:usdMultiplier_carpimi"}),
    (l1, "src/services/lfa/a.ts", "await apiClient.post(`lfa/claim`, { combo });", {"olu_rest_yolu"}),
    (l1, "src/services/lfa/a.ts", "apiClient.get('/lfa/stats')", {"olu_rest_yolu"}),
    (l1, "src/services/lfa/a.ts", "apiClient.get('/lfa/badge')", set()),
    (l1, "src/store/LFA/a.ts", "// const usd = calculateOverloadValue(); eskiydi", set()),
    (l1, "src/sk/lfa/a.ts", "return goldBonusDegeri(stats.usdMultiplier);", set()),
    (l1, "src/store/LFA/a.ts", "lastP1xEarned: state.p1xEarned,", set()),
    (l3, "src/store/LFA/lfaSoket.ts", "const s = new WebSocket(adres);", {"ikinci_soket"}),
    (l3, SAGLAYICI, "soketKur: adres => new WebSocket(adres) as any,", set()),
    (l3, "src/a.ts", "// new WebSocket(adres) eskiydi", set()),
]
KIRIK_MUTASYONLARI = [
    ('{"kayitlar": [{"key": "POST /lfa/claim"}, {"key": "GET /roles"}]}', {"lfa_kirik_kaydi:POST /lfa/claim"}),
    ('{"kayitlar": [{"key": "GET /roles"}]}', set()),
    ('{"kayitlar": [{"key": "GET /v3/badges/lfa/x"}]}', set()),
    ("bozuk", {"json_okunamadi"}),
]
L2_MUTASYONLARI = [
    ((SOKET_IYI, SUNUCU_SOKET, SUNUCU_WSS, SUNUCU_TIP), set()),
    ((SOKET_IYI.replace("'lfa:omegatsu_result'", ""), SUNUCU_SOKET, SUNUCU_WSS, SUNUCU_TIP), {"gelen_tipler"}),
    ((SOKET_IYI, SUNUCU_SOKET + " y({ type: 'lfa:yeni' })", SUNUCU_WSS, SUNUCU_TIP), {"gelen_tipler"}),
    ((SOKET_IYI.replace("'Passive'", "'Pasif'"), SUNUCU_SOKET, SUNUCU_WSS, SUNUCU_TIP), {"eylemler"}),
    ((SOKET_IYI.replace("'timestamp'", "'ts'"), SUNUCU_SOKET, SUNUCU_WSS, SUNUCU_TIP), {"gonderi_alanlari"}),
    ((SOKET_IYI, SUNUCU_SOKET, SUNUCU_WSS, SUNUCU_TIP.replace("action: LFActionEnum,", "action: LFActionEnum,\n  signature: z.string(),")), {"gonderi_alanlari"}),
    (("", SUNUCU_SOKET, SUNUCU_WSS, SUNUCU_TIP), {"gelen_tipler", "eylemler", "gonderi_alanlari"}),
]


def mutasyon():
    kor = []
    for fn, yol, ornek, beklenen in MUTASYONLAR:
        bulunan = {ad for _y, _n, ad in fn(yol, ornek)}
        if bulunan != beklenen:
            kor.append(f"{fn.__name__} {ornek!r}: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    for ornek, beklenen in KIRIK_MUTASYONLARI:
        bulunan = {ad for _y, _n, ad in l4(ornek)}
        if bulunan != beklenen:
            kor.append(f"l4 {ornek!r}: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    for girdi, beklenen in L2_MUTASYONLARI:
        bulunan = {ad.split(":")[0] for _y, _n, ad in l2(*girdi)}
        if bulunan != beklenen:
            kor.append(f"l2 {girdi[0][:40]!r}…: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    for girdi, beklenen in L5_MUTASYONLARI:
        bulunan = {ad.split(":")[0] for _y, _n, ad in l5(*girdi)}
        if bulunan != beklenen:
            kor.append(f"l5 {girdi[0][:40]!r}…: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    return kor


def oku(yol, kok=KOK):
    with open(os.path.join(kok, yol), encoding="utf-8", errors="replace") as f:
        return f.read()


def server_koku():
    adaylar = [os.environ.get("SK_SERVER_DIR"), os.path.join(KOK, "..", "Server")]
    return next((a for a in adaylar if a and os.path.exists(os.path.join(a, ".git"))), None)


def ios_oku():
    """iOS servisini sabit ref'ten okur (`kardes_kaynak`); okunamazsa None."""
    k = kardes_kaynak("IOS")
    try:
        return subprocess.run(["git", "-C", k["kok"], "show", f"{k['ref']}:{IOS_SERVIS}"],
                              capture_output=True, text=True, check=True).stdout
    except (subprocess.CalledProcessError, FileNotFoundError):
        return None


def main():
    liste = "--liste" in sys.argv[1:]
    kor = mutasyon()
    if kor:
        for k in kor:
            print(f"   {k}")
        toplam = len(MUTASYONLAR) + len(KIRIK_MUTASYONLARI) + len(L2_MUTASYONLARI) + len(L5_MUTASYONLARI)
        bitir(KIRMIZI, f"lfa_ws: dedektör kör — {len(kor)}/{toplam} mutasyon yakalanmadı")

    kod = [y for y in izlenen_dosyalar("src") if kapsam(y)]
    if len(kod) < EN_AZ_KOD:
        bitir(OLCULEMEDI, f"lfa_ws: vakum — {len(kod)} kod (en az {EN_AZ_KOD})")

    kirmizi = []
    gonderici = 0
    for y in kod:
        m = oku(y)
        kirmizi.extend(l1(y, m))
        kirmizi.extend(l3(y, m))
        gonderici += len(GONDERICI.findall(yorumsuz(m)))
    if gonderici == 0:
        kirmizi.append((SOKET_DOSYA, 0, "gonderici_yok:lfa:action"))
    if not os.path.exists(os.path.join(KOK, SAGLAYICI)):
        kirmizi.append((SAGLAYICI, 0, "saglayici_yok"))
    if os.path.exists(os.path.join(KOK, KIRIK_DOSYA)):
        kirmizi.extend(l4(oku(KIRIK_DOSYA)))
    else:
        kirmizi.append((KIRIK_DOSYA, 0, "kirik_dosyasi_yok"))

    sunucu = server_koku()
    ayna = "⚪ Server yok"
    if sunucu:
        eksik = [d for d in (SERVER_SOKET, SERVER_WSS, SERVER_TIPLER) if not os.path.exists(os.path.join(sunucu, d))]
        if eksik:
            kirmizi.append(("Server", 0, f"server_dosyasi_yok:{eksik}"))
            ayna = "🔴 Server dosyası yok"
        else:
            rn = oku(SOKET_DOSYA) if os.path.exists(os.path.join(KOK, SOKET_DOSYA)) else ""
            l2_isabet = l2(rn, oku(SERVER_SOKET, sunucu), oku(SERVER_WSS, sunucu), oku(SERVER_TIPLER, sunucu))
            kirmizi.extend(l2_isabet)
            ayna = "🟢 mesaj seti = Server" if not l2_isabet else "🔴 mesaj seti ≠ Server"

    ios = ios_oku()
    if ios is None:
        kutu_ayna = "⚪ iOS yok"
    else:
        rn_soket = oku(SOKET_DOSYA) if os.path.exists(os.path.join(KOK, SOKET_DOSYA)) else ""
        rn_kutu = oku(KUTU_DOSYA) if os.path.exists(os.path.join(KOK, KUTU_DOSYA)) else ""
        l5_isabet = l5(rn_soket, rn_kutu, ios)
        kirmizi.extend(l5_isabet)
        kutu_ayna = "🟢 kutu = iOS" if not l5_isabet else "🔴 kutu ≠ iOS"

    if liste or kirmizi:
        for y, no, ad in kirmizi:
            print(f"   {y}:{no} {ad}")
    toplam = len(MUTASYONLAR) + len(KIRIK_MUTASYONLARI) + len(L2_MUTASYONLARI) + len(L5_MUTASYONLARI)
    ozet = (f"{len(kod)} kod · L1+L3+L4 {len(kirmizi)} · gönderici {gonderici} · L2 {ayna}"
            f" · L5 {kutu_ayna} · mutasyon {toplam}/{toplam}")
    if kirmizi:
        bitir(KIRMIZI, f"lfa_ws: {ozet}")
    if not sunucu or ios is None:
        bitir(OLCULEMEDI, f"lfa_ws: {ozet}")
    bitir(YESIL, f"lfa_ws: {ozet}")


if __name__ == "__main__":
    main()
