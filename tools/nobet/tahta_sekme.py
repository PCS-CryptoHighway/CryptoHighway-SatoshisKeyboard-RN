"""Leaderboard sekmeleri iOS aynası (KARAR 73; DENETİM-LFA-CLAIM-LEADERBOARD §1 B3, Blok 42).

Oyuncunun seçebildiği her tahta DOLAR: RN sekmeleri iOS `LBModule.slug` listesiyle
aynı sırada aynıdır (lfa · market · streak · mindleague), varsayılan ilk sekmedir.
Sunucunun kasıtlı boş stub'ı (`OLU_TAHTA_SLUGLARI`: dailychallenge · achievements ·
wallet) RN'de seçenek, tip ya da dal olarak 0. Stub ve `leaderboard.olu_slug` ölçümü
sunucuda kalır (eski 1.3 istemcileri için); RN ona istek atmaz.

Ölçülen (her biri dosya:satır + kural adı; değer basılmaz):
  K1 FilterPickers `GAME_OPTIONS` sırası = iOS slug sırası
  K2 `LeaderboardTitle` birliği = iOS slug kümesi
  K3 `DEFAULT_TITLE` = iOS ilk slug
  K4 sunucu ölü slug'ı RN leaderboard kodunda literal 0
  K5 EN+TR `leaderboard.game.<slug>` her slug için var ve DÖRDÜ de iOS
     `LBModule.rawValue` ile birebir ([K] iki dilde çevrilmez; KARAR 60, KARAR 73 b′ —
     Blok 50: "LFA" / "Market" CH 1.3 kalıntısıydı, kısa ad yalnız çip/çekmece rolünde)
  K5′ seçili tahta adı tek satır + `adjustsFontSizeToFit` + `minimumFontScale={0.7}`
     (iOS `ExpandablePicker` `lineLimit(1)` · `minimumScaleFactor(0.7)` aynası; kırpma yok)
  K11 admin `tahtaSecenekleri.ts` başlıkları = iOS `LBModule.rawValue` (aynı ad her yerde)
  K6 `leaderboard.game` altında iOS'ta olmayan sekme adı 0
  K7 `MOUNTHLY` yazım hatası src'de 0
  K8 tahta kümesi tek kaynak `src/services/leaderboard/tahtalar.ts`: `OYUNCU_TAHTALARI`
     (admin etiketleri `Admin/LeaderboardRewards/tahtaSecenekleri.ts`, `ODUL_TAHTALARI`'ndan)
     (K1–K3 bunu ölçer), oyuncu seçicisi ve admin ekranları onu içe aktarır; admin
     ekranlarında tahta slug'ı literal `id: '<slug>'` 0 (CH 1.3 kopya listeleri)
  K9 admin ödül tahtaları `ODUL_TAHTALARI` = oyuncu tahtaları ∩ Server
     `fetchLeaderboardRankings` switch'i (orada olmayan tahtaya ödül tanımı kimseye
     ödemez: `default: return []`). Server streak/mindleague'i ekleyince bu kural
     kırmızı verir → listeye eklenir (kendiliğinden kapanan istisna)
  K10 ekranın ölü CH 1.3 `types.ts` enum'u (LBModule · WALLET) yok
iOS ya da Server kaynağı okunamazsa ⚪ ölçülemedi (kopya liste ile yeşil verilmez).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak  # noqa: E402

AD = "tahta_sekme"
# Kök + ref filo env'inden (`ortak.kardes_kaynak`, Blok 162). Eski dilim adı `SK_SERVER_KOK` önce gelir.
_KI, _KS = kardes_kaynak("IOS"), kardes_kaynak("Server")
IOS_KOK, IOS_REF = _KI["kok"], _KI["ref"]
SERVER_KOK = os.environ.get("SK_SERVER_KOK") or _KS["kok"]
SERVER_REF = _KS["ref"]
IOS_DOSYA = "CryptoHighway/Components/LeaderBoard/LeaderBoardFilterModel.swift"
SERVER_DOSYA = "src/features/leaderboard/olu-slug.ts"
SERVER_ODUL = "src/features/leaderboard/reward/leaderboard.reward.service.ts"

EKRAN = "src/screens/LeaderboardScreen"
TIPLER = "src/services/leaderboard/leaderboard.types.ts"
KAYNAK = "src/services/leaderboard/tahtalar.ts"
SECICI = f"{EKRAN}/FilterPickers.tsx"
ADMIN = [
    "src/screens/Admin/LeaderboardRewards/ManualDistributionScreen.tsx",
    "src/screens/Admin/LeaderboardRewards/RewardConfigFormScreen.tsx",
]
ADMIN_ETIKET = "src/screens/Admin/LeaderboardRewards/tahtaSecenekleri.ts"
GIRIS = f"{EKRAN}/index.tsx"
# Oyuncu + admin yüzeyi: ekran + servis + hook + tek kaynak + admin ödül ekranları.
TARANAN = [
    f"{EKRAN}/index.tsx", f"{EKRAN}/FilterPickers.tsx", f"{EKRAN}/LeaderboardTable.tsx",
    TIPLER, KAYNAK, "src/services/leaderboard/leaderboard.service.ts", "src/hook/leaderboard/leaderboard.hook.ts",
    *ADMIN,
]


def kardes_oku(kok, ref, yol):
    """Önce filo ref'i (varsayılan origin/sk = birleşmiş gerçek), yoksa çalışma ağacı; ikisi de yoksa None."""
    r = subprocess.run(["git", "-C", kok, "show", f"{ref}:{yol}"], capture_output=True, text=True)
    if r.returncode == 0 and r.stdout:
        return r.stdout
    p = os.path.join(kok, yol)
    if os.path.isfile(p):
        with open(p, encoding="utf-8") as f:
            return f.read()
    return None


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        return f.read()


