#!/usr/bin/env python3
"""
KALİBRASYON 433-R NÖBETİ — KARAR 128 RN istemcisi (DERSLER 316; Server 421 cc9ca554 · iOS 433 d15911bd)
(RN Blok 433-R `sk-rn-kademe-432`; iOS eşi `tools/numbers/sefer_kalibrasyon_433_guard.py` + `tools/i18n/kalib433_onayli.txt`)

═══ NEDEN ═════════════════════════════════════════════════════════════════
 Sefer kalibrasyonu ALL_TIME `playCount` sayacıyla ve P1X yatır ucuyla doğdu; bayrak
 `SK_SEFER_KALIBRASYON_ENABLED` KAPALI doğar. RN istemcisi alan yokken BUGÜNKÜ ekranı çizmeli,
 alan varken iOS'la aynı üç hâli (düğme · sayaç · rungUp) ve ret kodlarını ADIYLA söylemeli.
 İki yeni TR satırı iOS onay 97'nin baytıdır (10-22 kuralı: ikizle bayt-eşit satır onaylı deftere).

═══ YASALAR ═══════════════════════════════════════════════════════════════
  K1 DEFTER — `kalib433_onayli.txt` = onay 97'nin iki Sefer satırı; RN TR + EN değeri defterdeki
     sha256[:12] ile ve iOS `Sefer.strings` (ref `SK_IOS_REF`) baytıyla birebir. Ters kural: satır bir
     onaysız deftere dönerse 🔴 · RN TR'de defterde olmayan `sefer.calibration.error.*` satırı 🔴 ·
     defter sha'sı onay 97'den saparsa 🔴. (Cüzdan satırı `SEFER_KALIBRASYON` = `cuzdan_gecmisi` H10.)
  K2 UÇ — `POST /sefer/kalibrasyon` GÖVDESİZ (iOS `EmptyRequestBody` none; hedef + bedel sunucunun).
  K3 KOD — 404 `SEFER_KALIBRASYON_KAPALI` → bayrağın her yüzeydeki sözü `sk.m3.durum.kapali` ·
     409 `SEFER_KALIBRASYON_PENCERE_ACIK` → `…error.windowOpen` · 409 `SEFER_KALIBRASYON_TAVAN` → `…error.top`.
  K4 KAPI — düğme YALNIZ alan varken + pencere yokken + sunucunun `basamak + 1` satırında; sayaç YALNIZ
     açık pencerenin `hedefBasamak` satırında, çoğul `sefer.calibration.counter`; rungUp yükselen basamaktan.
  K5 ÇÖZÜCÜ — alan yok/null → `null` (bugünkü gövde); alan VAR ama bozuksa cevap reddedilir (sıfırla
     doldurma yok).
  V1 VAKUM — sefer TR tablosu ≥ 100 satır.
Kök `SK_KALIB433_KOK` · defter klasörü `SK_KALIB433_DEFTER` (mutasyon sınavı için).
"""
from __future__ import annotations
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK as _KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu, kardes_kaynak  # noqa: E402

KOK = pathlib.Path(os.environ.get("SK_KALIB433_KOK") or _KOK)
DEFTER = pathlib.Path(os.environ.get("SK_KALIB433_DEFTER") or pathlib.Path(__file__).resolve().parent)
D = "src/sk/ekranlar/sefer"
TR, EN = f"{D}/dil/tr.json", f"{D}/dil/en.json"
SERVIS, DURUM, EKRAN, TIPLER = f"{D}/servis.ts", f"{D}/durum.ts", f"{D}/SeferEkrani.tsx", f"{D}/tipler.ts"
ONAYLI = "kalib433_onayli.txt"
# Onay 97 (DENETIM-TR-ONAY-97-KALIB-2026-10-23.md), iOS `tools/i18n/kalib433_onayli.txt` baytı: TR · EN.
ONAY_97 = {
    "sefer.calibration.error.windowOpen": ("6aa53c1a0ace", "2601f8bc7ca9"),
    "sefer.calibration.error.top": ("306d403e629a", "9fe15607b908"),
}
IOS_STRINGS = "CryptoHighway/Localization/{dil}.lproj/Sefer.strings"

sha = lambda s: hashlib.sha256(s.encode("utf-8")).hexdigest()[:12]  # noqa: E731
oku = lambda f: (KOK / f).read_text(encoding="utf-8")  # noqa: E731


def ios_strings(dil: str) -> dict[str, str] | None:
    """iOS `Sefer.strings` + çoğul tablosu `Sefer.stringsdict` (cogul_okuyucu C1: çoğul satır da tabloda sayılır)."""
    k = kardes_kaynak("IOS")

    def goster(yol: str) -> str | None:
        try:
            return subprocess.run(["git", "-C", k["kok"], "show", f"{k['ref']}:{yol}"],
                                  capture_output=True, text=True, check=True).stdout
        except (subprocess.CalledProcessError, FileNotFoundError):
            return None

    yol = IOS_STRINGS.format(dil=dil)
    metin = goster(yol)
    if metin is None:
        return None
    duz = {a: v.replace('\\"', '"').replace("\\\\", "\\")
           for a, v in re.findall(r'^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";', metin, re.M)}
    return {**cogul_metinleri(goster(cogul_yolu(yol)) or ""), **duz}


