#!/usr/bin/env python3
"""TR "tahta" rolüne göre (DERSLER KARAR 59 n + o) — sk-rn-tr-pano, 2026-10-08.

Server `tests/sk/tr-pano.test.ts` (Blok 71, c5edca1b) RN eşi. Rol kuralı:
  · görev panosu / Daily Challenge "board" (sıralama yok)  → **pano**
  · leaderboard / sıralama "board"                          → **tablo**
  · scoreboard → skor tablosu · order book → emir defteri
  · oyun alanı (Clash, Merge Fall, BTC Fall)                → **tahta KALIR** (istisna, adıyla)
EN ve anahtar/kod adı dokunulmaz (59 o).

  T1 — izlenen her TR değerinde (src/**/tr.json · src/**/icerik-tr/*.json ·
       src/**/*.tr.json) ve kaynak dizelerinde (src .ts/.tsx, testler hariç,
       boşluk taşıyan dize literalleri) "tahta" sözü 0; istisna yalnız
       ISTISNA tablosu (oyun alanı).
  T2 — rol çapaları: her düzeltilen değer doğru rol sözünü taşır (silinerek
       yeşil olunmaz); pano rolünde "tablo", tablo rolünde "pano" yok.
  T3 — istisna canlı: her istisna anahtarı tabloda var ve hâlâ "tahta" der
       (ölü istisna 🔴); istisnanın EN'i "board" der.
  T4 — vakum: en az EN_AZ_DEGER TR değeri + EN_AZ_LITERAL kaynak dosyası.
  T5 — TR değerde "Leaderboard" 0 (59 n; liderlik tablosu / tablo).

Dedektör her koşuda kendini sınar (Türkçe büyük/küçük harf). Değer basılmaz:
yalnız dosya · anahtar · kural.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, KIRMIZI, OLCULEMEDI, YESIL, bitir, izlenen_dosyalar  # noqa: E402

EN_AZ_DEGER, EN_AZ_LITERAL = 4800, 1000  # 2026-10-08 ölçümü: 4 942 TR değeri · 1 047 kaynak dosyası

LONCA = "src/sk/ekranlar/lonca/dil/tr.json"
SEFER = "src/sk/ekranlar/sefer/dil/tr.json"
DEFTER = "src/sk/ekranlar/defterler/dil/tr.json"
ILERLEME = "src/sk/ekranlar/ilerleme/dil/tr.json"
TERMINAL = "src/sk/terminal/dil/tr.json"
LOCALES = "src/localization/locales/tr.json"
KABUK = "src/sk/kabuk/dil/tr.json"

# Oyun alanı "tahta" — 59 n: Clash maç tahtası. EN "board" = oyun alanı.
ISTISNA = {
    (LONCA, "clash.match.loading"): "59 n oyun alanı (Clash)",
    (LONCA, "clash.result.decided"): "59 n oyun alanı (Clash)",
}

PANO, TABLO, SKOR, DEFTER_ROL = "pano", "tablo", "skor tablosu", "emir defteri"
ROL = {
    # görev panosu / Daily Challenge (sıralama yok) → pano
    (ILERLEME, "daily.ch.subtitle"): PANO,
    (LOCALES, "quest.strip.empty.body"): PANO,
    (SEFER, "hunt.drill.empty"): PANO,
    # leaderboard → tablo
    (KABUK, "sk.cekmece.boards"): TABLO,  # 59 n: çekmece BOARDS → TABLOLAR (PANOLAR değil)
    (TERMINAL, "sk.terminal.tahta.bekliyor"): TABLO,
    (TERMINAL, "sk.terminal.tahta.sen"): TABLO,
    (SEFER, "hunt.compass.board"): TABLO,
    (SEFER, "hunt.compass.unranked"): TABLO,
    (SEFER, "hunt.distance.inRange.board"): TABLO,
    (SEFER, "hunt.lean.body"): TABLO,
    (SEFER, "hunt.lean.header"): TABLO,
    (SEFER, "hunt.notify.inRange.board"): TABLO,
    (SEFER, "hunt.slot.board"): TABLO,
    (SEFER, "hunt.slot.board.opens"): TABLO,
    (DEFTER, "kanit.channel.forge"): TABLO,
    (DEFTER, "kanit.cond.seal"): TABLO,
    (DEFTER, "kanit.gate.board"): TABLO,
    (DEFTER, "kanit.rule.seal"): TABLO,
    (DEFTER, "sicil.gate.board"): TABLO,
    (DEFTER, "sicil.rule.rank"): TABLO,
    # scoreboard → skor tablosu · order book → emir defteri
    (DEFTER, "dayLedger.lore"): SKOR,
    (LOCALES, "lastTransaction.timeStatusDesc.open"): DEFTER_ROL,
}
ROL_DESENI = {
    PANO: re.compile(r"\bpano"),
    TABLO: re.compile(r"\btablo"),
    SKOR: re.compile(r"skor tablosu"),
    DEFTER_ROL: re.compile(r"emir defteri"),  # çıplak "defter" yalnız ledger (web SOZLUK)
}
KARSIT = {PANO: re.compile(r"\btablo"), TABLO: re.compile(r"\bpano")}

TAHTA = re.compile(r"tahta")
# Kaynak literali: tek/çift/ters tırnaklı, boşluk taşıyan (cümle) ve "tahta" sözü
# harf ardından gelmeyen (kimlik içi `siralamaTahtasi`, `SKTahtaPaneli` değil).
LITERAL = re.compile(r"""(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1""")
LITERAL_TAHTA = re.compile(r"(?<![A-Za-zçğıöşüÇĞİÖŞÜ])(?:tahta|Tahta|TAHTA)")


def kucuk(s):
    """Türkçe küçük harf: I → ı, İ → i (Python lower() I'yı i yapar)."""
    return s.replace("I", "ı").replace("İ", "i").lower()


def yuru(o, yol, cikti):
    if isinstance(o, str):
        cikti.append((yol, o))
    elif isinstance(o, dict):
        for k, v in o.items():
            yuru(v, f"{yol}.{k}" if yol else k, cikti)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yuru(v, f"{yol}[{i}]", cikti)


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        return json.load(f)


def tr_dosyalari():
    d = set(izlenen_dosyalar("src/**/tr.json", "src/**/icerik-tr/*.json", "src/**/*.tr.json"))
    return sorted(d)


def degerler():
    sonuc = {}
    for d in tr_dosyalari():
        c = []
        yuru(oku(d), "", c)
        for y, v in c:
            sonuc[(d, y)] = v
    return sonuc


def t1(deg):
    return [(d, y, "T1 tahta → pano/tablo") for (d, y), v in deg.items()
            if TAHTA.search(kucuk(v)) and (d, y) not in ISTISNA]


LEADERBOARD = re.compile(r"leader\s*board")


def t5(deg):
    """59 n: TR'de leaderboard anlamında "Leaderboard" 0 → liderlik tablosu / tablo."""
    return [(d, y, "T5 TR Leaderboard → liderlik tablosu") for (d, y), v in deg.items() if LEADERBOARD.search(kucuk(v))]


def literal_isabetleri(dosyalar):
    isabet = []
    for d in dosyalar:
        with open(os.path.join(KOK, d), encoding="utf-8") as f:
            for no, satir in enumerate(f, 1):
                s = satir.lstrip()
                if s.startswith(("//", "*", "/*")):
                    continue
                for m in LITERAL.finditer(satir):
                    icerik = m.group(2)
                    if " " in icerik and LITERAL_TAHTA.search(icerik):
                        isabet.append((d, f"satır {no}", "T1 kaynak dizesinde tahta"))
    return isabet


def t2(deg):
    isabet = []
    for anahtar, rol in ROL.items():
        if anahtar not in deg:
            isabet.append((*anahtar, f"T2 çapa yok ({rol})"))
            continue
        v = kucuk(deg[anahtar])
        if not ROL_DESENI[rol].search(v):
            isabet.append((*anahtar, f"T2 rol sözü yok ({rol})"))
        if rol in KARSIT and KARSIT[rol].search(v):
            isabet.append((*anahtar, f"T2 karşıt rol sözü ({rol} rolünde)"))
    return isabet


def t3(deg):
    isabet = []
    for (d, y), karar in ISTISNA.items():
        if (d, y) not in deg:
            isabet.append((d, y, f"T3 ölü istisna — anahtar yok ({karar})"))
        elif not TAHTA.search(kucuk(deg[(d, y)])):
            isabet.append((d, y, f"T3 ölü istisna — tahta yok, satırı sil ({karar})"))
        en_yol = os.path.join(os.path.dirname(d), "en.json")
        en = {}
        if os.path.exists(os.path.join(KOK, en_yol)):
            c = []
            yuru(oku(en_yol), "", c)
            en = dict(c)
        if "board" not in en.get(y, "").lower():
            isabet.append((d, y, "T3 istisnanın EN'i board demiyor — rol yeniden ölçülmeli"))
    return isabet


def oz_sinama():
    beklenen = [
        (t1({("x", "a"): "TAHTA EĞİMİ"}), 1),
        (t1({("x", "a"): "Tahtada görünmek için"}), 1),
        (t1({("x", "a"): "GÜNLÜK TAHTAYA BAK"}), 1),
        (t1({("x", "a"): "TABLO EĞİMİ"}), 0),
        (t1({LONCA_ORNEK: "Tahta okunuyor…"}), 0),
        (t5({("x", "a"): "🏆 MR LEADERBOARD"}), 1),
        (t5({("x", "a"): "🏆 MR LİDERLİK TABLOSU"}), 0),
        (literal_satir("t('a', 'Tahta yükleniyor…')"), 1),
        (literal_satir("kapi: 'siralamaTahtasi',"), 0),
        (literal_satir("{ bos: 'RN: yok (iOS SKTahtaPaneli)' }"), 0),
        (literal_satir("// yorum 'tahta okunur'"), 0),
    ]
    return [i for i, (r, n) in enumerate(beklenen) if len(r) != n]


LONCA_ORNEK = (LONCA, "clash.match.loading")


def literal_satir(satir):
    s = satir.lstrip()
    if s.startswith(("//", "*", "/*")):
        return []
    return [m for m in LITERAL.finditer(satir) if " " in m.group(2) and LITERAL_TAHTA.search(m.group(2))]


def main():
    bozuk = oz_sinama()
    if bozuk:
        bitir(KIRMIZI, f"tr_pano: dedektör kendi sınavından kaldı (vaka {bozuk})")
    deg = degerler()
    kaynak = [d for d in izlenen_dosyalar("src/**/*.ts", "src/**/*.tsx") if "/__tests__/" not in d]
    if len(deg) < EN_AZ_DEGER or len(kaynak) < EN_AZ_LITERAL:
        bitir(OLCULEMEDI, f"tr_pano: vakum — {len(deg)} TR değeri (en az {EN_AZ_DEGER}) · "
                          f"{len(kaynak)} kaynak dosyası (en az {EN_AZ_LITERAL})")
    isabet = t1(deg) + literal_isabetleri(kaynak) + t2(deg) + t3(deg) + t5(deg)
    for d, y, k in isabet:
        print(f"  {d} · {y} · {k}")
    ozet = (f"{len(tr_dosyalari())} TR dosyası · {len(deg)} değer · {len(kaynak)} kaynak · "
            f"rol çapası {len(ROL)} · oyun alanı istisnası {len(ISTISNA)}")
    if isabet:
        bitir(KIRMIZI, f"tr_pano: {len(isabet)} ihlal (KARAR 59 n) · {ozet}")
    bitir(YESIL, f"tr_pano: tahta yalnız oyun alanında · pano/tablo/skor tablosu/emir defteri çapaları · {ozet}")


if __name__ == "__main__":
    main()
