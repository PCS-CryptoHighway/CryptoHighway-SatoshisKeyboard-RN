#!/usr/bin/env python3
"""DAILY QUESTS şeridi — iOS `QuestStripView` aynası (KARAR 60 a · 61 · 65 c; kuyruk a8).

RN Activity'nin günlük görev şeridi iOS 9c31896f'in `QuestStripView` +
`QuestService` + `QuestHomeViewModel` üçlüsünün karşılığıdır. Ölçülen (her biri
dosya:satır + kural adı; değer basılmaz):

  Q1  Activity şeridi çizer (`<QuestStrip`) ve "quests" çıpasına kayar
      (`QUEST_CIPASI` + `scrollTo`; iOS `.id(SKRayKoku.dailyQuestsCipasi)`)
  Q2  veri YALNIZ sunucudan: servis `apiClient.get('/quests/home')` +
      `apiClient.post('/quests/claim'`; başka uç 0; şerit ve durum dosyası
      `apiClient`e doğrudan gitmez; literal görev verisi (`title: '…'`,
      `rewardGold: <sayı>`, `quests: [{`) 0 — yedek/örnek görev yok
  Q3  SIFIR İZ: şerit `available` açık değilse (false ya da okunmadı) `null`
      döner — tek kapı `gorevlerAcik(home)` (`home?.available === true`)
  Q4  ZERO LAW: `SifirYasasi.notYet` (sayaç) + `SifirYasasi.toTarget(` (halka)
      kullanılır; ham `0/` sayaç literali 0
  Q5  i18n: iOS anahtarlarının her biri EN+TR'de var ve iOS aebde296 (b6; 10-08 KARAR 59 n "pano" için 9c31896f → aebde296)
      `Localizable.strings` değeriyle BİREBİR; şerit/durum dosyasının okuduğu
      her anahtar EN+TR'de var
  Q6  DAILY QUESTS yolu artık boş kök değil: `src/sk/ekranlar/gorev/rotalar.ts`
      `dailyQuests`'i kaydeder, `kayit.ts` grubu yükler; kapı `gorevlerAcik`,
      kapalıyken dürüst KAPALI (`'kapali'`) — iOS `SKCipKapisi.gunlukGorevler`
  Q7  GO varışı yalnız sunucunun üç metric'i: OMEGATSU_COMPLETE · LFA_DROP →
      `lfaPlay`, TRADE_COMPLETE → `trade`; bilinmeyen metric tuş çizmez

iOS kaynağı `git -C <SK_QUEST_IOS_KOK|../IOS> show <SK_QUEST_IOS_REF|aebde296>:…`;
okunamazsa ⚪ ölçülemedi (kopya liste ile yeşil verilmez).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "quest_serit"
IOS_KOK = os.environ.get("SK_QUEST_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_QUEST_IOS_REF") or "aebde296"
IOS_DIL = {
    "en": "CryptoHighway/Localization/en.lproj/Localizable.strings",
    "tr": "CryptoHighway/Localization/tr.lproj/Localizable.strings",
}

ACTIVITY = "src/screens/ActivityScreen/index.tsx"
SERIT = "src/screens/ActivityScreen/components/QuestStrip/index.tsx"
SERVIS = "src/services/quest/quest.service.ts"
DURUM = "src/store/questStore.ts"
ROTA = "src/sk/ekranlar/gorev/rotalar.ts"
KAYIT = "src/sk/ekranlar/kayit.ts"

# iOS `QuestStripView` + `QuestHomeViewModel`in bastığı anahtarlar (9c31896f).
IOS_ANAHTARLAR = [
    "activity.quest.dailyOps",
    "activity.quest.cleared",
    "quest.claimGold",
    "quest.go",
    "quest.strip.next.label",
    "quest.strip.empty.body",
    "etiket.done",
    "quest.claim.failTitle",
    "quest.claim.failBody",
    "guest.claim.gateTitle",
    "errors.backend.accountLinkRequired",
]
METRIKLER = {"OMEGATSU_COMPLETE": "lfaPlay", "LFA_DROP": "lfaPlay", "TRADE_COMPLETE": "trade"}

YORUM = re.compile(r"^\s*(//|\*|/\*)")


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def kod(metin):
    """Yorum satırlarını boşaltır (satır numarası korunur)."""
    return "\n".join("" if YORUM.match(s) else s for s in metin.split("\n"))


def satir(metin, idx):
    return metin.count("\n", 0, idx) + 1


def ios_strings(dil):
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{IOS_DIL[dil]}"],
                       capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout:
        return None
    tablo = {}
    for m in re.finditer(r'^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', r.stdout, re.M):
        tablo[m.group(1)] = m.group(2).replace('\\"', '"').replace("\\n", "\n").replace("\\\\", "\\")
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    c = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{cogul_yolu(IOS_DIL[dil])}"], capture_output=True)
    tablo.update(cogul_metinleri(c.stdout if c.returncode == 0 else b""))
    return tablo


def yaprak(d, anahtar):
    cur = d
    for p in anahtar.split("."):
        if not isinstance(cur, dict) or p not in cur:
            return None
        cur = cur[p]
    return cur if isinstance(cur, str) else None


ios = {dil: ios_strings(dil) for dil in IOS_DIL}
for dil, tablo in ios.items():
    if tablo is None:
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF}:{IOS_DIL[dil]} okunamadı ({IOS_KOK}) — i18n aynası ölçülemedi")
    for k in IOS_ANAHTARLAR:
        if k not in tablo:
            bitir(OLCULEMEDI, f"{AD}: iOS {dil} '{k}' anahtarı {IOS_REF}'te yok — kaynak değişmiş")

ihlal = []
activity = oku(ACTIVITY) or ""
serit = oku(SERIT)
servis = oku(SERVIS)
durum = oku(DURUM)
rota = oku(ROTA)
kayit = oku(KAYIT) or ""

for yol, metin in ((SERIT, serit), (SERVIS, servis), (DURUM, durum), (ROTA, rota)):
    if metin is None:
        ihlal.append(f"{yol}: dosya yok")

# Q1
ak = kod(activity)
if not re.search(r"import\s+QuestStrip\b[^;]*from\s+'\./components/QuestStrip'", ak):
    ihlal.append(f"{ACTIVITY}: Q1 QuestStrip içe aktarılmıyor")
if "<QuestStrip" not in ak:
    ihlal.append(f"{ACTIVITY}: Q1 Activity şeridi çizmiyor")
if "QUEST_CIPASI" not in ak or not re.search(r"\.scrollTo\(", ak):
    ihlal.append(f"{ACTIVITY}: Q1 'quests' çıpasına kaydırma yok (QUEST_CIPASI + scrollTo)")

# Q2
if servis is not None:
    sk_ = kod(servis)
    if not re.search(r"apiClient\.get\(\s*'/quests/home'\s*\)", sk_):
        ihlal.append(f"{SERVIS}: Q2 GET /quests/home yok")
    if not re.search(r"apiClient\.post\(\s*'/quests/claim'\s*,", sk_):
        ihlal.append(f"{SERVIS}: Q2 POST /quests/claim yok")
    for m in re.finditer(r"apiClient\.(\w+)\(\s*(['`\"])([^'`\"]*)\2", sk_):
        if (m.group(1), m.group(3)) not in (("get", "/quests/home"), ("post", "/quests/claim")):
            ihlal.append(f"{SERVIS}:{satir(sk_, m.start())}: Q2 görev dışı uç")
for yol, metin in ((SERIT, serit), (DURUM, durum)):
    if metin is None:
        continue
    mk = kod(metin)
    for m in re.finditer(r"\bapiClient\b", mk):
        ihlal.append(f"{yol}:{satir(mk, m.start())}: Q2 apiClient doğrudan (yalnız quest.service)")
for yol, metin in ((SERIT, serit), (DURUM, durum), (SERVIS, servis)):
    if metin is None:
        continue
    mk = kod(metin)
    for ad, desen in (("literal başlık", r"\btitle\s*:\s*['\"`]"),
                      ("literal ödül", r"\brewardGold\s*:\s*\d"),
                      ("literal görev listesi", r"\bquests\s*:\s*\[\s*\{"),
                      ("literal görev kodu", r"\bcode\s*:\s*['\"`]")):
        for m in re.finditer(desen, mk):
            ihlal.append(f"{yol}:{satir(mk, m.start())}: Q2 {ad} (sahte görev verisi)")

# Q3
if serit is not None:
    sk3 = kod(serit)
    if not re.search(r"if\s*\(\s*!gorevlerAcik\(\s*home\s*\)\s*\)\s*return\s+null", sk3):
        ihlal.append(f"{SERIT}: Q3 kapalı/okunmamış sunucuda SIFIR İZ dalı yok (if (!gorevlerAcik(home)) return null)")
if durum is not None:
    if not re.search(r"export const gorevlerAcik\s*=\s*\(\s*home[^)]*\)[^=]*=>\s*home\?\.available\s*===\s*true", kod(durum)):
        ihlal.append(f"{DURUM}: Q3 gorevlerAcik = home?.available === true değil (okunmadı = kapalı)")

# Q4
if serit is not None:
    sk4 = kod(serit)
    if not re.search(r"claimedCount\s*>\s*0\s*\?[^:]*:\s*SifirYasasi\.notYet", sk4):
        ihlal.append(f"{SERIT}: Q4 sayaç hiç alınmamışken ZERO LAW sözü (claimedCount > 0 ? n/N : SifirYasasi.notYet) basmıyor")
    if "SifirYasasi.toTarget(" not in sk4:
        ihlal.append(f"{SERIT}: Q4 halka ZERO LAW hedefi (SifirYasasi.toTarget) yok")
    for m in re.finditer(r"(['\"`])0\s*/|`0/|\b0\s*/\s*\$\{", sk4):
        ihlal.append(f"{SERIT}:{satir(sk4, m.start())}: Q4 ham '0/' sayaç literali")

# Q5
yerel = {}
for dil in ("en", "tr"):
    yol = f"src/localization/locales/{dil}.json"
    try:
        yerel[dil] = json.loads(oku(yol) or "{}")
    except json.JSONDecodeError:
        ihlal.append(f"{yol}: Q5 JSON çözülemedi")
        yerel[dil] = {}
    for k in IOS_ANAHTARLAR:
        v = yaprak(yerel[dil], k)
        if v is None:
            ihlal.append(f"{yol}: Q5 {k} yok")
        elif v != ios[dil][k]:
            ihlal.append(f"{yol}: Q5 {k} iOS {IOS_REF} değeriyle aynı değil")
kullanilan = set()
for metin in (serit, durum):
    if metin:
        kullanilan |= set(re.findall(r"\bt\(\s*'([a-zA-Z0-9_.]+)'", kod(metin)))
for k in sorted(kullanilan):
    for dil in ("en", "tr"):
        if yaprak(yerel[dil], k) is None:
            ihlal.append(f"src/localization/locales/{dil}.json: Q5 şeridin okuduğu {k} yok")
eksik_kullanim = [k for k in IOS_ANAHTARLAR if k not in kullanilan]
for k in eksik_kullanim:
    ihlal.append(f"{SERIT}: Q5 iOS anahtarı {k} şerit/durumda okunmuyor (rol eksik)")

# Q6
if rota is not None:
    rk = kod(rota)
    if not re.search(r"\bdailyQuests\s*:", rk):
        ihlal.append(f"{ROTA}: Q6 dailyQuests kaydı yok (yol hâlâ boş kök)")
    if "gorevlerAcik" not in rk:
        ihlal.append(f"{ROTA}: Q6 sunucu kapısı (gorevlerAcik) okunmuyor")
    if "'kapali'" not in rk:
        ihlal.append(f"{ROTA}: Q6 kapalıyken dürüst KAPALI ('kapali') yok")
    if "QUEST_CIPASI" not in rk:
        ihlal.append(f"{ROTA}: Q6 açıkken Activity 'quests' çıpası (QUEST_CIPASI) yok")
if not re.search(r"import\s*\{\s*rotalar as gorev\s*\}\s*from\s*'\./gorev/rotalar'", kayit):
    ihlal.append(f"{KAYIT}: Q6 gorev grubu içe aktarılmıyor")
elif not re.search(r"^\s*gorev,", kayit, re.M):
    ihlal.append(f"{KAYIT}: Q6 gorev grubu skGruplari'nda yok")

# Q7
if serit is not None:
    sk7 = kod(serit)
    mh = re.search(r"GO_HEDEFI[^=]*=\s*\{(.*?)\}", sk7, re.S)
    if not mh:
        ihlal.append(f"{SERIT}: Q7 GO_HEDEFI tablosu yok")
    else:
        tablo = dict(re.findall(r"(\w+)\s*:\s*'(\w+)'", mh.group(1)))
        if tablo != METRIKLER:
            ihlal.append(f"{SERIT}:{satir(sk7, mh.start())}: Q7 GO_HEDEFI iOS üç metric eşlemesiyle aynı değil")
    for m in re.finditer(r"'(OMEGATSU_COMPLETE|LFA_DROP|TRADE_COMPLETE)'", sk7):
        ihlal.append(f"{SERIT}:{satir(sk7, m.start())}: Q7 metric GO_HEDEFI dışında literal (uydurma dal)")

for s in ihlal:
    print("  " + s)
if ihlal:
    bitir(KIRMIZI, f"{AD}: {len(ihlal)} ihlal (iOS {IOS_REF} · {len(IOS_ANAHTARLAR)} anahtar)")
bitir(YESIL, f"{AD}: şerit Activity'de + çıpa, veri yalnız /quests/home + /quests/claim, sıfır iz, ZERO LAW, "
             f"i18n {len(IOS_ANAHTARLAR)}×2 iOS {IOS_REF} ile birebir, DAILY QUESTS kapılı yol, GO 3 metric")