def main() -> None:
    kirmizi: list[str] = []
    olculemedi: list[str] = []
    tr, en = json.loads(oku(TR)), json.loads(oku(EN))

    # ── K1 DEFTER ──
    satirlar = [s.split("\t") for s in (DEFTER / ONAYLI).read_text(encoding="utf-8").splitlines()
                if s.strip() and not s.startswith("#")]
    defter = {}
    for s in satirlar:
        if len(s) != 4 or s[0] != TR:
            kirmizi.append(f"K1 biçimsiz defter satırı: {s[:2]}")
            continue
        defter[s[1]] = (s[2], s[3])
    if defter != ONAY_97:
        kirmizi.append(f"K1 defter ≠ onay 97: {sorted(set(defter.items()) ^ set(ONAY_97.items()))}")
    ios = {d: ios_strings(d) for d in ("tr", "en")}
    if None in ios.values():
        olculemedi.append("K1 iOS Sefer.strings okunamadı")
    for a, (s_tr, s_en) in ONAY_97.items():
        if a not in tr or a not in en:
            kirmizi.append(f"K1 {a} RN tablosunda yok")
            continue
        if sha(tr[a]) != s_tr:
            kirmizi.append(f"K1 {a} TR baytı onay 97'den saptı")
        if sha(en[a]) != s_en:
            kirmizi.append(f"K1 {a} EN baytı onay 97'den saptı")
        for d, rn in (("tr", tr), ("en", en)):
            if ios[d] is not None and ios[d].get(a) != rn[a]:
                kirmizi.append(f"K1 {a} {d.upper()} iOS ikiziyle bayt-eşit değil")
    for f in sorted(DEFTER.glob("*onaysiz*.txt")):
        for s in f.read_text(encoding="utf-8").splitlines():
            if s.startswith("#"):
                continue
            for a in ONAY_97:
                if re.search(rf"(^|\t){re.escape(a)}(\t|$)", s):
                    kirmizi.append(f"K1 onaylı satır onaysız deftere döndü: {f.name} {a}")
    for a in sorted(k for k in tr if k.startswith("sefer.calibration.error.") and k not in defter):
        kirmizi.append(f"K1 defterde olmayan yeni TR satırı: {a}")

    # ── K2 UÇ ──
    servis = oku(SERVIS)
    if "apiClient.post('/sefer/kalibrasyon')" not in servis:
        kirmizi.append("K2 POST /sefer/kalibrasyon gövdesiz çağrı yok")
    if re.search(r"apiClient\.post\('/sefer/kalibrasyon',", servis):
        kirmizi.append("K2 kalibrasyon çağrısı gövde taşıyor")

    # ── K3 KOD ──
    durum = oku(DURUM)
    for st, kod, hedef in ((404, "SEFER_KALIBRASYON_KAPALI", "skT('sk.m3.durum.kapali'"),
                           (409, "SEFER_KALIBRASYON_PENCERE_ACIK", "seferT('sefer.calibration.error.windowOpen')"),
                           (409, "SEFER_KALIBRASYON_TAVAN", "seferT('sefer.calibration.error.top')")):
        if not re.search(rf"h\.status === {st} && h\.code === '{kod}'\) return {re.escape(hedef)}", durum):
            kirmizi.append(f"K3 {st} {kod} kendi sözüne bağlı değil")

    # ── K4 KAPI ──
    ekran = oku(EKRAN)
    for ad, desen in (("düğme kapısı", "k && k.pencere === null && b.basamak === k.basamak + 1 ? ("),
                      ("sayaç kapısı", "k?.pencere && k.pencere.hedefBasamak === b.basamak ? ("),
                      ("çoğul sayaç", "cogulTf('sefer.calibration.counter', k.pencere.hedef, k.pencere.atilan, k.pencere.hedef)"),
                      ("rungUp", "yukselen === null ? undefined : d.katalog.basamaklar.find(b => b.basamak === yukselen)")):
        if desen not in ekran:
            kirmizi.append(f"K4 {ad} yok")
    if ekran.count("<YatirDugmesi") != 1:
        kirmizi.append("K4 «YATIR» düğmesi tek yerde değil")

    # ── K5 ÇÖZÜCÜ ──
    tipler = oku(TIPLER)
    if "kalibrasyon: o.kalibrasyon === undefined || o.kalibrasyon === null ? null : kalibrasyonDurumuCoz(o.kalibrasyon)," not in tipler:
        kirmizi.append("K5 alan yok → null / bozuk → ret kuralı yok")
    if "if (!('pencere' in o)) throw new CozumHatasi('pencere');" not in tipler:
        kirmizi.append("K5 pencere alanı zorunlu değil")

    # ── V1 VAKUM ──
    if len(tr) < 100:
        kirmizi.append(f"V1 sefer TR tablosu {len(tr)} < 100")

    ozet = f"onay 97 {len(defter)}/2 satır TR+EN sha · iOS ikizi bayt bayt · uç gövdesiz · 3 kod adıyla · kapı 3 hâl · çözücü kapalı düşer"
    if kirmizi:
        for k in kirmizi:
            print(f"  · {k}")
        bitir(KIRMIZI, f"kalib_433: {len(kirmizi)} ihlal")
    if olculemedi:
        bitir(OLCULEMEDI, f"kalib_433: {'; '.join(olculemedi)} — {ozet}")
    bitir(YESIL, f"kalib_433: {ozet}")


if __name__ == "__main__":
    main()
