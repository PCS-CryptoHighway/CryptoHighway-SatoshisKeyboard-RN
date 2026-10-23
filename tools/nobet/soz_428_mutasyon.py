#!/usr/bin/env python3
"""SÖZ 428 mutasyon sınavı — nöbetin her yasası kendi bozulmasında 🔴, ters kurallar dahil (RN Blok 428, KARAR 122 c).

Nöbetin okuduğu dosyalar geçici kopyaya alınır (depo dokunulmaz); her mutasyon yalnız kopyada uygulanır, nöbet
`SK_SOZ428_KOK` / `SK_SOZ428_DEFTER` ile o kopyaya koşar ve geri yüklenir. Taban yeşil değilse sınav geçersiz.
Karne `soz-428-mutasyon-karnesi.txt`.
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
NOBET = BURASI / "soz_428.py"
KOK = BURASI.parents[1]
KARNE = BURASI / "soz-428-mutasyon-karnesi.txt"


def modul():
    spec = importlib.util.spec_from_file_location("soz428", NOBET)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def kos(kok: pathlib.Path, defter: pathlib.Path) -> tuple[int, str]:
    r = subprocess.run([sys.executable, "-I", str(NOBET)], capture_output=True, text=True,
                       env={**os.environ, "SK_SOZ428_KOK": str(kok), "SK_SOZ428_DEFTER": str(defter)})
    return r.returncode, r.stdout


def main() -> int:
    g = modul()
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="soz428-"))
    kok, defter = tmp / "kok", tmp / "defter"
    dosyalar = {*g.KOMBO_DOSYA, g.DECK, g.CIZGI, g.REHBER, g.KANONIK,
                f"{g.LOC}/en.json", f"{g.LOC}/tr.json", f"{g.LONCA}/en.json", f"{g.LONCA}/tr.json",
                f"{g.TERM}/en.json", f"{g.TERM}/tr.json"}
    for f in sorted(dosyalar):
        (kok / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(KOK / f, kok / f)
    defter.mkdir()
    for ad in ("soz428_onaysiz_tr.txt", "soz428_onayli.txt"):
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

    T = "{t('lfa.hud.combo')}"
    LOC, LONCA, TERM = g.LOC, g.LONCA, g.TERM
    MUT = [
        ("M1 B1 HUD düz COMBO", lambda: metin(g.KOMBO_DOSYA[0], T, "COMBO")),
        ("M2 B1 UpgradeModal düz COMBO", lambda: metin(g.KOMBO_DOSYA[1], T, "COMBO")),
        ("M3 B1 UpgradeBody düz COMBO", lambda: metin(g.KOMBO_DOSYA[2], T, "COMBO")),
        ("M4 B1 LFAMini düz COMBO", lambda: metin(g.KOMBO_DOSYA[3], T, "COMBO")),
        ("M5 B1 TR lfa.hud.combo COMBO", lambda: metin(f"{LOC}/tr.json", '"combo": "KOMBO"', '"combo": "COMBO"')),
        ("M6 B1 ikiz clash.card.combo değişti", lambda: metin(f"{LONCA}/tr.json", '"clash.card.combo": "KOMBO"', '"clash.card.combo": "Kombo"')),
        ("M7 B1 59 d′ merdiven KOMBO'ya çevrildi", lambda: metin(g.REHBER, "◇  COMBO  ◇", "◇  KOMBO  ◇")),
        ("M8 B3 ControlDeck düz UPGRADE", lambda: metin(g.DECK, "{t('lfa.deck.upgrade')}", "UPGRADE")),
        ("M9 B3 stilde büyütme geri (KARAR 110 e)", lambda: metin(g.DECK, "    letterSpacing: 1,\n  },\n  upgradeSubLabel",
         "    letterSpacing: 1,\n    textTransform: 'uppercase',\n  },\n  upgradeSubLabel")),
        ("M10 B3 TR lfa.deck.upgrade ikizin küçük harfine döndü", lambda: metin(f"{LOC}/tr.json", '"upgrade": "YÜKSELT"', '"upgrade": "Yükselt"')),
        ("M11 B3 TR ikiz upgradeCta değişti", lambda: metin(f"{LOC}/tr.json", '"upgradeCta": "Yükselt"', '"upgradeCta": "Premium\'a geç"')),
        ("M12 B4 ENTRY literali geri", lambda: metin(g.CIZGI, "baslik: tT('sk.terminal.poz.entry')", "baslik: 'ENTRY'")),
        ("M13 B4 LIQ literali geri", lambda: metin(g.CIZGI, "baslik: tT('sk.terminal.poz.liq')", "baslik: 'LIQ'")),
        ("M14 B4 TRAIL literali geri", lambda: metin(g.CIZGI, "baslik: tT('sk.terminal.poz.trail')", "baslik: 'TRAIL'")),
        ("M15 B4 terminal TR izleyen stop değişti", lambda: metin(f"{TERM}/tr.json", '"sk.terminal.poz.trail": "izleyen stop"', '"sk.terminal.poz.trail": "TRAIL"')),
        ("M16 B5 KANONIK COMBO geri", lambda: metin(g.KANONIK, "'CPS', 'CPC',", "'COMBO', 'CPS', 'CPC',")),
        ("M17 B5 KANONIK UPGRADE geri", lambda: metin(g.KANONIK, "'OVERLOAD', 'LASERS',", "'OVERLOAD', 'UPGRADE', 'LASERS',")),
        ("M18 R5 ters: onaylı satır onaysıza", lambda: metin("soz428_onaysiz_tr.txt", "# Yazan", f"{LOC}/tr.json\tlfa.hud.combo\n# Yazan", kok_mu=False)),
        ("M19 R5 onay 93 satırı onaylıdan düştü", lambda: metin("soz428_onayli.txt", f"{LOC}/tr.json\tlfa.deck.upgrade\n", "", kok_mu=False)),
        ("M23 R5 onay 93 baytı sapar (sha çivisi; RN_TR'ye de uyar)", lambda: (
            metin(f"{LOC}/tr.json", '"upgrade": "YÜKSELT"', '"upgrade": "YÜKSELT!"'))),
        ("M24 R5 ters: onay 93 satırı onaysıza döndü (iki defter)", lambda: metin("soz428_onaysiz_tr.txt", "# Biçim",
         f"{LOC}/tr.json\tlfa.deck.upgrade\n# Biçim", kok_mu=False)),
        ("M20 R5 çapasız satır", lambda: metin("soz428_onayli.txt", f"{LOC}/tr.json\tlfa.hud.combo\n",
         f"{LOC}/tr.json\tlfa.hud.combo\n{LOC}/tr.json\tlfa.loadout.title\n", kok_mu=False)),
        ("M21 R5 defter yok (ölçülemedi ≠ temiz)", lambda: (defter / "soz428_onaysiz_tr.txt").unlink()),
        ("M22 B4 cizgiler yok (ölçülemedi ≠ temiz)", lambda: (kok / g.CIZGI).unlink()),
    ]

    satirlar = []
    rc0, out0 = kos(kok, defter)
    satirlar.append(f"TABAN rc={rc0} · {out0.strip().splitlines()[-1][:160] if out0.strip() else '—'}")
    if rc0 != 0:
        print(out0)
        print("🔴 soz_428_mutasyon: taban yeşil değil — sınav geçersiz")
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
    KARNE.write_text("# SÖZ 428 mutasyon karnesi (soz_428.py; RN Blok 428, KARAR 122 c)\n" + "\n".join(satirlar) + "\n",
                     encoding="utf-8")
    print("\n".join(satirlar))
    tamam = oldu == len(MUT) and rc1 == 0
    print(("✅" if tamam else "🔴") + f" soz_428_mutasyon: {oldu}/{len(MUT)} öldü")
    return 0 if tamam else 1


if __name__ == "__main__":
    sys.exit(main())
