#!/usr/bin/env python3
"""X134 · SK'de sabit siyah yok, X127 rolleri var (iOS `ortu_rol_guard` · `cukur_rol_guard` ·
`golge_rol_guard` · `kazima_rol_guard` · `vurgu_ustu_metin_guard` eşi; `X95-SIYAH-ROL-NOTU` kapanışı).

  S1 MANDAL — `src/sk` ürün kodunda (test, tema tanımı ve iOS ad tabloları hariç) sabit siyah
              (`rgba(0,0,0,α)` · `#000`/`#000000` dizesi · `renk('siyah', …)`) yalnız SİYAH_KALIR
              listesinde durur. Yeni bir sabit siyah 🔴: rolünü seç (örtü · çukur · gölge · kazıma)
              ya da iOS'un ölçtüğü «siyah kalır» sınıfındaysa (perde α ≥ 0,85 · kontur · ikon) listeye
              gerekçesiyle yaz.
  S2 PERDE  — listedeki `rgba(0,0,0,α)` perdelerinde α ≥ 0,85 (iOS: perde = tam ekran tören, ≥ 0,85).
  R1 ROLLER — `roller.ts` dört α rolünü iOS dallarıyla tanımlar; `useTema` altı rolü verir.
  R2 ÇAĞRI  — taşınan yerler rolü çağırır (en az sayı; azalırsa bir yer sabite dönmüştür).
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, bitir, izlenen_dosyalar  # noqa: E402

AD = "x127_siyah_rol"
HARIC = (
    "src/sk/tema/",  # palet ve rol tanımlarının evi
    "src/sk/ekran/klasik.ts",  # Classic paleti kopyası (Pro teması = bugünkü siyah, dokunulmaz)
    "src/sk/ekranlar/rehber/renk.ts",  # iOS renk adları tablosu (değer tanımı, çağrı yeri değil)
)
DESEN = [
    ("rgba", re.compile(r"rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*([\d.]+)\s*\)")),
    ("hex", re.compile(r"""['"]#000(?:000)?['"]""")),
    ("siyah", re.compile(r"""renk\(\s*['"]siyah['"]""")),
]
# (dosya, desen, adet, gerekçe) — iOS kapanışının «siyah kalır» sınıfları; adet tam tutar (mandal)
SIYAH_KALIR = [
    ("src/sk/paket/SkSandik.tsx", "rgba", 1, "PERDE: sandık açılış töreni, α 0,9 (iOS perde 7 satır siyah)"),
    ("src/sk/lfa/oyun/kaplama/OmegatsuSonucu.tsx", "hex", 1,
     "PERDE: Omegatsu sonuç sahnesi karartması, opaklık animasyonla 0,45 (iOS `LFAOmegatsuResultHost` `Color.black`; X95 notu Ek 12)"),
    ("src/sk/ekranlar/lonca/ikon.tsx", "hex", 1, "İKON: SVG iç dolgusunun varsayılanı; çağıran rengi verir (iOS illüstrasyon dokunulmaz)"),
    ("src/sk/ekranlar/rehber/ikon.tsx", "hex", 1, "MASKE: SVG maskesinde siyah = delik (iOS maske 4 satır dokunulmaz)"),
    ("src/sk/lfa/klasikKatalog.ts", "hex", 1, "KİMLİK: OMEGATSU_MASTER katalog rengi (veri, iOS kart tanımı dokunulmaz)"),
    ("src/sk/lfa/oyun/usta/Usta.tsx", "hex", 2, "İLLÜSTRASYON: Reader kapüşonu + yüz kuyusu (iOS `ReaderFigure` `Color.black` 0,92 / 0,95 kalır)"),
]
PERDE_ESIK = 0.85
YORUM_ICI = re.compile(r"/\*.*?\*/")
YORUM_SONU = re.compile(r"(?<![:\w])//.*$")
ROLLER = "src/sk/tema/roller.ts"
USE_TEMA = "src/sk/tema/useTema.tsx"
ROL_TANIMI = [
    ("ortu", r"export const ortuTarifi = \(tema: SkTemaAdi, alfa: number\): HexAlfa => \(\{\s*hex: tema === 'pro' \? COLOR_BLACK : PALETLER\[tema\]\.ortu,\s*alfa,"),
    ("cukur", r"tema !== 'pro' && PALETLER\[tema\]\.cukurOpak \? \{ hex: PALETLER\[tema\]\.girdi, alfa: 1 \} : \{ hex: COLOR_BLACK, alfa \}"),
    ("golge", r"alfa: tema === 'pro' \? alfa : alfa \* PALETLER\[tema\]\.golgeOrani"),
    ("kazima", r"hex: tema === 'pro' \? COLOR_BLACK : PALETLER\[tema\]\.kazima,"),
    ("ortuPaneli", r"ortuPaneli: acikMi\(tema\) \? d\(p\.kart\) : d\(pro \? PRO_KAYNAKLARI\.zemin : p\.zemin\)"),
    ("vurguUstuMetin", r"vurguUstuMetin: d\(pro \? COLOR_BLACK : p\.vurguUstu\)"),
    ("siyah", r"const COLOR_BLACK = '000000';"),
]
USE_TEMA_ROLU = ["ortu: (alfa: number)", "cukur: (alfa: number)", "golge: (alfa: number)", "kazima: (alfa: number)",
                 "ortuPaneli: s('ortuPaneli')", "vurguUstuMetin: s('vurguUstuMetin')"]
