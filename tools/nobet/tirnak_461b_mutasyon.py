#!/usr/bin/env python3
"""TIRNAK 461b mutasyon sınavı — nöbetin her yasası kendi bozulmasında 🔴 (RN Blok 461b, KARAR 118 e).

Nöbetin okuduğu dosyalar geçici kopyaya alınır (depo dokunulmaz); her mutasyon yalnız kopyada uygulanır, nöbet
`SK_TIRNAK461B_KOK` / `SK_TIRNAK461B_DEFTER` ile o kopyaya koşar ve geri yüklenir. Taban yeşil değilse sınav geçersiz.
Karne `tirnak-461b-mutasyon-karnesi.txt`.
"""
from __future__ import annotations
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

BURASI = pathlib.Path(__file__).resolve().parent
NOBET = BURASI / "tirnak_461b.py"
KOK = BURASI.parents[1]
KARNE = BURASI / "tirnak-461b-mutasyon-karnesi.txt"
LOC = "src/localization/locales"
DEFTERLER = ("tirnak461b_onaysiz_tr.txt", "tirnak461b_onayli.txt")


def kos(kok: pathlib.Path, defter: pathlib.Path) -> int:
    return subprocess.run([sys.executable, "-I", str(NOBET)], capture_output=True, text=True,
                          env={**os.environ, "SK_TIRNAK461B_KOK": str(kok), "SK_TIRNAK461B_DEFTER": str(defter)}).returncode


def main() -> int:
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="tirnak461b-"))
    kok, defter = tmp / "kok", tmp / "defter"
    for f in (f"{LOC}/en.json", f"{LOC}/tr.json"):
        (kok / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(KOK / f, kok / f)
    defter.mkdir()
    for ad in DEFTERLER:
        shutil.copy2(BURASI / ad, defter / ad)
    yedek = {p: p.read_bytes() for p in tmp.rglob("*") if p.is_file()}

    def geri():
        for p, b in yedek.items():
            p.write_bytes(b)

    def metin(yer: pathlib.Path, f: str, a: str, b: str):
        def uygula():
            p = yer / f
            t = p.read_text(encoding="utf-8")
            assert t.count(a) == 1, (f, a[:40])
            p.write_text(t.replace(a, b, 1), encoding="utf-8")
        return uygula

    TRS = "src/localization/locales/tr.json\tlfa.laser.info.tapBody\n"
    M = [
        ("T1 EN tap düz tırnak geri", metin(kok, f"{LOC}/en.json", "tap the “THE CORE” component", 'tap the \\"THE CORE\\" component')),
        ("T1 EN upgrade düz tırnak geri", metin(kok, f"{LOC}/en.json", "Press the “UPGRADE LASERS” button", 'Press the \\"UPGRADE LASERS\\" button')),
        ("T1 EN overload düz tırnak geri", metin(kok, f"{LOC}/en.json", "Hold the red “OVERLOAD” button", 'Hold the red \\"OVERLOAD\\" button')),
        ("T1 TR tap düz tırnak geri", metin(kok, f"{LOC}/tr.json", "Ortadaki “THE CORE” bileşenine", 'Ortadaki \\"THE CORE\\" bileşenine')),
        ("T1 TR overload düz tırnak geri", metin(kok, f"{LOC}/tr.json", "kırmızı “OVERLOAD” düğmesini", 'kırmızı \\"OVERLOAD\\" düğmesini')),
        ("T1 başka ⓘ satırına düz tırnak", metin(kok, f"{LOC}/en.json", "When you buy CPS (Combo Per Second) lasers", 'When you buy \\"CPS\\" (Combo Per Second) lasers')),
        ("T2 « » tırnak", metin(kok, f"{LOC}/tr.json", "kırmızı “OVERLOAD” düğmesini", "kırmızı «OVERLOAD» düğmesini")),
        ("T2 söz kayar", metin(kok, f"{LOC}/en.json", "for 1.5 seconds. The whole game", "for 2 seconds. The whole game")),
        ("T3 onaylıdan düşer (iki defterde yok)", metin(defter, DEFTERLER[1], TRS, "")),
        ("T3 onaylı satır onaysıza geri girer", metin(defter, DEFTERLER[0], "Defter 0.\n", "Defter 0.\n" + TRS)),
        ("T3 onay 111 sha'sı olmayan satır onaylıya", metin(defter, DEFTERLER[1], TRS, TRS + "src/localization/locales/tr.json\tlfa.laser.info.cpsBody\n")),
        ("T3 onaylı baytı sha'dan sapar", metin(kok, f"{LOC}/tr.json", "Varsayılan CPT = 1'dir.", "Varsayılan CPT 1'dir.")),
        ("T3 bozuk sütun", metin(defter, DEFTERLER[1], TRS, "lfa.laser.info.tapBody\n")),
    ]
    satirlar, yasayan = [], 0
    if kos(kok, defter) != 0:
        print("taban yeşil değil — sınav geçersiz")
        return 1
    for ad, uygula in M:
        try:
            uygula()
            rc = kos(kok, defter)
        finally:
            geri()
        oldu = rc != 0
        yasayan += 0 if oldu else 1
        satirlar.append(f"{'🟢 öldü' if oldu else '🔴 YAŞADI'} {ad}")
    ozet = f"{len(M) - yasayan}/{len(M)} öldü"
    KARNE.write_text("# TIRNAK 461b mutasyon karnesi (tirnak_461b.py; RN Blok 461b, KARAR 118 e)\n" + "\n".join(satirlar) + f"\n{ozet}\n",
                     encoding="utf-8")
    shutil.rmtree(tmp, ignore_errors=True)
    print("\n".join(satirlar))
    print(ozet)
    return 0 if yasayan == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
