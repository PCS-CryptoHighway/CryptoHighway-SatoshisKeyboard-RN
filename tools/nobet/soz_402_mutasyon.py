#!/usr/bin/env python3
"""SÖZ 402 mutasyon sınavı — nöbetin her yasası kendi bozulmasında 🔴, ters kurallar dahil (RN Blok 402, KARAR 120).

Nöbetin okuduğu dosyalar (TR/EN tablolar · ⓘ TR · iki bileşen · iki defter) geçici kopyaya alınır (depo dokunulmaz);
her mutasyon yalnız kopyada uygulanır, nöbet `SK_SOZ402_KOK` / `SK_SOZ402_DEFTER` ile o kopyaya koşar ve sonra geri
yüklenir. Taban yeşil değilse sınav geçersiz. Karne yanındaki `soz-402-mutasyon-karnesi.txt`ye yazılır.
"""
from __future__ import annotations
import importlib.util
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

BURASI = pathlib.Path(__file__).resolve().parent
NOBET = BURASI / "soz_402.py"
KOK = BURASI.parents[1]
KARNE = BURASI / "soz-402-mutasyon-karnesi.txt"


def modul():
    spec = importlib.util.spec_from_file_location("soz402", NOBET)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def kos(kok: pathlib.Path, defter: pathlib.Path) -> tuple[int, str]:
    r = subprocess.run([sys.executable, "-I", str(NOBET)], capture_output=True, text=True,
                       env={**os.environ, "SK_SOZ402_KOK": str(kok), "SK_SOZ402_DEFTER": str(defter),
                            "SK_SOZ402_SERVER": str(kok.parent / "server")})
    return r.returncode, r.stdout


