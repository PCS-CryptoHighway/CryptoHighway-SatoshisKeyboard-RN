#!/usr/bin/env python3
"""SÖZ 431 mutasyon sınavı — nöbetin her yasası kendi bozulmasında 🔴, ters kurallar dahil (RN Blok 431, KARAR 118 e).

Nöbetin okuduğu dosyalar geçici kopyaya alınır (depo dokunulmaz); her mutasyon yalnız kopyada uygulanır, nöbet
`SK_SOZ431_KOK` / `SK_SOZ431_DEFTER` ile o kopyaya koşar ve geri yüklenir. Taban yeşil değilse sınav geçersiz.
Karne `soz-431-mutasyon-karnesi.txt`.
"""
from __future__ import annotations
import importlib.util
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

BURASI = pathlib.Path(__file__).resolve().parent
NOBET = BURASI / "soz_431.py"
KOK = BURASI.parents[1]
KARNE = BURASI / "soz-431-mutasyon-karnesi.txt"


def modul():
    spec = importlib.util.spec_from_file_location("soz431", NOBET)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def kos(kok: pathlib.Path, defter: pathlib.Path) -> tuple[int, str]:
    r = subprocess.run([sys.executable, "-I", str(NOBET)], capture_output=True, text=True,
                       env={**os.environ, "SK_SOZ431_KOK": str(kok), "SK_SOZ431_DEFTER": str(defter)})
    return r.returncode, r.stdout


def main() -> int:
    g = modul()
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="soz431-"))
    kok, defter = tmp / "kok", tmp / "defter"
    dosyalar = {g.DECK, f"{g.LOC}/en.json", f"{g.LOC}/tr.json"}
    for f in sorted(dosyalar):
        (kok / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(KOK / f, kok / f)
    defter.mkdir()
    for ad in ("soz431_onaysiz_tr.txt", "soz431_onayli.txt"):
        shutil.copy2(BURASI / ad, defter / ad)
    yedek = {p: p.read_bytes() for p in tmp.rglob("*") if p.is_file()}

    def geri():
        for p, b in yedek.items():
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(b)

    def metin(f: str, a: str, b: str, kok_mu: bool = True) -> None:
        p = (kok if kok_mu else defter) / f
        t = p.read_text(encoding="utf-8")
        assert a in t, (f, a[:40])
        p.write_text(t.replace(a, b, 1), encoding="utf-8")

    LOC = g.LOC
    MUT = [
        ("M1 R1/R2 TR başlık UPGRADE geri", lambda: metin(f"{LOC}/tr.json", "🔧 YÜKSELT — Lazer", "🔧 UPGRADE — Lazer")),
        ("M2 R1/R2/R3 TR gövde eski bayt", lambda: metin(f"{LOC}/tr.json", "Alt paneldeki “YÜKSELT LASERS”", 'Alt paneldeki \\"UPGRADE LASERS\\"')),
        ("M3 R3 düz tırnak (ad doğru)", lambda: metin(f"{LOC}/tr.json", "Alt paneldeki “YÜKSELT LASERS”", 'Alt paneldeki \\"YÜKSELT LASERS\\"')),
        ("M4 R2 yarım ad («YÜKSELT» tek başına)", lambda: metin(f"{LOC}/tr.json", "“YÜKSELT LASERS”", "“YÜKSELT”")),
        ("M5 R2 düğme alt satırı değişti (ad ekrandan ölçülür)", lambda: metin(g.DECK, "upgradeSubLabel}>LASERS<", "upgradeSubLabel}>LAZERLER<")),
        ("M6 R2 lfa.deck.upgrade değişti", lambda: metin(f"{LOC}/tr.json", '"upgrade": "YÜKSELT"', '"upgrade": "YÜKSELT AL"')),
        ("M7 R2 alt satır ölçülemez (literal yerine değişken)", lambda: metin(g.DECK, "upgradeSubLabel}>LASERS<", "upgradeSubLabel}>{alt}<")),
        ("M8 R1 EN dokunuldu", lambda: metin(f"{LOC}/en.json", "🔧 UPGRADE — Buy Lasers", "🔧 UPGRADE — Buy lasers")),
        ("M9 R5 ters: onaysız satır onaylıya (yazan çıkardı)", lambda: (
            metin("soz431_onaysiz_tr.txt", f"{LOC}/tr.json\tlfa.laser.info.upgradeBody\n", "", kok_mu=False),
            metin("soz431_onayli.txt", "🔴.\n", f"🔴.\n{LOC}/tr.json\tlfa.laser.info.upgradeBody\n", kok_mu=False))),
        ("M10 R5 onaysız satır silindi", lambda: metin("soz431_onaysiz_tr.txt", f"{LOC}/tr.json\tlfa.laser.info.upgradeTitle\n", "", kok_mu=False)),
        ("M11 R5 iki defterde birden", lambda: metin("soz431_onayli.txt", "🔴.\n", f"🔴.\n{LOC}/tr.json\tlfa.laser.info.upgradeTitle\n", kok_mu=False)),
        ("M12 R5 çapasız satır", lambda: metin("soz431_onaysiz_tr.txt", "upgradeBody\n", "upgradeBody\nsrc/localization/locales/tr.json\tlfa.deck.upgrade\n", kok_mu=False)),
        ("M13 R5 defter yok (ölçülemedi ≠ temiz)", lambda: (defter / "soz431_onaysiz_tr.txt").unlink()),
        ("M14 R2 ControlDeck yok (ölçülemedi ≠ temiz)", lambda: (kok / g.DECK).unlink()),
    ]

    satirlar = []
    rc0, out0 = kos(kok, defter)
    satirlar.append(f"TABAN rc={rc0} · {out0.strip().splitlines()[-1][:160] if out0.strip() else '—'}")
    if rc0 != 0:
        print(out0)
        print("🔴 soz_431_mutasyon: taban yeşil değil — sınav geçersiz")
        return 1
    oldu = 0
    for ad, f in MUT:
        try:
            f()
        except Exception as e:  # çapa yoksa mutasyon geçersizdir, yaşadı sayılmaz
            satirlar.append(f"GEÇERSİZ {ad}: {e!r}")
            geri()
            continue
        rc, out = kos(kok, defter)
        geri()
        if rc == 1:
            oldu += 1
            ilk = next((l for l in out.splitlines() if l.startswith("🔴")), "")
            satirlar.append(f"ÖLDÜ {ad} · {ilk[:120]}")
        else:
            satirlar.append(f"YAŞADI {ad} (rc={rc})")
    rc1, _ = kos(kok, defter)
    satirlar.append(f"GERİ YÜKLEME rc={rc1}")
    shutil.rmtree(tmp, ignore_errors=True)
    KARNE.write_text("# SÖZ 431 mutasyon karnesi (soz_431.py; RN Blok 431, KARAR 118 e)\n" + "\n".join(satirlar) + "\n",
                     encoding="utf-8")
    print("\n".join(satirlar))
    tamam = oldu == len(MUT) and rc1 == 0
    print(("✅" if tamam else "🔴") + f" soz_431_mutasyon: {oldu}/{len(MUT)} öldü")
    return 0 if tamam else 1


if __name__ == "__main__":
    sys.exit(main())
