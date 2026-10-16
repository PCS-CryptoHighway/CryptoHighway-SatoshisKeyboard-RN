#!/usr/bin/env python3
"""iOS çalışma ağacından üreten araçların kök çözümü — tek kural (RN Blok 357).

Ölçüm (RN 350, 10-15): `ayarlar/dil/uret.mjs` ve `magaza/dil/cikar.mjs` `SK_IOS_KOK`'u okumuyordu;
`--ios` verilmezse sessizce eski `../IOS`'u açıp tabloya eski sözleri geri yazdı. Rehber, lonca ve
kabuk üreteçleri env'i okuyordu ama env yoksa yine sessizce `../IOS`'a düşüyordu. Kural tek yerde,
`tools/iosKok.mjs` › `iosKoku`: `--ios <yol>` → `SK_IOS_KOK` → yoksa açık hata (⚪ çıkış 2, yazmaz).

Hermetik: kardeş iOS deposuna dokunmaz, yalnız geçici klasör; her koşu `--dogrula` (yazmaz).
  K1 ENV     — yalnız `SK_IOS_KOK=<boş klasör>`: çıkış 2 ve ileti O klasörü adlandırır
  K2 OKUR    — `SK_IOS_KOK=<sahte kök>` (tek satırlık en/tr `.strings`): çıkış 0 değil ve ileti ya sahte
               kökü adlandırır ya da 🔴 karşılaştırma farkı verir (dosya o kökten okundu)
  K3 SIRA    — `SK_IOS_KOK=<A>` + `--ios <B>`: ileti B'yi adlandırır, A'yı değil
  K4 KÖK YOK — ne `--ios` ne `SK_IOS_KOK`: çıkış 2 + "iOS kökü verilmedi"; `/IOS/` adı geçmez
  K5 BOŞ ARG — `--ios --dogrula` (değer yerine bayrak): çıkış 2 + "iOS kökü verilmedi"
  K6 AĞAÇ    — koşular izlenen dosyaların hâlini değiştirmedi (`git status`)
  K7 TEK KAPI — her üreteç `iosKoku(` çağırır; kodunda `../IOS` / `'..', 'IOS'` varsayılanı yok
  K8 YARDIMCI — `tools/iosKok.mjs` `SK_IOS_KOK` (takma ad yalnız `SK_AYNA_IOS`) okur, `SK_IOS_DIR` / `../IOS` okumaz;
               `SK_AYNA_IOS` yalnız `SK_IOS_KOK` yokken geçer (davranış)
  K10 PYTHON — `ortak.py` › `ios_koku` aynı kural (kardeş `IOS` klasörü yok); iOS ağacını okuyan 2 nöbet onu
               çağırır, kendi `../IOS` varsayılanı yok; kök verilmezse ⚪ çıkış 2 + "iOS kökü verilmedi"
  K9 NÖBET   — üreteci çağıran 6 nöbet `../IOS` yazmaz; `--ios` veren kökü `SK_IOS_KOK`'tan alır
               (`ayarlar/nobet.sh`: `SK_IOS_DIR` yalnız takma ad; yoksa ⚪)
"""
import os
import re
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, bitir  # noqa: E402

AD = "uretec_ios_kok"
YARDIMCI = "tools/iosKok.mjs"
URETECLER = [
    "src/sk/ekranlar/ayarlar/dil/uret.mjs",
    "src/sk/ekranlar/magaza/dil/cikar.mjs",
    "src/sk/ekranlar/rehber/dil/uret.mjs",
    "src/sk/ekranlar/lonca/sozlesme/cikar.mjs",
    "tools/sk-kabuk/dil-cikar.mjs",
    "tools/sk-kabuk/sozlesme-cikar.mjs",
    "tools/sk-kabuk/bilgi-ayna.mjs",
    # Blok 357 eki 2 (orkestra): `SK_AYNA_IOS` okuyanlar (artık yardımcıda takma ad) + env'siz tema + uyanış aynası
    "src/sk/ekranlar/gunlukDonus/dil/uret.mjs",
    "src/sk/piyasa/sozlesme/uret.mjs",
    "src/sk/tema/sozlesme/uret.mjs",
    "tools/sk-uyanis/ayna.mjs",
]
# Python eşi `tools/nobet/ortak.py` › `ios_koku`; iOS çalışma ağacını okuyan nöbetler onu çağırır.
PY_YARDIMCI = "tools/nobet/ortak.py"
PY_NOBETLER = ["tools/nobet/sk_kabuk_sozlesme.py", "tools/nobet/sk_uyanis_ayna.py"]
# Üreteci çağıran nöbetler: kök ya `SK_IOS_KOK`'tan gelir ya da üretece bırakılır; `../IOS` yazılmaz.
NOBETLER = ["src/sk/ekranlar/ayarlar/nobet.sh", "src/sk/ekranlar/magaza/nobet.sh",
            "src/sk/ekranlar/rehber/dil/nobet.sh", "src/sk/ekranlar/lonca/sozlesme/nobet.sh",
            "src/sk/piyasa/sozlesme/nobet.sh", "src/sk/tema/sozlesme/nobet.sh"]