def satir(metin, idx):
    return metin.count("\n", 0, idx) + 1


ios = kardes_oku(IOS_KOK, IOS_REF, IOS_DOSYA)
srv = kardes_oku(SERVER_KOK, SERVER_REF, SERVER_DOSYA)
if ios is None:
    bitir(OLCULEMEDI, f"{AD}: iOS {IOS_DOSYA} okunamadı — sekme aynası ölçülemedi")
if srv is None:
    bitir(OLCULEMEDI, f"{AD}: Server {SERVER_DOSYA} okunamadı — ölü slug kümesi ölçülemedi")
odul = kardes_oku(SERVER_KOK, SERVER_REF, SERVER_ODUL)
if odul is None:
    bitir(OLCULEMEDI, f"{AD}: Server {SERVER_ODUL} okunamadı — ödül tahtaları ölçülemedi")
mf = re.search(r"async function fetchLeaderboardRankings\b.*?switch \(leaderboardId\) \{(.*?)\n  \}", odul, re.S)
if not mf:
    bitir(OLCULEMEDI, f"{AD}: Server fetchLeaderboardRankings switch'i ayrıştırılamadı")
SUNUCU_ODUL = re.findall(r"case '([^']+)':", mf.group(1))
if not SUNUCU_ODUL:
    bitir(OLCULEMEDI, f"{AD}: Server ödül switch'i boş okundu")

# iOS: `enum LBModule` → case sırası + rawValue; `var slug` → case → slug.
m = re.search(r"enum LBModule\b[^{]*\{(.*?)\n\}", ios, re.S)
if not m:
    bitir(OLCULEMEDI, f"{AD}: iOS LBModule ayrıştırılamadı")
govde = m.group(1)
ios_caseler = re.findall(r"^\s*case\s+(\w+)\s*=\s*\"([^\"]+)\"", govde, re.M)
ios_slug = dict(re.findall(r"case\s+\.(\w+):\s*return\s+\"([^\"]+)\"", govde))
if not ios_caseler or set(ad for ad, _ in ios_caseler) != set(ios_slug):
    bitir(OLCULEMEDI, f"{AD}: iOS LBModule case/slug eşleşmedi")
IOS_SIRA = [ios_slug[ad] for ad, _ in ios_caseler]
IOS_AD = {ios_slug[ad]: ham for ad, ham in ios_caseler}

