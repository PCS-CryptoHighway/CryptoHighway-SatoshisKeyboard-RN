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
  K5 EN+TR `leaderboard.game.<slug>` her slug için var; streak · mindleague iOS
     `LBModule.rawValue` ile aynı ([K] iki dilde çevrilmez, KARAR 60)
  K6 `leaderboard.game` altında iOS'ta olmayan sekme adı 0
  K7 `MOUNTHLY` yazım hatası src'de 0
iOS ya da Server kaynağı okunamazsa ⚪ ölçülemedi (kopya liste ile yeşil verilmez).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir  # noqa: E402

AD = "tahta_sekme"
IOS_KOK = os.environ.get("SK_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
SERVER_KOK = os.environ.get("SK_SERVER_KOK") or os.path.join(os.path.dirname(KOK), "Server")
IOS_DOSYA = "CryptoHighway/Components/LeaderBoard/LeaderBoardFilterModel.swift"
SERVER_DOSYA = "src/features/leaderboard/olu-slug.ts"

EKRAN = "src/screens/LeaderboardScreen"
TIPLER = "src/services/leaderboard/leaderboard.types.ts"
SECICI = f"{EKRAN}/FilterPickers.tsx"
GIRIS = f"{EKRAN}/index.tsx"
# Oyuncu yüzeyi: ekran (ölü CH 1.3 `types.ts` enum'u hariç — hiçbir yerden içe aktarılmaz) + servis + hook.
TARANAN = [
    f"{EKRAN}/index.tsx", f"{EKRAN}/FilterPickers.tsx", f"{EKRAN}/LeaderboardTable.tsx",
    TIPLER, "src/services/leaderboard/leaderboard.service.ts", "src/hook/leaderboard/leaderboard.hook.ts",
]


def kardes_oku(kok, yol):
    """Önce `origin/sk` (birleşmiş gerçek), yoksa çalışma ağacı; ikisi de yoksa None."""
    r = subprocess.run(["git", "-C", kok, "show", f"origin/sk:{yol}"], capture_output=True, text=True)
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


ios = kardes_oku(IOS_KOK, IOS_DOSYA)
srv = kardes_oku(SERVER_KOK, SERVER_DOSYA)
if ios is None:
    bitir(OLCULEMEDI, f"{AD}: iOS {IOS_DOSYA} okunamadı — sekme aynası ölçülemedi")
if srv is None:
    bitir(OLCULEMEDI, f"{AD}: Server {SERVER_DOSYA} okunamadı — ölü slug kümesi ölçülemedi")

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

# K1
secici = oku(SECICI)
mg = re.search(r"GAME_OPTIONS\s*:\s*LeaderboardTitle\[\]\s*=\s*\[([^\]]*)\]", secici)
if not mg:
    ihlal.append(f"{SECICI}: K1 GAME_OPTIONS bulunamadı")
else:
    rn_sira = re.findall(r"'([^']+)'", mg.group(1))
    if rn_sira != IOS_SIRA:
        ihlal.append(f"{SECICI}:{satir(secici, mg.start())}: K1 GAME_OPTIONS iOS slug sırasıyla aynı değil "
                     f"(RN {len(rn_sira)} · iOS {len(IOS_SIRA)} sekme)")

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
        elif slug in ("streak", "mindleague") and oyun[slug] != IOS_AD[slug]:
            ihlal.append(f"{yol}: K5 leaderboard.game.{slug} iOS LBModule.rawValue ile aynı değil ([K])")
    for fazla in sorted(set(oyun) - set(IOS_SIRA)):
        ihlal.append(f"{yol}: K6 leaderboard.game.{fazla} iOS'ta olmayan sekme adı")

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
bitir(YESIL, f"{AD}: RN sekmeleri iOS ile aynı ({len(IOS_SIRA)}), ölü slug 0, i18n EN+TR tam")