YOK_ILETI = "iOS kökü verilmedi"
# Filo env'inde iOS kökü taşıyan her ad koşudan çıkarılır; testi yalnız verilen env belirler.
SIL = ("SK_IOS_KOK", "SK_IOS_DIR", "SK_KABUK_IOS_KOK", "SK_AYNA_IOS")
PY_VARSAYILAN = re.compile(r"""['"]IOS['"]\s*\)""")
VARSAYILAN = re.compile(r"""\.\./IOS\b|['"]\.\.['"]\s*,\s*['"]IOS['"]""")


def kos(uretec, ek_env, argumanlar):
    env = {k: v for k, v in os.environ.items() if k not in SIL}
    env.update(ek_env)
    r = subprocess.run(["node", uretec, *argumanlar, "--dogrula"], cwd=KOK, env=env,
                       capture_output=True, text=True, timeout=180)
    return r.returncode, r.stdout + r.stderr


def agac():
    return subprocess.run(["git", "status", "--porcelain", "--untracked-files=no"], cwd=KOK,
                          capture_output=True, text=True).stdout


def py_kod(yol):
    metin = open(os.path.join(KOK, yol), encoding="utf-8").read()
    metin = re.sub(r'"""[\s\S]*?"""', "", metin)
    return "\n".join(re.sub(r"#.*$", "", s) for s in metin.split("\n"))


def kod_satirlari(yol):
    """Yorumsuz kod (JS satır/blok yorumları atılır; `*` ile başlayan JSDoc satırları da)."""
    metin = open(os.path.join(KOK, yol), encoding="utf-8").read()
    metin = re.sub(r"/\*[\s\S]*?\*/", "", metin)
    return "\n".join(re.sub(r"(^|\s)//.*$", "", s) for s in metin.split("\n"))


def sahte_kok(kok):
    for dil in ("en", "tr"):
        d = os.path.join(kok, "CryptoHighway/Localization", f"{dil}.lproj")
        os.makedirs(d)
        # Sahte tabloyu YAZAR, iOS tablosu okumaz → `cogul_okuyucu` C1 okuyucusu değil (ad bölünür).
        with open(os.path.join(d, "Localizable" + ".strings"), "w", encoding="utf-8") as f:
            f.write('"sk357.sahte" = "x";\n')


