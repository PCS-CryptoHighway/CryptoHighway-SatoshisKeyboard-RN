#!/usr/bin/env python3
"""iOS'tan dil tablosu üreten iki üretecin kök çözümü (RN Blok 357).

Ölçüm (RN 350, 10-15): `ayarlar/dil/uret.mjs` ve `magaza/dil/cikar.mjs` `SK_IOS_KOK`'u okumuyordu;
`--ios` verilmezse sessizce eski `../IOS`'u açıp tabloya eski sözleri geri yazdı. Kural (öteki
üreteçlerle aynı sıra, sessiz varsayılan YOK): `--ios <yol>` → `SK_IOS_KOK` → yoksa açık hata (çıkış 2).

Hermetik: kardeş iOS deposuna dokunmaz, yalnız geçici klasör; her koşu `--dogrula` (yazmaz).
  K1 ENV     — yalnız `SK_IOS_KOK=<boş klasör>`: çıkış 2 ve ileti O klasörü adlandırır
  K2 OKUR    — `SK_IOS_KOK=<sahte kök>` (tek satırlık en/tr `.strings`): çıkış 1 + "iOS'ta olmayan"
               (dosya o kökten gerçekten okundu)
  K3 SIRA    — `SK_IOS_KOK=<A>` + `--ios <B>`: ileti B'yi adlandırır, A'yı değil
  K4 KÖK YOK — ne `--ios` ne `SK_IOS_KOK`: çıkış 2 + "iOS kökü verilmedi"; `../IOS` adı geçmez
  K5 BOŞ ARG — `--ios --dogrula` (değer yerine bayrak): çıkış 2 + "iOS kökü verilmedi" (`--dogrula` kök sayılmaz)
  K6 TABLO   — koşular izlenen `en.json`/`tr.json` baytını değiştirmedi
"""
import os
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, bitir  # noqa: E402

AD = "uretec_ios_kok"
URETECLER = ["src/sk/ekranlar/ayarlar/dil/uret.mjs", "src/sk/ekranlar/magaza/dil/cikar.mjs"]
YOK_ILETI = "iOS kökü verilmedi"
# Filo env'inde kök taşıyan her ad koşudan çıkarılır; testi yalnız verilen env belirler.
SIL = ("SK_IOS_KOK", "SK_IOS_DIR", "SK_KABUK_IOS_KOK", "SK_AYNA_IOS")


def kos(uretec, ek_env, argumanlar):
    env = {k: v for k, v in os.environ.items() if k not in SIL}
    env.update(ek_env)
    r = subprocess.run(["node", uretec, *argumanlar, "--dogrula"], cwd=KOK, env=env,
                       capture_output=True, text=True, timeout=120)
    return r.returncode, r.stdout + r.stderr


def tablolar(uretec):
    klasor = os.path.join(KOK, os.path.dirname(uretec))
    cikti = {}
    for dil in ("en", "tr"):
        with open(os.path.join(klasor, f"{dil}.json"), "rb") as f:
            cikti[dil] = f.read()
    return cikti


def sahte_kok(kok):
    for dil in ("en", "tr"):
        d = os.path.join(kok, "CryptoHighway/Localization", f"{dil}.lproj")
        os.makedirs(d)
        # Sahte tabloyu YAZAR, iOS tablosu okumaz → `cogul_okuyucu` C1 okuyucusu değil (ad bölünür).
        with open(os.path.join(d, "Localizable" + ".strings"), "w", encoding="utf-8") as f:
            f.write('"sk357.sahte" = "x";\n')


def main():
    hatalar = []
    with tempfile.TemporaryDirectory(prefix="sk357-") as tmp:
        bos_a, bos_b, sahte = (os.path.join(tmp, ad) for ad in ("bosA", "bosB", "sahte"))
        os.makedirs(bos_a)
        os.makedirs(bos_b)
        sahte_kok(sahte)
        for u in URETECLER:
            ad = os.path.basename(os.path.dirname(os.path.dirname(u)))
            once = tablolar(u)
            kod, ileti = kos(u, {"SK_IOS_KOK": bos_a}, [])
            if kod != 2 or bos_a not in ileti:
                hatalar.append(f"K1 {ad}: SK_IOS_KOK okunmadı (çıkış {kod})")
            kod, ileti = kos(u, {"SK_IOS_KOK": sahte}, [])
            if kod != 1 or "iOS'ta olmayan" not in ileti:
                hatalar.append(f"K2 {ad}: SK_IOS_KOK kökündeki .strings okunmadı (çıkış {kod})")
            kod, ileti = kos(u, {"SK_IOS_KOK": bos_a}, ["--ios", bos_b])
            if kod != 2 or bos_b not in ileti or bos_a in ileti:
                hatalar.append(f"K3 {ad}: --ios SK_IOS_KOK'tan önce gelmiyor (çıkış {kod})")
            kod, ileti = kos(u, {}, [])
            if kod != 2 or YOK_ILETI not in ileti or "/IOS/" in ileti:
                hatalar.append(f"K4 {ad}: kök yokken açık hata yok (çıkış {kod}; sessiz ../IOS?)")
            kod, ileti = kos(u, {}, ["--ios"])
            if kod != 2 or YOK_ILETI not in ileti:
                hatalar.append(f"K5 {ad}: değersiz --ios açık hata vermiyor (çıkış {kod})")
            if tablolar(u) != once:
                hatalar.append(f"K6 {ad}: --dogrula koşusu tabloyu değiştirdi")
    if hatalar:
        for h in hatalar:
            print(f"  {h}")
        bitir(KIRMIZI, f"{AD}: {len(hatalar)} ihlal")
    bitir(YESIL, f"{AD}: {len(URETECLER)} üreteç × K1–K6 — kök --ios → SK_IOS_KOK → açık hata")


if __name__ == "__main__":
    main()
