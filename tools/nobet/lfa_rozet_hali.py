"""LFA rozet / yuva isteğinin KARAR 93 hâli — iOS `LFARozetHali` aynası (Blok 375).

`getLfaBadgeStatus` hatada `null` dönüyordu (`isError` hiç `true` olmaz); Activity
EQUIPMENT'ta düşen istek "rozet yok" ile aynı görünüyordu, yuvalar "0/3". Ürün kodunda
`[BADGE_DEBUG]` console.log'u her yanıtı basıyordu. Ölçülen:

  H1  servis hatayı yutmaz: `getLfaBadgeStatus` `error` → `throw toAppError(` ; gövdede
      `return null` hata dalı ve `catch` 0
  H2  `[BADGE_DEBUG]` / `[BADGE]` console satırı `src/` altında 0 (test hariç)
  H3  sınıflama (`hook/LFA/rozetHali.ts`): 404 → `kapali` · 401 · 409 ACCOUNT_REQUIRED ·
      403 ACCOUNT_LINK_REQUIRED → `hesap` · gerisi `offline`; oturum yok → `hesap`;
      veri bir kez geldiyse hâl yok
  H4  söz yalnız onaylı anahtardan: `sk.m3.durum.offline` · `sk.m3.durum.kapali` (skT) ·
      `sk.hesap.gerekli` (hT); modülde başka anahtar/literal söz 0
  H5  EkipmanBolumu: iki sorgunun hâli okunur (`rozetHaliOku(uid, …)` ×2), rozet hâl satırı
      (`ekipman-rozet-hali`) + yuva hâl satırı (`ekipman-yuva-hali`) çizilir, yuva sayısı
      bilinmezken `bilinmiyor` ile "—"
  H6  ayna: iOS kökünde `LFARozetHali` + `badgeHali` + `badgeSlotsHali` (okunamazsa ⚪);
      kök `SK_ROZET_HALI_IOS_KOK`/`_REF` (dar) → filo `SK_IOS_KOK`/`SK_IOS_REF`
"""
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak  # noqa: E402

AD = "lfa_rozet_hali"
RN = os.environ.get("SK_ROZET_HALI_RN_KOK") or KOK

SERVIS = "src/services/lfa/lfa.service.ts"
HAL = "src/hook/LFA/rozetHali.ts"
EKIPMAN = "src/screens/ActivityScreen/components/EkipmanBolumu/index.tsx"
IOS_VM = "CryptoHighway/ViewModel/LFAViewModel.swift"


def oku(yol):
    p = os.path.join(RN, yol)
    if not os.path.exists(p):
        return ""
    with open(p, encoding="utf-8") as f:
        return f.read()


def yorumsuz(s):
    s = re.sub(r"/\*.*?\*/", "", s, flags=re.S)
    return re.sub(r"(^|[^:])//[^\n]*", r"\1", s)