def main():
    hatalar = []
    yardimci = kod_satirlari(YARDIMCI) if os.path.exists(os.path.join(KOK, YARDIMCI)) else ""
    if "export function iosKoku" not in yardimci or "SK_IOS_KOK" not in yardimci \
            or "SK_IOS_DIR" in yardimci or VARSAYILAN.search(yardimci):
        hatalar.append(f"K8 {YARDIMCI}: `iosKoku` yok ya da `SK_IOS_KOK` dışında kök okuyor")
    py = py_kod(PY_YARDIMCI)
    m = re.search(r"def ios_koku\([\s\S]*?(?=\ndef |\Z)", py)
    if not m or "SK_IOS_KOK" not in m.group(0) or "SK_IOS_DIR" in m.group(0) or PY_VARSAYILAN.search(m.group(0)) \
            or "OLCULEMEDI" not in m.group(0):
        hatalar.append(f"K10 {PY_YARDIMCI}: `ios_koku` yok ya da kuralı (SK_IOS_KOK → ⚪) taşımıyor")
    for yol in PY_NOBETLER:
        kod = py_kod(yol)
        if "ios_koku(" not in kod:
            hatalar.append(f"K10 {yol}: `ios_koku(` çağırmıyor")
        if PY_VARSAYILAN.search(kod) or re.search(r"\(\s*\(\s*['\"]IOS['\"]", kod):
            hatalar.append(f"K10 {yol}: sessiz kardeş `IOS` varsayılanı var")
    for u in URETECLER:
        kod = kod_satirlari(u)
        if "iosKoku(" not in kod:
            hatalar.append(f"K7 {u}: `iosKoku(` çağırmıyor")
        if VARSAYILAN.search(kod):
            hatalar.append(f"K7 {u}: sessiz `../IOS` varsayılanı var")
    for yol in NOBETLER:
        nobet = open(os.path.join(KOK, yol), encoding="utf-8").read()
        nobet = "\n".join(s for s in nobet.split("\n") if not s.lstrip().startswith("#"))
        if "SK_IOS_KOK" not in nobet and "--ios" in nobet or "../IOS" in nobet:
            hatalar.append(f"K9 {yol}: iOS kökü `SK_IOS_KOK`'tan değil ya da `../IOS` varsayılanı var")
    once = agac()
    with tempfile.TemporaryDirectory(prefix="sk357-") as tmp:
        bos_a, bos_b, sahte = (os.path.join(tmp, ad) for ad in ("bosA", "bosB", "sahte"))
        os.makedirs(bos_a)
        os.makedirs(bos_b)
        sahte_kok(sahte)
        for u in URETECLER:
            ad = u
            kod, ileti = kos(u, {"SK_IOS_KOK": bos_a}, [])
            if kod != 2 or bos_a not in ileti:
                hatalar.append(f"K1 {ad}: SK_IOS_KOK okunmadı (çıkış {kod})")
            kod, ileti = kos(u, {"SK_IOS_KOK": sahte}, [])
            if kod == 0 or not (sahte in ileti or (kod == 1 and "🔴" in ileti)):
                hatalar.append(f"K2 {ad}: SK_IOS_KOK kökü okunmadı (çıkış {kod})")
            kod, ileti = kos(u, {"SK_IOS_KOK": bos_a}, ["--ios", bos_b])
            if kod != 2 or bos_b not in ileti or bos_a in ileti:
                hatalar.append(f"K3 {ad}: --ios SK_IOS_KOK'tan önce gelmiyor (çıkış {kod})")
            kod, ileti = kos(u, {}, [])
            if kod != 2 or YOK_ILETI not in ileti or "/IOS/" in ileti:
                hatalar.append(f"K4 {ad}: kök yokken açık hata yok (çıkış {kod}; sessiz ../IOS?)")
            kod, ileti = kos(u, {}, ["--ios"])
            if kod != 2 or YOK_ILETI not in ileti:
                hatalar.append(f"K5 {ad}: `--ios --dogrula` açık hata vermiyor (çıkış {kod})")
        for u in PY_NOBETLER:
            env = {k: v for k, v in os.environ.items() if k not in SIL}
            r = subprocess.run(["python3", u], cwd=KOK, env=env, capture_output=True, text=True, timeout=180)
            if r.returncode != 2 or YOK_ILETI not in r.stdout + r.stderr:
                hatalar.append(f"K10 {u}: kök yokken ⚪ «{YOK_ILETI}» değil (çıkış {r.returncode})")
        # Python yardımcısı davranışta: env kökü döner, takma ad yalnız SK_IOS_KOK yokken, dar ad önce.
        py_cagri = ("import sys; sys.path.insert(0, 'tools/nobet'); from ortak import ios_koku; "
                    "print(ios_koku(sys.argv[1] if len(sys.argv) > 1 else None))")
        for ek, dar, beklenen in (({"SK_IOS_KOK": bos_a}, None, bos_a), ({"SK_AYNA_IOS": bos_b}, None, bos_b),
                                  ({"SK_IOS_KOK": bos_a, "SK_AYNA_IOS": bos_b}, None, bos_a),
                                  ({"SK_IOS_KOK": bos_a, "SK_KABUK_IOS_KOK": bos_b}, "SK_KABUK_IOS_KOK", bos_b)):
            env = {k: v for k, v in os.environ.items() if k not in SIL}
            env.update(ek)
            r = subprocess.run(["python3", "-c", py_cagri, *([dar] if dar else [])], cwd=KOK, env=env,
                               capture_output=True, text=True, timeout=60)
            if r.returncode != 0 or r.stdout.strip() != os.path.normpath(beklenen):
                hatalar.append(f"K10 ios_koku({dar or ''}) {sorted(ek)}: beklenen kök dönmedi (çıkış {r.returncode})")
        # Takma ad: `SK_AYNA_IOS` yalnız `SK_IOS_KOK` yokken geçer.
        u = "src/sk/piyasa/sozlesme/uret.mjs"
        kod, ileti = kos(u, {"SK_AYNA_IOS": bos_b}, [])
        if kod != 2 or bos_b not in ileti:
            hatalar.append(f"K8 {u}: `SK_AYNA_IOS` takma adı okunmadı (çıkış {kod})")
        kod, ileti = kos(u, {"SK_IOS_KOK": bos_a, "SK_AYNA_IOS": bos_b}, [])
        if kod != 2 or bos_a not in ileti or bos_b in ileti:
            hatalar.append(f"K8 {u}: `SK_AYNA_IOS` `SK_IOS_KOK`'u eziyor (çıkış {kod})")
    if agac() != once:
        hatalar.append("K6 --dogrula koşuları izlenen dosyaları değiştirdi")
    if hatalar:
        for h in hatalar:
            print(f"  {h}")
        bitir(KIRMIZI, f"{AD}: {len(hatalar)} ihlal")
    bitir(YESIL, f"{AD}: {len(URETECLER)} üreteç × K1–K7 + iki yardımcı + 6 sh + 2 py nöbet — kök --ios → SK_IOS_KOK → açık hata")


if __name__ == "__main__":
    main()