ms = re.search(r"OLU_TAHTA_SLUGLARI[^=]*=\s*\[([^\]]*)\]", srv)
if not ms:
    bitir(OLCULEMEDI, f"{AD}: Server OLU_TAHTA_SLUGLARI ayrıştırılamadı")
OLU = re.findall(r"'([^']+)'", ms.group(1))
if not OLU:
    bitir(OLCULEMEDI, f"{AD}: Server ölü slug kümesi boş okundu")

ihlal = []

def dizi(metin, ad):
    m = re.search(ad + r"\s*:\s*(?:readonly\s+)?LeaderboardTitle\[\]\s*=\s*\[([^\]]*)\]", metin)
    return (re.findall(r"'([^']+)'", m.group(1)), satir(metin, m.start())) if m else (None, 0)


# K1
kaynak = oku(KAYNAK) if os.path.isfile(os.path.join(KOK, KAYNAK)) else ""
rn_sira, ks = dizi(kaynak, "OYUNCU_TAHTALARI")
if rn_sira is None:
    ihlal.append(f"{KAYNAK}: K1 OYUNCU_TAHTALARI bulunamadı")
elif rn_sira != IOS_SIRA:
    ihlal.append(f"{KAYNAK}:{ks}: K1 OYUNCU_TAHTALARI iOS slug sırasıyla aynı değil "
                 f"(RN {len(rn_sira)} · iOS {len(IOS_SIRA)} sekme)")
secici = oku(SECICI)
if not re.search(r"export const GAME_OPTIONS\b[^=]*=\s*OYUNCU_TAHTALARI\b", secici):
    ihlal.append(f"{SECICI}: K8 GAME_OPTIONS tek kaynaktan (OYUNCU_TAHTALARI) gelmiyor")

# K2
tipler = oku(TIPLER)
mt = re.search(r"export type LeaderboardTitle\s*=([^;]*);", tipler)
if not mt:
    ihlal.append(f"{TIPLER}: K2 LeaderboardTitle bulunamadı")
elif set(re.findall(r"'([^']+)'", mt.group(1))) != set(IOS_SIRA):
    ihlal.append(f"{TIPLER}:{satir(tipler, mt.start())}: K2 LeaderboardTitle iOS slug kümesiyle aynı değil")

# K3
giris = oku(GIRIS)
md = re.search(r"DEFAULT_TITLE\s*:\s*LeaderboardTitle\s*=\s*'([^']+)'", giris)
if not md:
    ihlal.append(f"{GIRIS}: K3 DEFAULT_TITLE bulunamadı")
elif md.group(1) != IOS_SIRA[0]:
    ihlal.append(f"{GIRIS}:{satir(giris, md.start())}: K3 DEFAULT_TITLE iOS ilk sekmesi değil")

# K4
for yol in TARANAN:
    if not os.path.isfile(os.path.join(KOK, yol)):
        continue  # yokluğu K1/K8/K9 ölçer
    metin = oku(yol)
    for olu in OLU:
        for mo in re.finditer(r"""['"`]""" + re.escape(olu) + r"""['"`]""", metin):
            ihlal.append(f"{yol}:{satir(metin, mo.start())}: K4 sunucu ölü slug'ı literal")

# K5 + K6
for dil in ("en", "tr"):
    yol = f"src/localization/locales/{dil}.json"
    oyun = json.loads(oku(yol)).get("leaderboard", {}).get("game", {})
    for slug in IOS_SIRA:
        if not isinstance(oyun.get(slug), str) or not oyun[slug].strip():
            ihlal.append(f"{yol}: K5 leaderboard.game.{slug} yok")
        elif oyun[slug] != IOS_AD[slug]:
            ihlal.append(f"{yol}: K5 leaderboard.game.{slug} iOS LBModule.rawValue ile aynı değil ([K], KARAR 73 b′)")
    for fazla in sorted(set(oyun) - set(IOS_SIRA)):
        ihlal.append(f"{yol}: K6 leaderboard.game.{fazla} iOS'ta olmayan sekme adı")

