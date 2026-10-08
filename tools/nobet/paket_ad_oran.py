#!/usr/bin/env python3
"""PACKS adı + oran etiketi i18n'den · forge reddi ve Legend gerekçesi sunucudan (RN Blok 120).

Server Blok 113 (`sk-tr-paket-forge` b59befa4) eşi: DERSLER KARAR 82 (paket adı bir tanımdır, TR'de çevrilir;
istemci `paket:ad.<id>` + `paket:oran.<paket>.<oran>` okur, `GET /sk/packs` `name`/`label` EN kod adı kalır) ·
KARAR 83 (Quantum Reforge `NO_*` ret cümlesinin tek kaynağı Server `engelMetni`; istemci kopya tutmaz) ·
KARAR 84 (Legend devir gerekçesi `GET /sk/legend` `claim.reasonText {en, tr}`). iOS eşi Blok 117
`sk_paket_ad_oran_guard` (A1–A2 · O1–O2 · D1–D2 · F1). Ölçülen (dosya + kural adı; değer basılmaz):

  A1 AD — paket kartı başlığı, onay penceresinin ilk satırı ve sandık başlığı `paketAdi(…)`; paket
     klasörünün ürün dosyalarında `paket.name` okuması yalnız `dil.ts` yedeğinde.
  A2 AD ANAHTARI — `paketAdi` scroll · cosmetic → `sk.paket.ad.<id>`, tanınmayan kimlik → DTO `name`.
  O1 ORAN — `SkOranTablosu` satır metni ve erişilebilirlik etiketi `oranEtiketi(paketId, o)`; `o.label`
     yalnız `dil.ts` yedeğinde.
  O2 ORAN ANAHTARI — `oranEtiketi` → `sk.paket.oran.<paket>.<oran>`, yedek `label`.
  D1 DİL = SERVER — `src/sk/paket/dil/{en,tr}.json` `sk.paket.ad.*` (2) + `sk.paket.oran.*` (9) = Server ref
     `src/content/sk/i18n/{en,tr}/paket.json` `ad.*` + `oran.*` bayt bayt; tabloda fazla ad/oran anahtarı 0.
  D2 TR'DE EN PAKET ADI 0 — TR tablo değerlerinde "Scroll Pack" · "Cosmetic Pack" yok (KARAR 82 c).
  F1 FORGE REDDİ — RN ürün kodunda Server `engelMetni` NO_* cümlelerinin (EN+TR, ref'ten okunur) ve web/eski
     katalog kopyalarının ("switch Boost off" · "ranking rewards at the cutoff") kopyası 0; forge'a özgü kodu
     (`NO_COPY_SCROLL` · `NO_BOOST_SCROLL`) ya da `/sk/forge` ucunu okuyan bir RN yüzeyi doğarsa `blockerText`
     okur (yoksa 🔴). `NO_GOLD`/`NO_FUNDS` terminal ve uyanışın kendi ret kodlarıdır, sayılmaz.
  L1 LEGEND GEREKÇESİ — RN ürün kodunda Server `efsane.service › SEBEP/KAYNAKSIZ` TR cümlelerinin kopyası 0;
     `/sk/legend` okuyan bir RN yüzeyi doğarsa `reasonText` okur (yoksa 🔴).

F1/L1'de tüketici sayısı ayrıca basılır: 0 ise "yüzey yok (ölçüldü)" — iki kural geleceğin kapısıdır.
Kaynak: `git -C <SK_PAKET_SERVER_KOK|../Server> show <SK_PAKET_SERVER_REF|b59befa4>:…`; okunamazsa ⚪.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, izlenen_dosyalar  # noqa: E402

AD = "paket_ad_oran"
MASA = os.path.dirname(KOK)
SRV_KOK = os.environ.get("SK_PAKET_SERVER_KOK") or os.path.join(MASA, "Server")
SRV_REF = os.environ.get("SK_PAKET_SERVER_REF") or "b59befa4"

DIZIN = "src/sk/paket"
DIL_TS = f"{DIZIN}/dil.ts"
KART = f"{DIZIN}/SkPaketKarti.tsx"
ORAN = f"{DIZIN}/SkOranTablosu.tsx"
KOK_EKRAN = f"{DIZIN}/SkPaketlerKoku.tsx"
ESKI_KOPYALAR = ["switch Boost off", "ranking rewards at the cutoff"]


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        return f.read()


def srv(yol):
    r = subprocess.run(["git", "-C", SRV_KOK, "show", f"{SRV_REF}:{yol}"], capture_output=True, text=True)
    if r.returncode != 0:
        bitir(OLCULEMEDI, f"{AD}: Server {SRV_REF}:{yol} okunamadı — ölçülemedi")
    return r.stdout


def urun_dosyalari():
    return [
        p for p in izlenen_dosyalar("src/*.ts", "src/*.tsx")
        if "__tests__" not in p and "__yardim__" not in p and not p.endswith(".d.ts")
    ]


def main():
    hatalar = []
    dil_ts = oku(DIL_TS)
    kart = oku(KART)
    oran = oku(ORAN)
    kok = oku(KOK_EKRAN)

    # A1 — ad okuması
    if not re.search(r"kartBasligi[^>]*>\{paketAdi\(paket\)\}", kart):
        hatalar.append(f"A1 {KART}: kart başlığı paketAdi(paket) değil")
    if not re.search(r"const satirlar = \[paketAdi\(i\.paket\)\]", kok):
        hatalar.append(f"A1 {KOK_EKRAN}: onay penceresi ilk satırı paketAdi değil")
    if len(re.findall(r"paketAdi\(a\.istek\.paket\)", kok)) < 2:
        hatalar.append(f"A1 {KOK_EKRAN}: sandık başlığı (iki dal) paketAdi değil")
    for p in izlenen_dosyalar(f"{DIZIN}/*.ts", f"{DIZIN}/*.tsx"):
        if p == DIL_TS or "__tests__" in p:
            continue
        for i, satir in enumerate(oku(p).splitlines(), 1):
            if re.search(r"\bpaket\.name\b", satir):
                hatalar.append(f"A1 {p}:{i}: paket.name okunuyor (yalnız dil.ts yedeği)")

    # A2 — ad anahtarı
    govde = re.search(r"export const paketAdi = [\s\S]*?\n};", dil_ts)
    if not govde:
        hatalar.append(f"A2 {DIL_TS}: paketAdi yok")
    else:
        g = govde.group(0)
        for pid in ("scroll", "cosmetic"):
            if not re.search(rf"case '{pid}':\s*return paketT\('sk\.paket\.ad\.{pid}', paket\.name\)", g):
                hatalar.append(f"A2 {DIL_TS}: {pid} → sk.paket.ad.{pid} (yedek name) değil")
        if not re.search(r"default:\s*return paket\.name", g):
            hatalar.append(f"A2 {DIL_TS}: tanınmayan kimlik name'e düşmüyor")

    # O1 — oran okuması
    if len(re.findall(r"oranEtiketi\(paketId, o\)", oran)) < 2:
        hatalar.append(f"O1 {ORAN}: satır metni + a11y oranEtiketi(paketId, o) değil")
    for p in izlenen_dosyalar(f"{DIZIN}/*.ts", f"{DIZIN}/*.tsx"):
        if p == DIL_TS or "__tests__" in p:
            continue
        for i, satir in enumerate(oku(p).splitlines(), 1):
            if re.search(r"\bo\.label\b|\boran\.label\b", satir):
                hatalar.append(f"O1 {p}:{i}: oran label'ı doğrudan okunuyor")

    # O2 — oran anahtarı
    if not re.search(
        r"export const oranEtiketi = \(paketId: string, oran: \{ id: string; label: string \}\): string =>\s*"
        r"paketT\(`sk\.paket\.oran\.\$\{paketId\}\.\$\{oran\.id\}`, oran\.label\);",
        dil_ts,
    ):
        hatalar.append(f"O2 {DIL_TS}: oranEtiketi sk.paket.oran.<paket>.<oran> (yedek label) değil")

    # D1 — dil = Server
    for dil in ("en", "tr"):
        server = json.loads(srv(f"src/content/sk/i18n/{dil}/paket.json"))
        beklenen = {f"sk.paket.{k}": v for k, v in server.items() if k.startswith(("ad.", "oran."))}
        if len(beklenen) != 11:
            hatalar.append(f"D1 Server {SRV_REF} {dil}: ad+oran anahtarı {len(beklenen)} ≠ 11")
        tablo = json.loads(oku(f"{DIZIN}/dil/{dil}.json"))
        olan = {k: v for k, v in tablo.items() if k.startswith(("sk.paket.ad.", "sk.paket.oran."))}
        eksik = sorted(k for k in beklenen if k not in olan)
        farkli = sorted(k for k in beklenen if k in olan and olan[k] != beklenen[k])
        fazla = sorted(k for k in olan if k not in beklenen)
        for ad, liste in (("eksik", eksik), ("Server'dan farklı", farkli), ("fazla", fazla)):
            if liste:
                hatalar.append(f"D1 dil/{dil}.json: {len(liste)} ad/oran anahtarı {ad}: {', '.join(liste)}")

    # D2 — TR'de EN paket adı 0
    tr = json.loads(oku(f"{DIZIN}/dil/tr.json"))
    for k, v in tr.items():
        if re.search(r"(Scroll|Cosmetic) Pack", v):
            hatalar.append(f"D2 dil/tr.json {k}: TR değerde EN paket adı")

    # F1 / L1 — sunucu cümlesinin kopyası 0; tüketici doğarsa sunucu alanını okur
    engel = srv("src/features/sk-forge/engel.rules.ts")
    efsane = srv("src/features/sk-efsane/efsane.service.ts")
    forge_cumleleri = re.findall(r"case 'NO_(?:COPY|BOOST)_SCROLL':\s*return \{ en: '([^']+)', tr: '([^']+)' \}", engel)
    if len(forge_cumleleri) != 2:
        bitir(OLCULEMEDI, f"{AD}: Server {SRV_REF} engelMetni NO_COPY/NO_BOOST cümlesi bulunamadı — ölçülemedi")
    forge_kopya = [c for ikili in forge_cumleleri for c in ikili] + ESKI_KOPYALAR
    efsane_tr = re.findall(r"tr: '([^'$`]+)'", efsane[efsane.find("const SEBEP"):efsane.find("export function sebepMetni")])
    if len(efsane_tr) < 5:
        bitir(OLCULEMEDI, f"{AD}: Server {SRV_REF} efsane SEBEP/KAYNAKSIZ TR cümlesi bulunamadı — ölçülemedi")

    forge_tuketici, legend_tuketici = [], []
    for p in urun_dosyalari():
        metin = oku(p)
        for c in forge_kopya:
            if c in metin:
                hatalar.append(f"F1 {p}: forge ret cümlesinin kopyası")
        for c in efsane_tr:
            if c in metin:
                hatalar.append(f"L1 {p}: Legend gerekçesinin kopyası")
        if re.search(r"'NO_(COPY|BOOST)_SCROLL'|['\"`]/sk/forge", metin):
            forge_tuketici.append(p)
            if "blockerText" not in metin:
                hatalar.append(f"F1 {p}: NO_* okuyor ama blockerText okumuyor")
        if re.search(r"['\"`]/sk/legend", metin):
            legend_tuketici.append(p)
            if "reasonText" not in metin:
                hatalar.append(f"L1 {p}: /sk/legend okuyor ama reasonText okumuyor")

    if hatalar:
        for h in hatalar:
            print(f"   {h}")
        bitir(KIRMIZI, f"{AD}: {len(hatalar)} ihlal")
    yuzey = lambda n: f"{n} tüketici" if n else "yüzey yok (ölçüldü)"
    bitir(
        YESIL,
        f"{AD}: ad 2 · oran 9 = Server {SRV_REF} (EN+TR) · kart/onay/sandık/oran anahtardan · "
        f"forge reddi {yuzey(len(forge_tuketici))} · Legend gerekçesi {yuzey(len(legend_tuketici))} · kopya 0",
    )


if __name__ == "__main__":
    main()
