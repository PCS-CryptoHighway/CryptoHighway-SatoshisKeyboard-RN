#!/usr/bin/env python3
"""BOARDS kökü — şerit tablosu `GET /sk/boards` + kesim kayıtları `GET /sk/cutoff/history` (RN Blok 110).

iOS tur 18 (`sk_serit_tahtasi_guard` T1–T7) + tur 19 (`sk_kesim_kayitlari_guard` K1–K6) eşi; iOS kaynağı
93907ef7 (`IOS-ayna-104`: tur 18 d51ecb3c + tur 19 f86af6d6 + Server Blok 104 i18n aynası). Metin evi Server
Blok 104 (`sk-i18n-boards` 4636f503: `boards` 31 + `kesimKayit` 25, KARAR 81 `onaysiz.tr`). Ölçülen (dosya +
kural adı; değer basılmaz):

  B1 UÇ — servis yalnız üç uca gider: `apiClient.get('/sk/boards', …)` (kulvar `lane` sorgusuyla) ·
     `apiClient.get('/sk/boards/me')` (kökün kapısı, iOS `SKM3KokUcu.boards`) · `apiClient.get('/sk/cutoff/history')`;
     servisin başka ucu 0; ekran · kulvar · dil dosyaları `apiClient`e gitmez. Server ref'inde üç rota var.
  B2 DTO — iOS'un altı yapısının (`SKKulvarOdulDTO` · `SKKulvarSatiriDTO` · `SKKulvarTahtasiDTO` ·
     `SKKesimSatiriDTO` · `SKKesimKaydiDTO` · `SKKesimGecmisiDTO`) her `let` alanı RN tipinde aynı
     zorunlulukla (iOS `T?` ↔ RN `ad?:`), fazla alan yok; Server `BoardSatiri.reward` + `kesimDto` alanları var.
  B3 ÖDÜL YALNIZ SUNUCUDAN — satır ödülü `reward` alanından: KEYS tek biçimleyiciden (`keysMetni`,
     `src/sk/paket/sozlesme.ts`, 4 hane, KARAR 52 i / 79 a); H2O ve gold ikisi 0 ise hücre yok; yerel ödül
     hesabı (harmonik · önizleme · tablo) 0.
  B4 DÜRÜST HÂL — 404 `LANE_NOT_INSTALLED` → kurulmamış · 404 → kapalı · çözülemeyen 200 → okunamadı ·
     RN X47 (iOS `SKKulvarTahtasiServisi.sinifla` · `SKM3KokSiniflama.durum`): adres var + oturum yok, 401 ·
     409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED → hesap · 429 → sınırlı · öteki 4xx → istek reddi ·
     gerisi OFFLINE; sunucunun tablo tutmadığı seçim (Volume · Win rate · ALL TIME) istek atmaz → `tahtaYok`;
     kök kapısı `boards/me` iOS `SKM3KokSiniflama` birebir (oyuncusu olan kulvar → açık, yoksa boş).
  B5 KESİM — sunucunun `summary` alanı OKUNMAZ (yalnız EN); satır kaydın sayılarından seçili dille
     (KEYS · H2O · gold, hepsi 0 → `odulYok`); WINNER RECORDS satırı yalnız son kayıt varken VE iki Craft
     kulvarında; kart tablonun ALTINDA, son 6 kayıt.
  B6 DİL — `src/sk/tahta/dil/{en,tr}.json` = Server ref `boards` + `kesimKayit` (`{{pN}}` → iOS biçimi) =
     iOS ref `Localizable.strings` (56 anahtar × 2; Blok 133: Server 127'nin değiştirdiği 2 TR anahtarda iOS
     ÖNCEKİ Server ref'inin değerini taşıyabilir — `IOS_GECIKME`, iOS yetişince bayat 🔴, `uret.mjs` ile aynı liste); ekranın okuduğu her anahtar tabloda (ortak üç anahtar
     kabuk/terminal tablosundan); TR değerlerinde pano · tahta · kurul · sıralama · leaderboard · şerit 0
     (KARAR 59 n/o: board = tablo).
  B7 YOL + YENİLEME — `skBoards` grup kaydıyla gerçek ekrana açılır (`ekranlar/tahta/rotalar.ts`,
     `kayit.ts`te tek satır); tablo ve kayıtlar 60 sn'de bir, cevap gelmezse döngü durur (hata-durur).
  B8 ELLE METİN 0 — üç ekran dosyasında JSX metin literali yok.

Kaynak: `git -C <SK_TAHTA_IOS_KOK|../IOS> show <SK_TAHTA_IOS_REF|93907ef7>:…` ·
`git -C <SK_TAHTA_SERVER_KOK|../Server> show <SK_TAHTA_SERVER_REF|da66ca27>:…` (Blok 133; önce 4636f503); okunamazsa ⚪ ölçülemedi.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "tahta_serit"
MASA = os.path.dirname(KOK)
IOS_KOK = os.environ.get("SK_TAHTA_IOS_KOK") or os.path.join(MASA, "IOS")
IOS_REF = os.environ.get("SK_TAHTA_IOS_REF") or "25d54998"  # RN ayna 25d54998; önce RN ayna fb49bd8e; önce RN ayna 3581d767; önce RN ayna 099067d8; önce RN X105 4e819da0; önce RN X85 8c4d4126; önce RN X75 5a22c9fd; önce RN X61 ad165ae7 (Onay 106 «Royale maçı» baytı); önce RN Blok 214 2fc7dabd (önce 179 792aa12e · 93907ef7)
SRV_KOK = os.environ.get("SK_TAHTA_SERVER_KOK") or os.path.join(MASA, "Server")
SRV_REF = os.environ.get("SK_TAHTA_SERVER_REF") or "e9c40d31"  # RN ayna 25d54998; önce RN ayna fb49bd8e; önce RN ayna 3581d767; önce RN ayna fd2323ca; önce RN X105 4caf0f17; önce RN X85 4498dfc4; önce RN X75 6a4ea344; önce RN X61 239a4ea7 (Server 438-S f6b6b3d2); önce RN Blok 214 02904ccb (önce 179 220571a1 · da66ca27)

IOS_TAHTA_SERVIS = "CryptoHighway/SK/Servis/SKKulvarTahtasiServisi.swift"
IOS_KESIM_SERVIS = "CryptoHighway/SK/Servis/SKKesimKayitlariServisi.swift"
IOS_DIL = {
    "en": "CryptoHighway/Localization/en.lproj/Localizable.strings",
    "tr": "CryptoHighway/Localization/tr.lproj/Localizable.strings",
}
SRV_ROTA = "src/features/sk-kesim/kesim.route.ts"
SRV_SERVIS = "src/features/sk-kesim/kesim.service.ts"
SRV_DIL = "src/content/sk/i18n/{dil}/{grup}.json"
SRV_GRUPLAR = {"boards": "sk.boards.", "kesimKayit": "sk.kesimKayit."}
# Blok 133: Server 127 iki TR satırını değiştirdi, iOS aynası henüz yok → iOS bu anahtarlarda ÖNCEKİ Server
# ref'inin değerini taşır (başka değer 🔴); iOS yetişince istisna bayat 🔴. Liste `dil/uret.mjs` IOS_GECIKME ile aynı olmalı.
IOS_GECIKME_ONCEKI = "4636f503"
IOS_GECIKME_TR = []  # RN Blok 179: iOS 185 iki satıra yetişti (önce kulvar.play · sirada)

DIZIN = "src/sk/tahta"
TIPLER = f"{DIZIN}/tipler.ts"
SERVIS = f"{DIZIN}/servis.ts"
KULVAR = f"{DIZIN}/kulvar.ts"
DIL_TS = f"{DIZIN}/dil.ts"
DIL_URET = f"{DIZIN}/dil/uret.mjs"
KOK_EKRAN = f"{DIZIN}/SkBoardsKoku.tsx"
TAHTA_EKRAN = f"{DIZIN}/SkKulvarTahtasi.tsx"
KART_EKRAN = f"{DIZIN}/SkKesimKayitlari.tsx"
ROTALAR = "src/sk/ekranlar/tahta/rotalar.ts"
KAYIT = "src/sk/ekranlar/kayit.ts"

# iOS yapısı → RN tipi (alan adları iOS'unkiyle aynı; tip adı Türkçe).
YAPILAR = {
    IOS_TAHTA_SERVIS: {
        "SKKulvarOdulDTO": "TahtaOdulu",
        "SKKulvarSatiriDTO": "TahtaSatiri",
        "SKKulvarTahtasiDTO": "KulvarTahtasi",
    },
    IOS_KESIM_SERVIS: {
        "SKKesimSatiriDTO": "KesimSatiri",
        "SKKesimKaydiDTO": "KesimKaydi",
        "SKKesimGecmisiDTO": "KesimGecmisi",
    },
}
# Ekranın tablo dışından okuduğu ortak anahtarlar (kabuk `skT` · terminal `tT`).
ORTAK_ANAHTAR = {
    "sk.m3.durum.soruluyor", "sk.m3.durum.offline", "sk.m3.durum.kapali", "sk.m3.durum.bos", "sk.m3.durum.acik",
    "sk.m3.durum.istekReddi", "sk.m3.durum.sinirli",  # X47: iOS `SKM3KokDurumu` ret / sınırlı satırları (kabuk tablosu)
    "sk.cekmece.boards", "sk.terminal.kulvar.kesim",
}
# KARAR 59 (n)/(o): board = tablo; iOS T5/K5 TR yasakları.
YASAK_TR = ["pano", "tahta", "kurul", "sıralama", "leaderboard", "şerit"]

YORUM = re.compile(r"^\s*(//|\*|/\*)")


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def kod(metin):
    """Yorum satırlarını boşaltır; satır sonu `// …` yorumlarını da siler."""
    out = []
    for s in (metin or "").split("\n"):
        if YORUM.match(s):
            out.append("")
            continue
        out.append(re.sub(r"\s//\s.*$", "", s))
    return "\n".join(out)


def goster(kok, ref, yol, ne):
    r = subprocess.run(["git", "-C", kok, "show", f"{ref}:{yol}"], capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout:
        bitir(OLCULEMEDI, f"{AD}: {ne} {ref}:{yol} okunamadı ({kok})")
    return r.stdout


def ios_strings(dil):
    tablo = {}
    for m in re.finditer(r'^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', goster(IOS_KOK, IOS_REF, IOS_DIL[dil], "iOS"), re.M):
        tablo[m.group(1)] = m.group(2).replace('\\"', '"').replace("\\n", "\n")
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    c = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{cogul_yolu(IOS_DIL[dil])}"], capture_output=True)
    sozluk = c.stdout if c.returncode == 0 else b""
    tablo.update(cogul_metinleri(sozluk))
    # RN Blok 179 ← iOS 178: stringsdict varyantları `K#one` · `K#other` (Server `K_one` · `K_other`).
    for kategori in ("one", "other"):
        tablo.update({f"{k}#{kategori}": v for k, v in cogul_metinleri(sozluk, kategori=kategori).items()})
    return tablo


def sunucu_satirlari(onek, json_):
    """Server i18next çoğulu `K_one` · `K_other` → `K` (= other) + `K#one` · `K#other`; `uret.mjs` ile aynı kural."""
    t = {}
    for k, v in json_.items():
        m = re.match(r"^(.+)_(one|other)$", k)
        if not m:
            t[onek + k] = ios_bicimi(v)
            continue
        t[f"{onek}{m.group(1)}#{m.group(2)}"] = ios_bicimi(v)
        if m.group(2) == "other":
            t[onek + m.group(1)] = ios_bicimi(v)
    return t


def tek_konum(s):
    """iOS çoğul açılımı tek yer tutucuyu `%1$@` yazar; tek konumlu metinde `%@` ile eş (`uret.mjs › tekKonum`)."""
    return s.replace("%1$", "%") if isinstance(s, str) and not re.search(r"%[2-9]\$", s) else s


def ios_bicimi(deger):
    """Server `{{pN}}` → iOS `%@` (tek yer tutucu) / `%N$@` (birden çok) — iOS `ayna.py --i18n` kuralı."""
    yerler = re.findall(r"\{\{p(\d+)\}\}", deger)
    if len(set(yerler)) <= 1:
        return re.sub(r"\{\{p\d+\}\}", "%@", deger)
    return re.sub(r"\{\{p(\d+)\}\}", lambda m: f"%{m.group(1)}$@", deger)


kirmizi = []


def kural(kosul, ad, yol):
    if not kosul:
        kirmizi.append(f"{yol}: {ad}")


# ── Kaynaklar (çapalar) ─────────────────────────────────────────────────
i_tahta = goster(IOS_KOK, IOS_REF, IOS_TAHTA_SERVIS, "iOS")
i_kesim = goster(IOS_KOK, IOS_REF, IOS_KESIM_SERVIS, "iOS")
for parca, ad in (
    ('SKM3Istemci.al("/sk/boards", sorgu: sorgu, client: client)', "iOS-boards"),
    ('backendCode == "LANE_NOT_INSTALLED"', "iOS-kurulmamis"),
    ("if r.key > 0 { return SKKeysBicim.metin(r.key, dil: dil) }", "iOS-odul-keys"),
):
    if parca not in i_tahta:
        bitir(OLCULEMEDI, f"{AD}: iOS çapası kayboldu ({ad}) — {IOS_TAHTA_SERVIS} yeniden ölç")
if 'SKM3Istemci.al("/sk/cutoff/history", client: client)' not in i_kesim:
    bitir(OLCULEMEDI, f"{AD}: iOS çapası kayboldu (iOS-history) — {IOS_KESIM_SERVIS} yeniden ölç")
s_rota = goster(SRV_KOK, SRV_REF, SRV_ROTA, "Server")
s_servis = goster(SRV_KOK, SRV_REF, SRV_SERVIS, "Server")

ios_alan = {}
for yol, kaynak in ((IOS_TAHTA_SERVIS, i_tahta), (IOS_KESIM_SERVIS, i_kesim)):
    for m in re.finditer(r"^struct (\w+): Decodable[^{]*\{\n([\s\S]*?)^\}", kaynak, re.M):
        ios_alan[m.group(1)] = {a.group(1): bool(a.group(3)) for a in re.finditer(r"^    let (\w+): ([\w\[\]]+)(\?)?", m.group(2), re.M)}
for yapilar in YAPILAR.values():
    for y in yapilar:
        if not ios_alan.get(y):
            bitir(OLCULEMEDI, f"{AD}: iOS yapısı {y} okunamadı")

# ── RN ───────────────────────────────────────────────────────────────────
metinler = {y: oku(y) for y in (TIPLER, SERVIS, KULVAR, DIL_TS, DIL_URET, KOK_EKRAN, TAHTA_EKRAN, KART_EKRAN, ROTALAR)}
for yol, metin in metinler.items():
    kural(metin is not None, "dosya-yok", yol)
tp, sv, kv = kod(metinler[TIPLER]), kod(metinler[SERVIS]), kod(metinler[KULVAR])
ke, te, ka = kod(metinler[KOK_EKRAN]), kod(metinler[TAHTA_EKRAN]), kod(metinler[KART_EKRAN])
dl = kod(metinler[DIL_TS])
tum_src = "\n".join(kod(m) for m in metinler.values() if m)

# B1 — uçlar
kural(re.search(r"apiClient\.get(?:<\w+>)?\('/sk/boards', \{ params: \{ lane \} \}\)", sv) or
      re.search(r"apiClient\.get(?:<\w+>)?\('/sk/boards', lane \? \{ params: \{ lane \} \} : undefined\)", sv), "B1-boards-lane", SERVIS)
kural(re.search(r"apiClient\.get(?:<\w+>)?\('/sk/boards/me'\)", sv), "B1-boards-me", SERVIS)
kural(re.search(r"apiClient\.get(?:<\w+>)?\('/sk/cutoff/history'\)", sv), "B1-cutoff-history", SERVIS)
kural(len(re.findall(r"apiClient\.\w+(?:<\w+>)?\(", sv)) == 3, "B1-baska-uc", SERVIS)
for yol, m in ((KULVAR, kv), (DIL_TS, dl), (KOK_EKRAN, ke), (TAHTA_EKRAN, te), (KART_EKRAN, ka), (TIPLER, tp)):
    kural("apiClient" not in m, "B1-dogrudan-istek", yol)
for rota in ("'/boards'", "'/boards/me'", "'/cutoff/history'"):
    kural(f"router.get({rota}" in s_rota, f"B1-server-rota-{rota}", SRV_ROTA)

# B2 — DTO
for ios_yol, yapilar in YAPILAR.items():
    for iy, rn in yapilar.items():
        tip = re.search(r"export type " + rn + r" = \{([\s\S]*?)\n\};", tp)
        if not tip:
            kural(False, f"B2-tip-{rn}", TIPLER)
            continue
        for alan, ops in ios_alan[iy].items():
            kural(re.search(r"^\s*" + alan + (r"\?:" if ops else r":"), tip.group(1), re.M), f"B2-{rn}.{alan}{'?' if ops else ''}", TIPLER)
        kural(len(re.findall(r"^\s*\w+\??:", tip.group(1), re.M)) == len(ios_alan[iy]), f"B2-{rn}-fazla-alan", TIPLER)
for coz in ("kulvarTahtasiCoz", "kesimGecmisiCoz", "kokKapisiCoz"):
    kural(re.search(r"export const " + coz + r"\b", tp), f"B2-cozumleyici-{coz}", TIPLER)
kural("reward: { key: number; h2o: number; gold: number }" in s_servis, "B2-server-reward", SRV_SERVIS)
for alan in ("totalKeyUnits:", "h2o:", "goldPaid:", "lines:", "windowStart:", "cutoffAt:"):
    kural(alan in s_servis, f"B2-server-kesimDto-{alan[:-1]}", SRV_SERVIS)

# B3 — ödül yalnız sunucudan
kural(re.search(r"import \{[^}]*\bkeysMetni\b[^}]*\} from '\.\./paket/sozlesme';", kv), "B3-tek-keys-bicimleyici", KULVAR)
odul = re.search(r"export const odulMetni = \(([\s\S]*?)\n\};", kv)
kural(odul and re.search(r"if \(!r\) return null;\s*if \(r\.key > 0\) return keysMetni\(r\.key, dil\);\s*if \(!\(r\.h2o > 0 \|\| r\.gold > 0\)\) return null;", odul.group(1)),
      "B3-odul-sirasi", KULVAR)
kural(odul and "tahtaTf('sk.boards.odul.h2oGold'" in odul.group(1), "B3-odul-h2oGold", KULVAR)
for yasak in ("harmonik", "kulvarOnizleme", "odulTablosu", "toFixed(", "KEY_PER_KEYS"):
    for yol, m in ((KULVAR, kv), (TAHTA_EKRAN, te), (KART_EKRAN, ka)):
        kural(yasak not in m, f"B3-yerel-odul-{yasak}", yol)
kural(re.search(r"odulMetni\(satir\.reward, dil\)", te), "B3-hucre-reward", TAHTA_EKRAN)

# B4 — dürüst hâller
sinif = re.search(r"export const tahtaSinifla = \(([\s\S]*?)\n\};", sv)
kural(sinif and re.search(r"durum === 404 && h\?\.code === 'LANE_NOT_INSTALLED'\) return 'kurulmamis';\s*return kesimSinifla\(e\);", sinif.group(1)), "B4-404-sira", SERVIS)
# X47 — iOS sırası kesim + kök sınıflamasında: 404 kapalı → hesap → 429 sınırlı → öteki 4xx ret → OFFLINE.
kural(re.search(r"export const kesimSinifla = [\s\S]*?if \(durum === 404\) return 'kapali';\s*if \(hesapIster\(e\)\) return 'hesap';\s*"
                r"if \(durum === 429\) return 'sinirli';[\s\S]*?durum >= 400 && durum <= 499\) return 'istekReddi';\s*return 'offline';", sv),
      "B4-x47-sira", SERVIS)
kural(re.search(r"h\?\.status === 401 \|\| \(h\?\.status === 409 && h\.code === 'ACCOUNT_REQUIRED'\) \|\| "
                r"\(h\?\.status === 403 && h\.code === 'ACCOUNT_LINK_REQUIRED'\)", sv), "B4-x47-hesapIster", SERVIS)
kural(re.search(r"if \(!baglanabilir\(\)\) return oturumsuz\(\) \? \{ tur: 'oturumsuz' \} : \{ tur: 'hata', hata: undefined \};", sv)
      and len(re.findall(r"if \(c\.tur === 'oturumsuz'\) return (?:\{ tur: )?'hesap'", sv)) == 3, "B4-x47-oturumsuz", SERVIS)
kural(len(re.findall(r"veri === undefined \? \{ tur: 'okunamadi' \}", sv)) == 2, "B4-okunamadi", SERVIS)
kural(re.search(r"export const kesimSinifla = \(([\s\S]*?)if \(durum === 404\) return 'kapali';", sv), "B4-kesim-404", SERVIS)
sunucu = re.search(r"export const sunucuKulvari = \(([\s\S]*?)\n\};", kv)
kural(sunucu and re.search(r"case 'volume':\s*case 'winRate':\s*return null;", sunucu.group(1)) and re.search(r"case 'tumZamanlar':\s*return null;", sunucu.group(1)),
      "B4-tahtaYok-kulvar", KULVAR)
kural(re.search(r"lane === null[\s\S]{0,120}?'tahtaYok'", te), "B4-tahtaYok-istek-yok", TAHTA_EKRAN)
kural(re.search(r"\.some\(\s*\(?l\)? => [^\n]*players[^\n]*> 0", tp), "B4-kok-kayitVar", TIPLER)

# B5 — kesim
kural(not re.search(r"\.summary\b|summary:", tum_src), "B5-summary-okunmaz", DIZIN)
satir = re.search(r"export const kesimSatiri = \(([\s\S]*?)\n\};", kv)
kural(satir and re.search(r"keyUnits > 0[\s\S]{0,120}?keysMetni\(", satir.group(1))
      and "sk.kesimKayit.h2oArti" in satir.group(1) and "sk.kesimKayit.goldArti" in satir.group(1)
      and "sk.kesimKayit.odulYok" in satir.group(1), "B5-satir-sayilardan", KULVAR)
kural(re.search(r"const donemli = kulvar \? kulvarDonemli\(kulvar\) : false;", te) and re.search(r"kayitlar=\{sonKayitVar && donemli\}", te)
      and re.search(r"export const kulvarDonemli = \(k: TahtaKulvari\): boolean => k === 'tradeAvg' \|\| k === 'account';", kv), "B5-kayitlar-kosulu", TAHTA_EKRAN)
kural(re.search(r"<SkKulvarTahtasi[\s\S]{0,200}?/>[\s\S]{0,200}?<SkKesimKayitlari", ke), "B5-kart-tablonun-altinda", KOK_EKRAN)
kural(re.search(r"kayitlar\.slice\(0, 6\)", ka), "B5-son-6", KART_EKRAN)

# B6 — dil
anahtarlar = {}
for dil in ("en", "tr"):
    j = oku(f"{DIZIN}/dil/{dil}.json")
    tablo = json.loads(j) if j else {}
    ist = ios_strings(dil)
    beklenen = {}
    for grup, onek in SRV_GRUPLAR.items():
        beklenen.update(sunucu_satirlari(onek, json.loads(goster(SRV_KOK, SRV_REF, SRV_DIL.format(dil=dil, grup=grup), "Server"))))
    # 56 düz anahtar + Blok 179 çoğulu `sk.boards.puan` (#one · #other).
    kural(len([k for k in beklenen if "#" not in k]) == 56 and len([k for k in beklenen if "#" in k]) == 2, f"B6-{dil}-server-56", SRV_DIL.format(dil=dil, grup="*"))
    gecikme = IOS_GECIKME_TR if dil == "tr" else []
    onceki = {}
    for grup, onek in SRV_GRUPLAR.items():
        if gecikme:
            onceki.update(sunucu_satirlari(onek, json.loads(goster(SRV_KOK, IOS_GECIKME_ONCEKI, SRV_DIL.format(dil=dil, grup=grup), "Server"))))
    kural(sorted(tablo) == sorted(beklenen), f"B6-{dil}-anahtar-kumesi", f"{DIZIN}/dil/{dil}.json")
    for k, v in beklenen.items():
        kural(tablo.get(k) == v, f"B6-{dil}-{k}-server", f"{DIZIN}/dil/{dil}.json")
        kural(tek_konum(ist.get(k)) == tek_konum(v) or (k in gecikme and ist.get(k) == onceki.get(k)), f"B6-{dil}-{k}-iOS", IOS_DIL[dil])
    for k in gecikme:
        kural(k in beklenen and ist.get(k) != beklenen[k], f"B6-{dil}-{k}-iOS-gecikmesi-bayat", IOS_DIL[dil])
    anahtarlar[dil] = tablo
    if dil == "tr":
        for k, v in tablo.items():
            for yasak in YASAK_TR:
                kural(yasak not in v.replace("I", "ı").replace("İ", "i").lower(), f"B6-tr-yasak-{k}", f"{DIZIN}/dil/tr.json")
m_gec = re.search(r"IOS_GECIKME = \{ onceki: '(\w+)', tr: \[([^\]]*)\] \}", metinler[DIL_URET])
kural(m_gec and m_gec.group(1) == IOS_GECIKME_ONCEKI and re.findall(r"'([\w.]+)'", m_gec.group(2)) == IOS_GECIKME_TR,
      "B6-gecikme-listesi-uret-ile-ayni", DIL_URET)
okunan = set(re.findall(r"\btahta(?:Tf?|CogulTf)\('([\w.]+)'", tum_src)) | set(re.findall(r"\b(?:skT|tT)\('([\w.]+)'", tum_src))
for k in sorted(okunan):
    kural(k in anahtarlar.get("en", {}) or k in ORTAK_ANAHTAR, f"B6-okunan-{k}", DIZIN)
kural(len(okunan) >= 50, "B6-vakum", DIZIN)

# B7 — yol + yenileme
kural(re.search(r"skBoards: \{ rota: TAHTA_ROTALARI\.skBoards \}", kod(metinler[ROTALAR])), "B7-yol", ROTALAR)
kural(re.search(r"import \{ rotalar as tahta \} from '\./tahta/rotalar';", kod(oku(KAYIT))) and re.search(r"^\s*tahta,", kod(oku(KAYIT)), re.M), "B7-kayit-satiri", KAYIT)
kural(re.search(r"kokKapisiOku\(\)", ke), "B7-kok-kapisi", KOK_EKRAN)
for yol, m in ((TAHTA_EKRAN, te), (KOK_EKRAN, ke)):
    kural("YENILEME_MS" in m, "B7-60sn", yol)
kural(re.search(r"export const YENILEME_MS = 60_000;", kv), "B7-60sn-tanim", KULVAR)
kural(re.search(r"if \(yeni\.tur !== 'tahta'\) return;", te), "B7-hata-durur-tahta", TAHTA_EKRAN)
kural(re.search(r"if \(yeni\.tur !== 'kayitlar'\) return;", ke), "B7-hata-durur-kesim", KOK_EKRAN)

# B8 — elle metin
for yol, m in ((KOK_EKRAN, ke), (TAHTA_EKRAN, te), (KART_EKRAN, ka)):
    kural(not re.search(r"(?<![=\-])>\s*[A-Za-zÇĞİÖŞÜçğıöşü][^<{};=]*</", m), "B8-jsx-metin", yol)

if kirmizi:
    print("\n".join(f"   {k}" for k in kirmizi))
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} kural kırmızı (iOS {IOS_REF} · Server {SRV_REF})")
bitir(YESIL, f"{AD}: BOARDS kökü iOS {IOS_REF} · Server {SRV_REF} birebir (3 uç · DTO 6 yapı · ödül sunucudan · "
             f"dürüst hâller · kesim satırı sayılardan · dil {len(anahtarlar.get('en', {}))} anahtar × 2 · yol + 60 sn)")