# K5′ seçili tahta adı tek satır + iOS `ExpandablePicker` küçülme tabanı (0.7); kırpma yok
ms5 = re.search(r"<Text\b([^>]*)>\s*\{t\(gameLabelKey\(selectedGame\)\)\}", secici, re.S)
if not ms5:
    ihlal.append(f"{SECICI}: K5′ seçili tahta adı Text'i bulunamadı")
else:
    ozellik = ms5.group(1)
    for gerek in ("numberOfLines={1}", "adjustsFontSizeToFit", "minimumFontScale={0.7}"):
        if gerek not in ozellik:
            ihlal.append(f"{SECICI}:{satir(secici, ms5.start())}: K5′ seçili tahta adında {gerek} yok (iOS lineLimit(1) · minimumScaleFactor(0.7))")

# K11 admin tahta başlığı = iOS kanonik ad (aynı ad her yerde)
etiket = oku(ADMIN_ETIKET)
for slug in IOS_SIRA:
    me = re.search(r"\b" + re.escape(slug) + r":\s*\{\s*title:\s*'([^']*)'", etiket)
    if me and me.group(1) != IOS_AD[slug]:
        ihlal.append(f"{ADMIN_ETIKET}:{satir(etiket, me.start())}: K11 admin başlığı iOS LBModule.rawValue ile aynı değil")

# K8 admin
SLUGLAR = set(IOS_SIRA) | set(OLU) | set(SUNUCU_ODUL)
for yol in ADMIN:
    metin = oku(yol)
    if "ODUL_TAHTA_SECENEKLERI" not in metin:
        ihlal.append(f"{yol}: K8 admin tahta listesi tek kaynaktan (ODUL_TAHTA_SECENEKLERI) gelmiyor")
    for mo in re.finditer(r"id:\s*'([^']+)'", metin):
        if mo.group(1) in SLUGLAR:
            ihlal.append(f"{yol}:{satir(metin, mo.start())}: K8 admin ekranında kopya tahta slug'ı")

# K9
odul_rn, os_ = dizi(kaynak, "ODUL_TAHTALARI")
beklenen = [s_ for s_ in IOS_SIRA if s_ in SUNUCU_ODUL]
if odul_rn is None:
    ihlal.append(f"{KAYNAK}: K9 ODUL_TAHTALARI bulunamadı")
elif odul_rn != beklenen:
    ihlal.append(f"{KAYNAK}:{os_}: K9 ODUL_TAHTALARI ≠ oyuncu tahtaları ∩ Server ödül switch'i "
                 f"(RN {len(odul_rn)} · beklenen {len(beklenen)})")

# K10 ölü CH 1.3 enum dosyası (LBModule · WALLET; içe aktaran 0) geri gelmez
if os.path.isfile(os.path.join(KOK, EKRAN, "types.ts")):
    ihlal.append(f"{EKRAN}/types.ts: K10 ölü CH 1.3 LBModule enum'u (WALLET dahil) duruyor")

# K7
for yol in subprocess.run(["git", "ls-files", "src"], cwd=KOK, capture_output=True, text=True).stdout.split():
    if not yol.endswith((".ts", ".tsx", ".js", ".json")):
        continue
    metin = oku(yol)
    for mo in re.finditer(r"MOUNTHLY", metin):
        ihlal.append(f"{yol}:{satir(metin, mo.start())}: K7 MOUNTHLY yazım hatası")

for s in ihlal:
    print("  " + s)
if ihlal:
    bitir(KIRMIZI, f"{AD}: {len(ihlal)} ihlal (iOS {len(IOS_SIRA)} sekme · Server ölü {len(OLU)} slug)")
eksik = [s_ for s_ in IOS_SIRA if s_ not in SUNUCU_ODUL]
not_ = f" · ödülsüz tahta (Server dilimi): {', '.join(eksik)}" if eksik else ""
bitir(YESIL, f"{AD}: RN sekmeleri iOS ile aynı ({len(IOS_SIRA)}), ölü slug 0, i18n EN+TR tam, "
             f"admin = oyuncu ∩ Server ödül ({len(beklenen)}){not_}")
