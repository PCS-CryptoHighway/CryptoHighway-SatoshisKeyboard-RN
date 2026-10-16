"""Nöbetlerin ortak sözleşmesi.

Çıkış kodları (tools/nobetler.sh bunlara göre özetler):
  0 🟢 yeşil · 1 🔴 kırmızı (yeni/tavan aşıldı) · 2 ⚪ ölçülemedi · 3 🟠 borç
⚪ ve 🟠 YEŞİL DEĞİLDİR; yalnız push'u durdurmazlar.
Hiçbir nöbet eşleşen DEĞERİ basmaz: yalnız dosya:satır ve desen adı.
"""
import json
import os
import plistlib
import re
import subprocess
import sys

YESIL, KIRMIZI, OLCULEMEDI, BORC = 0, 1, 2, 3
KOK = subprocess.run(
    ["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True
).stdout.strip() or os.getcwd()


def borc(ad):
    with open(os.path.join(KOK, "tools/nobet/borc.json"), encoding="utf-8") as f:
        return json.load(f).get(ad, {})


def izlenen_dosyalar(*desen):
    cikti = subprocess.run(
        ["git", "ls-files", "-z", "--", *desen],
        cwd=KOK, capture_output=True, text=True,
    ).stdout
    return [p for p in cikti.split("\0") if p]


def bitir(kod, mesaj):
    isaret = {YESIL: "🟢", KIRMIZI: "🔴", OLCULEMEDI: "⚪", BORC: "🟠"}[kod]
    print(f"{isaret} {mesaj}")
    sys.exit(kod)


def tavanla(ad, sayi, birim, sahip_ek=""):
    """Borç tavanına göre hüküm: 0 → 🟢 · ≤ tavan → 🟠 · > tavan → 🔴."""
    b = borc(ad)
    tavan = b.get("tavan")
    if sayi == 0:
        bitir(YESIL, f"{ad}: 0 {birim}")
    if tavan is None:
        bitir(KIRMIZI, f"{ad}: {sayi} {birim} (borç kaydı yok)")
    if sayi > tavan:
        bitir(KIRMIZI, f"{ad}: {sayi} {birim} > tavan {tavan} — YENİ kırmızı eklendi")
    ek = f" · tavanı {sayi}e düşür (borc.json)" if sayi < tavan else ""
    bitir(BORC, f"{ad}: {sayi} {birim} (tavan {tavan}; sahibi: {b.get('sahip', '?')}){ek}{sahip_ek}")


def kardes_kaynak(ad):
    """Kardeş depo kaynağı — JS `tools/jest/kardesRef.js › kardesKaynak` ile TEK KURAL (Blok 162).

    iOS kök `SK_IOS_KOK` → `SK_IOS_DIR` → ../IOS · ref `SK_IOS_REF`;
    Server kök `SK_SERVER_DIR` → `SK_AYNA_SERVER` → ../Server · ref `SK_SERVER_REF`;
    ref yoksa `origin/sk`. Göreli yol depo kökünden. Döner: {"kok": …, "ref": …}.
    """
    kurallar = {
        "IOS": (("SK_IOS_KOK", "SK_IOS_DIR"), "SK_IOS_REF", "IOS"),
        "Server": (("SK_SERVER_DIR", "SK_AYNA_SERVER"), "SK_SERVER_REF", "Server"),
    }
    koklar, ref_adi, klasor = kurallar[ad]
    env = next((os.environ[n] for n in koklar if os.environ.get(n)), None)
    kok = os.path.normpath(os.path.join(KOK, env)) if env else os.path.normpath(os.path.join(KOK, "..", klasor))
    return {"kok": kok, "ref": os.environ.get(ref_adi) or "origin/sk"}



def ios_koku(dar=None):
    """iOS ÇALIŞMA AĞACI kökü — JS `tools/iosKok.mjs › iosKoku` ile TEK KURAL (RN Blok 357).

    `dar` (yalnız o nöbetin öncelikli env adı, ör. `SK_KABUK_IOS_KOK`) → `SK_IOS_KOK` → `SK_AYNA_IOS`
    (eski ad, takma ad) → yoksa ⚪ çıkış 2 ("iOS kökü verilmedi"). Sessiz kardeş klasör varsayılanı yok
    (RN 350). Göreli yol depo kökünden. `git show` ile ref okuyanlar `kardes_kaynak` kullanır.
    """
    for ad in ((dar,) if dar else ()) + ("SK_IOS_KOK", "SK_AYNA_IOS"):
        if os.environ.get(ad):
            return os.path.normpath(os.path.join(KOK, os.environ[ad]))
    bitir(OLCULEMEDI, "iOS kökü verilmedi — `SK_IOS_KOK` ver (sessiz kardeş klasör varsayılanı yok; ölçülemedi)")


COGUL_JETON = re.compile(r"%(\d+\$)?#@(\w+)@")
COGUL_INDISSIZ = re.compile(r"%%|%(?!\d+\$)")


def cogul_yolu(strings_yolu):
    """`<tablo>.strings` → `<tablo>.stringsdict` (aynı klasör, aynı ad)."""
    return re.sub(r"\.strings$", ".stringsdict", str(strings_yolu))


def cogul_metinleri(metin, haric=(), kategori="other"):
    """Çoğul girişin düz metni — JS `tools/jest/cogulMetin.js › cogulMetinleri` ile TEK KURAL (Blok 164a).

    iOS `tools/ortak/cogul_metin.py` (Blok 156) ile aynı açılım: biçim anahtarındaki jeton
    (`%2$#@c@`) değişkenin `other` biçimiyle açılır; indis taşıyan jetonda varyanttaki indissiz
    belirteç (`%d`) jetonun argümanını alır (`%2$d`). `metin` `.stringsdict` içeriğidir (str/bytes);
    boşsa/yoksa {}. `haric` — okuyucunun kendisi `anahtar#one/#other` diye düzlediği anahtarlar.
    Kullanım: `tablo.update(cogul_metinleri(oku(cogul_yolu(strings_yolu)), haric=…))`.
    `kategori="one"` aynı kuralla `one` varyantını açar (yoksa `other`; RN Blok 179, JS ile aynı).
    """
    if not metin:
        return {}
    if isinstance(metin, str):
        if not metin.strip():
            return {}
        metin = metin.encode("utf-8")
    sozluk = plistlib.loads(metin)
    metinler = {}
    for anahtar, giris in sozluk.items():
        if not isinstance(giris, dict) or anahtar in haric:
            continue
        bicim = giris.get("NSStringLocalizedFormatKey", "")
        metinler[anahtar] = COGUL_JETON.sub(lambda m: _cogul_ac(m, giris, kategori), bicim)
    return metinler


def _cogul_ac(m, giris, kategori="other"):
    degisken = giris.get(m.group(2))
    varyant = degisken.get(kategori) if isinstance(degisken, dict) else None
    diger = varyant if isinstance(varyant, str) else (degisken.get("other") if isinstance(degisken, dict) else None)
    if not isinstance(diger, str):
        return m.group(0)
    if not m.group(1):
        return diger
    return COGUL_INDISSIZ.sub(lambda x: x.group(0) if x.group(0) == "%%" else "%" + m.group(1), diger)