# Rol → en az çağrı (X134'te taşınan yerler). SVG duraklarında rol tarifle (`…Tarifi(`) çağrılır.
CAGRI_EN_AZ = {"ortu": 9, "cukur": 4, "golge": 1, "kazima": 1, "ortuPaneli": 2, "golgeTarifi": 3, "cukurTarifi": 1}
CAGRI = {
    "ortu": re.compile(r"\.ortu\("),
    "cukur": re.compile(r"\.cukur\("),
    "golge": re.compile(r"\.golge\("),
    "kazima": re.compile(r"\.kazima\("),
    "ortuPaneli": re.compile(r"\.ortuPaneli\b"),
    "golgeTarifi": re.compile(r"\bgolgeTarifi\("),
    "cukurTarifi": re.compile(r"\bcukurTarifi\("),
}


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        return f.read()


def main():
    dosyalar = [p for p in izlenen_dosyalar("src/sk/*.ts", "src/sk/*.tsx")
                if "/__tests__/" not in p and not p.startswith(HARIC)]
    if not dosyalar:
        bitir(KIRMIZI, f"{AD}: src/sk dosyası okunamadı")
    hata = []
    bulunan = []
    cagri = {k: 0 for k in CAGRI}
    for p in dosyalar:
        metin = oku(p)
        for k, d in CAGRI.items():
            cagri[k] += len(d.findall(metin))
        for no, satir in enumerate(metin.splitlines(), 1):
            if satir.lstrip().startswith(("//", "*", "/*")):
                continue
            # Satır içi yorum kod değildir (`/* eskiden rgba(0,0,0,.4) */` · ` // …`; `https://` dokunulmaz).
            satir = YORUM_SONU.sub("", YORUM_ICI.sub("", satir))
            for ad, d in DESEN:
                for m in d.finditer(satir):
                    bulunan.append((p, ad, no, m))
    izinli = {(p, ad): adet for p, ad, adet, _ in SIYAH_KALIR}
    sayim = {}
    for p, ad, no, m in bulunan:
        sayim[(p, ad)] = sayim.get((p, ad), 0) + 1
        if (p, ad) not in izinli:
            hata.append(f"S1 {p}:{no} sabit siyah ({ad}) — X127 rolü (örtü · çukur · gölge · kazıma) ya da SİYAH_KALIR")
        elif ad == "rgba" and float(m.group(1)) < PERDE_ESIK:
            hata.append(f"S2 {p}:{no} perde α {m.group(1)} < {PERDE_ESIK} — perde değil, örtü rolü")
    for (p, ad), adet in izinli.items():
        if sayim.get((p, ad), 0) != adet:
            hata.append(f"S1 {p} ({ad}): {sayim.get((p, ad), 0)} sabit siyah, SİYAH_KALIR {adet} der — yeni siyah rol alır, kalkanı listeden düş")
    roller = oku(ROLLER)
    for ad, d in ROL_TANIMI:
        if not re.search(d, roller):
            hata.append(f"R1 {ROLLER}: `{ad}` iOS dalıyla tanımlı değil")
    use = oku(USE_TEMA)
    for parca in USE_TEMA_ROLU:
        if parca not in use:
            hata.append(f"R1 {USE_TEMA}: `{parca}` yok")
    for k, en_az in CAGRI_EN_AZ.items():
        if cagri[k] < en_az:
            hata.append(f"R2 `{k}` çağrısı {cagri[k]} < {en_az} — taşınan bir yer sabite döndü")
    if hata:
        for h in hata:
            print(f"  {h}")
        bitir(KIRMIZI, f"{AD}: {len(hata)} ihlal")
    ozet = " · ".join(f"{k} {v}" for k, v in cagri.items())
    bitir(YESIL, f"{AD}: sabit siyah {len(bulunan)} (hepsi SİYAH_KALIR) · rol çağrısı {ozet}")


if __name__ == "__main__":
    main()
