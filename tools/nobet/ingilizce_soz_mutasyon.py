#!/usr/bin/env python3
"""ingilizce_soz mutasyon koşusu (RN Blok 324 · KARAR 110 (e) eki · Blok 327 KARAR 57 listesi; elle koşulur, nöbet değil).

Dosya mutantı: tek çapa değişir; hedef `NOBET` ise `tools/nobet/ingilizce_soz.py` KIRMIZI
(çıkış 1), jest yolu ise hedef jest KIRMIZI beklenir. Dosya her durumda geri yazılır.
Ortam mutantı: geçici bir kardeş kök kurulur (iOS `BuyukHarf.swift` ya da Server seed'leri
kopyası, bir şeyi farklı) ve nöbet o köke bakar — depoya dokunmaz. Kontrol (K) yeşil/⚪ kalmalı.
Sonda git status temiz. Env: nöbetinkiyle aynı (`SK_SUNUCU_KOK` Server 313 kökü).
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = [sys.executable, "tools/nobet/ingilizce_soz.py"]
LISTE = "src/sk/harf/ingilizce-sozler.json"
HARF = "src/sk/harf/harf.ts"
T_HARF = ["src/sk/harf"]
T_LFA = ["src/store/LFA/__tests__/ekran.test.tsx"]

M = [
    ("M1 katalogdan Server sözü düştü (Fire)", LISTE, '    "Fire",\n', "", "NOBET"),
    ("M2 karara kaynaksız söz eklendi (Wizard)", LISTE, '    "VIRTUAL",\n', '    "VIRTUAL",\n    "Wizard",\n', "NOBET"),
    ("M3 karar sırası bozuldu", LISTE, '    "Ancient",\n    "Arcade",\n', '    "Arcade",\n    "Ancient",\n', "NOBET"),
    ("M4 buyukHarfDilde listeyi okumaz (eski bütün-metin kuralı)", HARF,
     "metin.replace(SOZ, trSoz)", "metin.replace(/i/g, 'İ').replace(/ı/g, 'I')", "NOBET"),
    ("M5 aynı mutant jest'te: LFA TR «FIRE YIĞINI»", HARF,
     "metin.replace(SOZ, trSoz)", "metin.replace(/i/g, 'İ').replace(/ı/g, 'I')", T_LFA),
    ("M6 çoğul kuralı düştü (Coins)", HARF,
     " || (k.length > 2 && k.endsWith('s') && INGILIZCE_SOZ.has(k.slice(0, -1)))", "", T_HARF),
    ("M7 eşleşme büyük-küçük harf duyarlı", HARF, "const k = soz.toLowerCase();", "const k = soz;", T_HARF),
    ("M8 küme yalnız katalogdan (karar düştü)", HARF,
     "[...ingilizceSozler.katalog, ...ingilizceSozler.karar]", "[...ingilizceSozler.katalog]", "NOBET"),
    ("M9 aynı mutant jest'te: Primal Ancient «PRİMAL»", HARF,
     "[...ingilizceSozler.katalog, ...ingilizceSozler.karar]", "[...ingilizceSozler.katalog]", T_HARF),
    ("M10 TR katalogda literal FİRE", "src/localization/locales/tr.json",
     '"fireStacks": "Fire yığını"', '"fireStacks": "FİRE yığını"', "NOBET"),
    ("M11 ikinci liste (Metin.tsx)", "src/sk/harf/Metin.tsx",
     "import { buyukHarf, buyukHarfDilde, type HarfDili } from './harf';",
     "import { buyukHarf, buyukHarfDilde, type HarfDili } from './harf';\nconst INGILIZCE_EK = new Set(['fire']);\nvoid INGILIZCE_EK;",
     "NOBET"),
    ("M12 liste içe aktarılmaz", HARF, "import ingilizceSozler from './ingilizce-sozler.json';",
     "const ingilizceSozler = { katalog: [] as string[], karar: [] as string[] };", "NOBET"),
    ("M13 liste kanonik baytlarda değil (girinti)", LISTE, '  "katalog": [\n', '  "katalog":  [\n', "NOBET"),
    # Blok 327 (iOS c57542e9; KARAR 57 "İngilizce kalanlar" bütün sözleri · L5 imza · N4 saklı metin)
    ("M19 TR ⓘ içeriğinde saklı «FİRST STRİKE» (S4)", "src/sk/bilgi/icerik-tr/strike.icerik.tr.json",
     '"baslik": "First Strike",', '"baslik": "FİRST STRİKE",', "NOBET"),
    ("M20 LISTE_IMZASI bayat (S1 imza)", "tools/nobet/ingilizce_soz.py",
     'LISTE_IMZASI = "6ed39f36501ad6cf"', 'LISTE_IMZASI = "ddc2879253341e9b"', "NOBET"),
    ("M21 listeden Strike düştü → jest «FIRST STRIKE»", LISTE, '    "Strike",\n', "", T_HARF),
    ("M22 S2 KARAR 57 eşliği büyük-küçük harf duyarlı (RUG ↔ rug)", "tools/nobet/ingilizce_soz.py",
     "for w in sozler(terim) if w.lower() not in liste_kucuk}", "for w in sozler(terim) if w not in set(katalog + karar)}", "NOBET"),
]
# Çoklu mutant (Blok 327): KARAR 57 sözü listeden + KARAR_SOZLERI'nden + imzadan BİRLİKTE düşer — yalnız S2'nin
# KARAR 57 eşliği yakalar (karar = KARAR_SOZLERI, imza tutarlı, iOS S5 SK_HARF_IOS_REF ile bu listeye eşitlenir).
COKLU = ("M23 KARAR 57 sözü (First) her yerden birlikte düşer (yalnız S2 KARAR 57 eşliği)", "First")


def jest(hedef):
    if hedef == "NOBET":
        r = subprocess.run(NOBET, cwd=KOK, capture_output=True, text=True)
        return r.returncode, (r.stdout.strip().splitlines() or ["(çıktı yok)"])[-1][:110]
    r = subprocess.run(["perl", "-e", "alarm 600; exec @ARGV", "npx", "jest", "--silent", *hedef],
                       cwd=KOK, capture_output=True, text=True)
    son = [s for s in (r.stdout + r.stderr).splitlines() if s.startswith("Tests:")]
    return r.returncode, (son[-1] if son else "(Tests satırı yok)")


# ── ortam mutantları ──
def swift_listesi(katalog, karar):
    q = lambda d: ", ".join(f'"{x}"' for x in d)  # noqa: E731
    return ("import Foundation\nenum IngilizceSozler {\n"
            f"    static let katalog: [String] = [{q(katalog)}]\n"
            f"    static let karar: [String] = [{q(karar)}]\n}}\n")


def sahte_ios(d, katalog, karar):
    yol = os.path.join(d, "CryptoHighway/Utils")
    os.makedirs(yol)
    with open(os.path.join(yol, "BuyukHarf.swift"), "w", encoding="utf-8") as f:
        f.write(swift_listesi(katalog, karar))
    git = ["git", "-C", d, "-c", "user.name=sk-proto", "-c", "user.email=sk-proto@users.noreply.github.com"]
    subprocess.run(["git", "init", "-q", d], check=True)
    subprocess.run([*git, "add", "-A"], check=True)
    subprocess.run([*git, "commit", "-qm", "ios"], check=True)
    return {"SK_IOS_KOK": d, "SK_IOS_DIR": d, "SK_HARF_IOS_REF": "HEAD"}


def sahte_server(d, ek_ad):
    kaynak = os.environ.get("SK_SUNUCU_KOK")
    if not kaynak:
        raise SystemExit("SK_SUNUCU_KOK gerekli (Server 313 kökü)")
    kaynak = os.path.normpath(os.path.join(KOK, kaynak))
    for y in ("item.seed.json", "start.ts", "sk-items.seed.ts", "coin-esyalari.seed.ts"):
        os.makedirs(os.path.join(d, "src/seed"), exist_ok=True)
        shutil.copy(os.path.join(kaynak, "src/seed", y), os.path.join(d, "src/seed", y))
    p = os.path.join(d, "src/seed/item.seed.json")
    with open(p, encoding="utf-8") as f:
        v = json.load(f)
    v.append({"itemCode": "ITM_999", "name": ek_ad})
    with open(p, "w", encoding="utf-8") as f:
        json.dump(v, f, ensure_ascii=False, indent=2)
    return {"SK_SUNUCU_KOK": d}


def rn_listesi():
    with open(os.path.join(KOK, LISTE), encoding="utf-8") as f:
        v = json.load(f)
    return v["katalog"], v["karar"]


def ortam_mutantlari():
    k, r = rn_listesi()
    return [
        ("M14 iOS listesinde bir söz eksik (S5)", lambda d: sahte_ios(d, [x for x in k if x != "Fire"], r), "KIRMIZI"),
        ("M15 iOS aynı küme, farklı yazım (S5 bayt)", lambda d: sahte_ios(d, sorted([x.lower() if x == "Fire" else x for x in k]), r), "KIRMIZI"),
        ("M16 iOS karar fazladan söz (S5)", lambda d: sahte_ios(d, k, sorted(r + ["Wizard"])), "KIRMIZI"),
        ("M17 Server kataloğuna yeni eşya (S2)", lambda d: sahte_server(d, "Frost Sigil"), "KIRMIZI"),
        ("M18 Server'da Türkçe ad (S2 ASCII)", lambda d: sahte_server(d, "Kılıç Ustası"), "KIRMIZI"),
        ("K1 KONTROL: iOS listesi bayt bayt aynı → S5 eşit (yeşil)", lambda d: sahte_ios(d, k, r), "YESIL"),
    ]


def coklu_mutant():
    """M23: liste + KARAR_SOZLERI + LISTE_IMZASI birlikte; iOS geçici kökte aynı listeyle (S5 eşit)."""
    import hashlib
    ad, soz = COKLU
    yollar = [LISTE, "tools/nobet/ingilizce_soz.py"]
    asil = {y: open(os.path.join(KOK, y), encoding="utf-8").read() for y in yollar}
    k, r = rn_listesi()
    r2 = [x for x in r if x != soz]
    yeni_imza = hashlib.sha256(("\n".join(k) + "\n--\n" + "\n".join(r2)).encode()).hexdigest()[:16]
    guard = asil[yollar[1]]
    satir = [s for s in guard.splitlines(keepends=True) if s.startswith(f'    "{soz}": ')]
    if len(satir) != 1 or f'    "{soz}",\n' not in asil[LISTE]:
        return (ad, "ÇAPA YOK")
    try:
        with open(os.path.join(KOK, LISTE), "w", encoding="utf-8") as f:
            f.write(asil[LISTE].replace(f'    "{soz}",\n', "", 1))
        with open(os.path.join(KOK, yollar[1]), "w", encoding="utf-8") as f:
            f.write(guard.replace(satir[0], "", 1).replace('LISTE_IMZASI = "6ed39f36501ad6cf"', f'LISTE_IMZASI = "{yeni_imza}"'))
        with tempfile.TemporaryDirectory(prefix="rn-ingsoz-327-") as d:
            env = {**os.environ, **sahte_ios(os.path.join(d, "k"), k, r2)}
            p = subprocess.run(NOBET, cwd=KOK, capture_output=True, text=True, env=env)
    finally:
        for y in yollar:
            with open(os.path.join(KOK, y), "w", encoding="utf-8") as f:
                f.write(asil[y])
    kirmizilar = [s for s in p.stdout.splitlines() if s.startswith("  S") and "= RN bayt bayt" not in s]
    yalniz_k57 = p.returncode == 1 and len(kirmizilar) == 1 and "KARAR 57 İngilizce kalan söz listede yok" in kirmizilar[0]
    return (ad, "ÖLDÜ ✓" if yalniz_k57 else f"YAŞADI ✗ ({p.returncode}: {p.stdout.strip().splitlines()[:3]})")


def main():
    sonuc = []
    for ad, yol, eski, yeni, hedef in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            sonuc.append((ad, "ÇAPA YOK"))
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme)", flush=True)
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            kod, ozet = jest(hedef)
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        olu = kod == 1 if hedef == "NOBET" else kod != 0
        sonuc.append((ad, "ÖLDÜ ✓" if olu else "YAŞADI ✗"))
        print(f"{ad}: {sonuc[-1][1]} · {ozet}", flush=True)
    sonuc.append(coklu_mutant())
    print(f"{sonuc[-1][0]}: {sonuc[-1][1]}", flush=True)
    for ad, kur, beklenen in ortam_mutantlari():
        with tempfile.TemporaryDirectory(prefix="rn-ingsoz-324-") as d:
            env = {**os.environ, **kur(os.path.join(d, "k"))}
            r = subprocess.run(NOBET, cwd=KOK, capture_output=True, text=True, env=env)
        ozet = (r.stdout.strip().splitlines() or ["(çıktı yok)"])[-1][:110]
        if beklenen == "KIRMIZI":
            ok = r.returncode == 1
            sonuc.append((ad, "ÖLDÜ ✓" if ok else "YAŞADI ✗"))
        else:
            ok = r.returncode == 0 and "S5 iOS" in r.stdout and "= RN bayt bayt" in r.stdout
            sonuc.append((ad, "YEŞİL ✓" if ok else "BOZUK ✗"))
        print(f"{ad}: {sonuc[-1][1]} · {ozet}", flush=True)
    durum = subprocess.run(["git", "status", "--short"], cwd=KOK, capture_output=True, text=True).stdout
    tutan = sum(1 for _a, s in sonuc if s.endswith("✓"))
    print(f"\nMUTASYON {tutan}/{len(sonuc)} tuttu · git status: {'temiz' if not durum.strip() else durum}")
    sys.exit(0 if tutan == len(sonuc) and not durum.strip() else 1)


if __name__ == "__main__":
    main()