def main() -> int:
    g = modul()
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="soz402-"))
    kok, defter = tmp / "kok", tmp / "defter"
    dosyalar = set(g.tr_tablolari())
    dosyalar |= {f[: -len("tr.json")] + "en.json" for f in dosyalar if (KOK / (f[: -len("tr.json")] + "en.json")).exists()}
    dosyalar |= {p.relative_to(KOK).as_posix() for p in (KOK / g.BILGI_TR).glob("*.json")}
    dosyalar |= set(g.LITERAL)
    for f in sorted(dosyalar):
        (kok / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(KOK / f, kok / f)
    defter.mkdir()
    sk = pathlib.Path(os.environ.get("SK_SOZ402_SERVER") or KOK.parent / "Server") / g.SERVER_KAYNAK
    (tmp / "server" / g.SERVER_KAYNAK).parent.mkdir(parents=True)
    shutil.copy2(sk, tmp / "server" / g.SERVER_KAYNAK)
    for ad in ("soz402_onaysiz_tr.txt", "soz402_onayli.txt"):
        shutil.copy2(BURASI / ad, defter / ad)
    yedek = {p: p.read_bytes() for p in tmp.rglob("*") if p.is_file()}

    def geri():
        for p in list(tmp.rglob("*")):
            if p.is_file() and p not in yedek:
                p.unlink()
        for p, b in yedek.items():
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(b)

    def jdeg(f: str, anahtar: str, yeni: str) -> None:
        p = kok / f
        o = json.loads(p.read_text(encoding="utf-8"))
        d = o
        parcalar = anahtar.split(".")
        # Anahtar düz (noktalı tek anahtar) ya da iç içe olabilir.
        if anahtar in o:
            o[anahtar] = yeni
        else:
            for a in parcalar[:-1]:
                d = d[a]
            assert parcalar[-1] in d, (f, anahtar)
            d[parcalar[-1]] = yeni
        p.write_text(json.dumps(o, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    def jek(f: str, anahtar: str, ek: str) -> None:
        jdeg(f, anahtar, g.oku(f)[anahtar] + ek)

    def metin(f: str, a: str, b: str, kok_mu: bool = True) -> None:
        p = (kok if kok_mu else defter) / f
        t = p.read_text(encoding="utf-8")
        assert a in t, (f, a[:40])
        p.write_text(t.replace(a, b, 1), encoding="utf-8")

    MAG, REH, SEF, LOC = g.MAG, g.REH, g.SEF, g.LOC
    ilk_bilgi = sorted((kok / g.BILGI_TR).glob("*.json"))[0]
    MUT = [
        ("M1 R1/R2 TR çapa eski bayta (guide.forge.i4)", lambda: jdeg(f"{MAG}/tr.json", "guide.forge.i4",
         "Copy Scroll, Standard'da +9'a kadar feda eşyasının yerine geçer; Paragon geçişi ve üstü gerçek feda ister.")),
        ("M2 R1/R2 EN bozuk «(x +25%)» geri", lambda: jdeg(f"{MAG}/en.json", "guide.forge.i3",
         "Boost Scrolls add +5% success chance (x +25%)")),
        ("M3 R2 TR motor «klavye» düştü (subs.basic.fp3)", lambda: jdeg(f"{MAG}/tr.json", "subs.basic.fp3",
         "3x Boost Scroll (teçhizatta her biri +%5 başarı)")),
        ("M4 R3 «kurulum» teçhizat rolünde (sefer.a11y.send)", lambda: jdeg(f"{SEF}/tr.json", "sefer.a11y.send",
         "Sefere yolla. Dönene kadar kurulumundan çıkar.")),
        ("M5 R3 «kuşam» çapasız satırda", lambda: jek(f"{REH}/tr.json", "lfa.tut.nav.forge.sub", " ve kuşam")),
        ("M6 R3 «DONANIM» büyük harf (TR küçültme İ/I)", lambda: jek(f"{LOC}/tr.json", "lfa.loadout.equipped", " DONANIM")),
        ("M7 R3 ⓘ «donanım»", lambda: metin(ilk_bilgi.relative_to(kok).as_posix(), '": "', '": "donanım ')),
        ("M8 R3 «Her upgrade» geri", lambda: jek(f"{MAG}/tr.json", "subs.upgrade.body", " Her upgrade.")),
        ("M9 R3 TR'de İngilizce LOADOUT (çapasız satır)", lambda: jdeg(f"{LOC}/tr.json", "lfa.loadout.available", "LOADOUT")),
        ("M10 R1/R3 lfa.loadout.title TR = LOADOUT", lambda: jdeg(f"{LOC}/tr.json", "lfa.loadout.title", "LOADOUT")),
        ("M11 R1 ⓘ loadoutTitle eski bayt", lambda: metin(f"{LOC}/tr.json", "🎒 TEÇHİZAT — Eşya Yuvaları", "🎒 LOADOUT — Eşya Yuvaları")),
        ("M12 R4 ControlDeck düz literal", lambda: metin(g.LITERAL[0], "{t('lfa.loadout.title')}", "LOADOUT")),
        ("M13 R4 LoadoutBody düz literal", lambda: metin(g.LITERAL[1], "{t('lfa.loadout.title')}", "LOADOUT")),
        ("M14 R1/R3 A4 eski «parça» baytı", lambda: jdeg(f"{SEF}/tr.json", "sefer.reject.bought",
         "Satın alınmış parça sefere girmez. Yalnız kazandığın gider.")),
        ("M15 R5 ters: iOS-onaylı satır onaysız deftere", lambda: metin("soz402_onaysiz_tr.txt", "# Biçim",
         f"{MAG}/tr.json\tguide.forge.i4\n# Biçim", kok_mu=False)),
        ("M16 R5 ters: iOS'ta eşi olmayan satır onaylıya (yazan çıkardı)", lambda: (
            metin("soz402_onaysiz_tr.txt", f"{LOC}/tr.json\tlfa.laser.info.loadoutBody\n", "", kok_mu=False),
            metin("soz402_onayli.txt", f"{LOC}/tr.json\tlfa.loadout.title\n",
                  f"{LOC}/tr.json\tlfa.loadout.title\n{LOC}/tr.json\tlfa.laser.info.loadoutBody\n", kok_mu=False))),
        ("M17 R5 onaysız satır silindi", lambda: metin("soz402_onaysiz_tr.txt", f"{LOC}/tr.json\tlfa.laser.info.loadoutTitle\n", "", kok_mu=False)),
        ("M18 R5 iki defterde birden", lambda: metin("soz402_onayli.txt", f"{LOC}/tr.json\tlfa.loadout.title\n",
         f"{LOC}/tr.json\tlfa.loadout.title\n{LOC}/tr.json\tlfa.laser.info.loadoutTitle\n", kok_mu=False)),
        ("M19 R5 çapasız defter satırı", lambda: metin("soz402_onayli.txt", f"{LOC}/tr.json\tlfa.loadout.title\n",
         f"{LOC}/tr.json\tlfa.loadout.title\n{LOC}/tr.json\tlfa.loadout.close\n", kok_mu=False)),
        ("M20 R5 defter dosyası yok (ölçülemedi ≠ temiz)", lambda: (defter / "soz402_onaysiz_tr.txt").unlink()),
        ("M21 V1 ⓘ dizini boş (vakum)", lambda: [p.unlink() for p in (kok / g.BILGI_TR).glob("*.json")]),
        ("M23 R1b Server baytı RN'den ayrıştı", lambda: metin("../server/" + g.SERVER_KAYNAK,
         "Satın alınmış teçhizat sefere", "Satın alınan teçhizat sefere")),
        ("M24 R1b Server kaynağı yok (ölçülemedi ≠ temiz)", lambda: (tmp / "server" / g.SERVER_KAYNAK).unlink()),
        ("M25 R5 ters: Server-onaylı satır onaysız deftere", lambda: metin("soz402_onaysiz_tr.txt", "# Biçim",
         f"{SEF}/tr.json\tsefer.reject.bought\n# Biçim", kok_mu=False)),
        ("M22 R1 EN lfa.loadout.title düştü", lambda: jdeg(f"{LOC}/en.json", "lfa.loadout.title", "EQUIPPED")),
    ]

    satirlar = []
    rc0, out0 = kos(kok, defter)
    satirlar.append(f"TABAN rc={rc0} · {out0.strip().splitlines()[-1][:160] if out0.strip() else '—'}")
    if rc0 != 0:
        print(out0)
        print("🔴 soz_402_mutasyon: taban yeşil değil — sınav geçersiz")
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
    KARNE.write_text("# SÖZ 402 mutasyon karnesi (soz_402.py; RN Blok 402, KARAR 120 a/b/d)\n" + "\n".join(satirlar) + "\n",
                     encoding="utf-8")
    print("\n".join(satirlar))
    tamam = oldu == len(MUT) and rc1 == 0
    print(("✅" if tamam else "🔴") + f" soz_402_mutasyon: {oldu}/{len(MUT)} öldü")
    return 0 if tamam else 1


if __name__ == "__main__":
    sys.exit(main())