def main():
    h = []
    servis = yorumsuz(oku(SERVIS))
    m = re.search(r"export const getLfaBadgeStatus\b(.*?)\n};", servis, re.S)
    if not m:
        h.append("H1 getLfaBadgeStatus yok")
    else:
        g = m.group(1)
        if not re.search(r"if\s*\(\s*error\s*\)\s*\{[^}]*throw\s+toAppError\(", g):
            h.append("H1 getLfaBadgeStatus hatada `throw toAppError(` yok")
        if re.search(r"\bcatch\b", g) or re.search(r"error[^\n]*\n[^\n]*return\s+null", g):
            h.append("H1 getLfaBadgeStatus hatayı yutuyor (`catch` / hata dalında `return null`)")

    r = subprocess.run(["git", "-C", RN, "grep", "-n", r"\[BADGE_DEBUG\]\|\[BADGE\]", "--", "src", ":!**/__tests__/**"],
                       capture_output=True, text=True)
    for satir in r.stdout.splitlines():
        h.append(f"H2 debug satırı: {satir[:120]}")

    hal_ham = oku(HAL)
    hal = yorumsuz(hal_ham)
    if not hal:
        h.append(f"H3 {HAL} yok")
    else:
        beklenen = [
            (r"status\s*===\s*404\)\s*return\s+'kapali'", "404 → kapali"),
            (r"status\s*===\s*401\)\s*return\s+'hesap'", "401 → hesap"),
            (r"status\s*===\s*409\s*&&\s*kod\s*===\s*'ACCOUNT_REQUIRED'\)\s*return\s+'hesap'", "409 ACCOUNT_REQUIRED → hesap"),
            (r"status\s*===\s*403\s*&&\s*kod\s*===\s*'ACCOUNT_LINK_REQUIRED'\)\s*return\s+'hesap'", "403 ACCOUNT_LINK_REQUIRED → hesap"),
            (r"if\s*\(\s*!uid\s*\)\s*return\s+'hesap'", "oturum yok → hesap"),
            (r"sorgu\.data\s*!==\s*undefined\s*&&\s*sorgu\.data\s*!==\s*null\)\s*return\s+undefined", "veri varsa hâl yok"),
        ]
        for desen, ad in beklenen:
            if not re.search(desen, hal):
                h.append(f"H3 sınıflama: {ad} yok")
        for s in hal.splitlines():
            if re.search(r"404|401|ACCOUNT_", s) and "'offline'" in s:
                h.append(f"H3 kapalı/hesap dalı OFFLINE: {s.strip()}")
        anahtarlar = set(re.findall(r"\b(?:skT|hT)\(\s*'([^']+)'", hal))
        if anahtarlar != {"sk.m3.durum.offline", "sk.m3.durum.kapali", "sk.hesap.gerekli"}:
            h.append(f"H4 söz anahtarları onaylı üçlü değil: {sorted(anahtarlar)}")
        if re.search(r"i18next|\bt\(|tT\(|mT\(", hal):
            h.append("H4 rozetHali başka bir dil kaynağı okuyor")

    ek = yorumsuz(oku(EKIPMAN))
    if len(re.findall(r"rozetHaliOku\(\s*uid\s*,", ek)) != 2:
        h.append("H5 EkipmanBolumu iki sorgunun hâlini `rozetHaliOku(uid, …)` ile okumuyor")
    for tid in ("ekipman-rozet-hali", "ekipman-yuva-hali"):
        if f'testID="{tid}"' not in ek:
            h.append(f"H5 EkipmanBolumu `{tid}` hâl satırı yok")
    if not re.search(r"!veri\s*&&\s*bilinmiyor\s*\?\s*\{\s*metin:\s*'—'", ek) or "bilinmiyor={!!yuvaHali}" not in ek:
        h.append("H5 yuva sayısı bilinmezken \"—\" (bilinmiyor) yok")
    if not re.search(r"\{rozetHaliMetni\(hal\)\}", ek):
        h.append("H5 hâl satırı sözü `rozetHaliMetni`den okumuyor")

    if h:
        bitir(KIRMIZI, f"{len(h)} ihlal:\n  · " + "\n  · ".join(h))

    # Dar kök (kalıp `SK_KABUK_IOS_KOK`): RN tabanı iOS 369 hattında, iOS aynası
    # `sk-ios-rozet-375` dalında (373 zinciri) — iki hat iOS `sk`de buluşana dek
    # bu nöbet iOS'u kendi değişkeninden okur; yoksa filo kökü.
    kk = kardes_kaynak("IOS")
    if os.environ.get("SK_ROZET_HALI_IOS_KOK"):
        kk = {"kok": os.path.normpath(os.path.join(KOK, os.environ["SK_ROZET_HALI_IOS_KOK"])),
              "ref": os.environ.get("SK_ROZET_HALI_IOS_REF") or "origin/sk-ios-rozet-375"}
    r = subprocess.run(["git", "-C", kk["kok"], "show", f"{kk['ref']}:{IOS_VM}"], capture_output=True, text=True)
    if r.returncode != 0:
        bitir(OLCULEMEDI, f"RN tarafı temiz; iOS aynası okunamadı ({kk['kok']} @ {kk['ref']})")
    eksik = [x for x in ("enum LFARozetHali", "var badgeHali", "var badgeSlotsHali") if x not in r.stdout]
    if eksik:
        bitir(KIRMIZI, f"H6 iOS aynası eksik ({kk['ref']}): {eksik}")
    bitir(YESIL, "servis fırlatır · debug 0 · sınıflama 6/6 · söz 3 onaylı anahtar · EQUIPMENT 2 hâl satırı + \"—\" · iOS aynası var")


if __name__ == "__main__":
    sys.exit(main())
