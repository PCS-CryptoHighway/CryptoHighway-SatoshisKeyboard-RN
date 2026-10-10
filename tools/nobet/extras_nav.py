#!/usr/bin/env python3
"""Activity EXTRAS — Order Presence · Daily Challenge · Game Modules kartları ↔ iOS (RN Blok 158).

Ölçüm (Blok 147 (3) tablosu): iOS `ActivityExtrasNavSection` (`View/Main/Activity/ActivityView.swift`)
QuestStrip'ten sonra `OrderPresenceCard` + `DailyChallengeActivityCard` (+ ayıraç), en sonda
`GameModulesCard` çizer; RN'de üçü de yoktu. Veri RN'de hazır: `useOrderStandings`
(`GET /orders/standings`) · `useGunlukDurumu` (`GET /daily-challenge/today`) · `useArena`
(`GET` arena evi). ⓘ: iOS Activity'nin `ch.activity.*` sayfaları RN bilgi kataloğunda yoktu
(`ch` grubu aynada değil) → TRUE MIND · Market · LFA ⓘ düğmeleri kendini gizliyordu.

iOS (`SK_IOS_KOK`, yoksa ../IOS; `SK_IOS_REF` verilirse `git show <ref>:…`; okunamazsa ⚪):
  I1  üç kart dosyası + `ActivityExtrasNavSection` sırası (Quest → Order → Daily → … → GameModules)
RN:
  E1 YER — Activity'de `QuestStrip` → `OrderVarligiKarti` → `GunlukGorevKarti` → … →
     `CryptoMarketCard` → `OyunModulleriKarti` (son kart)
  E2 VERİ — kartlar yalnız `useOrderStandings` · `useGunlukDurumu` · `useArena` okur;
     `apiClient` / `fetch(` / `Math.random` 0
  E3 KAPI — Order: `available` + `me` + `orders` içinde `me.order` (yoksa `null`);
     Daily: `gorev` yoksa `null`; Games: `ev?.available === true` değilse `null` (sıfır iz)
  E4 DİL — iOS'un kartlarda okuduğu 17 anahtar (ölü yedek dalı hariç; iOS 163'ün taşıdığı 10'u
     dahil: `orders.presence.*` · `purchase.orders.people.*` · `activity.gameModules.live` ·
     `daily.card.syncing`) RN ilerleme tablosunda EN+TR BAYT BAYT ve kartta ya da `ekstra.ts`te
     okunur; kalan sabit söz (`EKSTRA_SOZ`: "UTC") iOS kaynağında aynen var (iki dilde aynı)
  E5 DOKUNUŞ — Order → `orders` (`fx.his('light')` + `fx.eylem('select')`) · Daily →
     `dailyChallenge` (`fx.eylem('tab', 'light')`) · Games → `games` (`fx.his('light')`);
     iOS kaynağında `pushOrderHub` · `pushDailyChallenge` · `pushGamesHub`
  E6 TR ALANI — `GunlukModifier.tr` (Server 2026-10-08 `sk-tr-info-rol`): tip + çözücü;
     ekrana basılan ad/gövde `gosterilenAd` / `gosterilenAciklama` (TR'de `tr` yoksa
     gövde "—"); ilerleme ekranları + kart `m.title` / `m.description` doğrudan basmaz
  E7 ⓘ — bilgi aynası `ch` grubunu Server'dan okur, katalog `ch.activity.truemind/market/lfa`
     sayfalarını taşır
  E8 SIFIR YASASI — çarpan çipi yalnız `bonusMultiplier !== 1 && > 0`, altın yalnız `> 1`;
     sayaç okunamazsa `daily.card.syncing` ("—" değil); Order puanı 0 → `orders.presence.mine.zero`
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "extras_nav"
IOS_KOK = os.environ.get("SK_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_IOS_REF")
ACT = os.path.join(KOK, "src/screens/ActivityScreen")
KART = os.path.join(ACT, "components/EkstraKartlar")
HESAP = os.path.join(KOK, "src/sk/ekranlar/aktivite/ekstra.ts")
ILER = os.path.join(KOK, "src/sk/ekranlar/ilerleme")
BILGI = os.path.join(KOK, "src/sk/bilgi")
# `daily.card.title/body`: iOS kartında yalnız `challenge == nil` yedeği — kart o hâlde çizilmez (ölü dal), alınmaz.
ANAHTARLAR = ("orders.youAre", "daily.op.title", "daily.op.short", "daily.ch.rewardScale", "etiket.enter",
              "activity.gameModules", "activity.gameModules.sub",
              # iOS Blok 163: kartların sabit EN sözleri tabloya taşındı (RN Blok 164b).
              "orders.presence.line", "orders.presence.line.solo", "orders.presence.mine", "orders.presence.mine.zero",
              "purchase.orders.people.bushido", "purchase.orders.people.tempest", "purchase.orders.people.tetsu",
              "purchase.orders.people.none", "activity.gameModules.live", "daily.card.syncing")
SATIR = re.compile(r'^\s*"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', re.M)
I = "CryptoHighway/"


def ios_oku(yol):
    if IOS_REF:
        r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"], capture_output=True, text=True)
        return r.stdout if r.returncode == 0 else None
    p = os.path.join(IOS_KOK, yol)
    return open(p, encoding="utf-8").read() if os.path.exists(p) else None


def oku(p):
    return open(p, encoding="utf-8").read() if os.path.exists(p) else ""


def coz(ham):
    return ham.replace('\\"', '"').replace("\\n", "\n").replace("\\\\", "\\")


def yorumsuz(kod):
    kod = re.sub(r"/\*.*?\*/", "", kod, flags=re.S)
    kod = re.sub(r"\{/\*.*?\*/\}", "", kod, flags=re.S)
    return "\n".join(re.sub(r"(^|[^:])//.*$", r"\1", s) for s in kod.splitlines())


def main():
    ios = {
        "order": ios_oku(I + "NewComponents/Activity/OrderPresenceCard.swift"),
        "daily": ios_oku(I + "NewComponents/Activity/DailyChallengeActivityCard.swift"),
        "games": ios_oku(I + "NewComponents/Activity/GameModulesCard.swift"),
        "act": ios_oku(I + "View/Main/Activity/ActivityView.swift"),
        "en": ios_oku(I + "Localization/en.lproj/Localizable.strings"),
        "tr": ios_oku(I + "Localization/tr.lproj/Localizable.strings"),
    }
    if None in ios.values():
        bitir(OLCULEMEDI, f"{AD}: iOS kaynağı okunamadı ({IOS_KOK}{' @' + IOS_REF if IOS_REF else ''}) — ölçülemedi")
    k = []
    # ── I1 iOS sırası ───────────────────────────────────────────────────────
    nav = ios["act"][ios["act"].find("private struct ActivityExtrasNavSection"):]
    sira = [nav.find(x) for x in ("QuestStripView()", "OrderPresenceCard()", "DailyChallengeActivityCard()", "GameModulesCard()")]
    if min(sira) < 0 or sira != sorted(sira):
        k.append(f"I1 iOS ExtrasNav sırası okunamadı ya da değişti ({sira})")
    # ── E1 yer ─────────────────────────────────────────────────────────────
    ekran = yorumsuz(oku(os.path.join(ACT, "index.tsx")))
    yer = [ekran.find(x) for x in ("<QuestStrip />", "<OrderVarligiKarti />", "<GunlukGorevKarti />", "<CryptoMarketCard", "<OyunModulleriKarti />")]
    if min(yer) < 0 or yer != sorted(yer):
        k.append(f"E1 Activity sırası QuestStrip → Order → Daily → … → CryptoMarket → GameModules değil ({yer})")
    elif ekran.find("<", yer[-1] + 5) < ekran.find("</ScrollView>"):
        k.append("E1 GameModules kartı ScrollView'ın son kartı değil")
    # ── kart dosyaları ─────────────────────────────────────────────────────
    dosyalar = {ad: yorumsuz(oku(os.path.join(KART, f"{ad}.tsx"))) for ad in ("OrderVarligiKarti", "GunlukGorevKarti", "OyunModulleriKarti")}
    hesap = yorumsuz(oku(HESAP))
    for ad, kod in dosyalar.items():
        if not kod:
            k.append(f"E1 kart dosyası yok: components/EkstraKartlar/{ad}.tsx")
    order, daily, games = dosyalar["OrderVarligiKarti"], dosyalar["GunlukGorevKarti"], dosyalar["OyunModulleriKarti"]
    if not hesap:
        k.append("E1 hesap modülü yok: src/sk/ekranlar/aktivite/ekstra.ts")
    # ── E2 veri ────────────────────────────────────────────────────────────
    for ad, kanca in (("OrderVarligiKarti", "useOrderStandings("), ("GunlukGorevKarti", "useGunlukDurumu("), ("OyunModulleriKarti", "useArena(")):
        kod = dosyalar[ad]
        if kod and kanca not in kod:
            k.append(f"E2 {ad} veriyi `{kanca[:-1]}`dan okumuyor")
        for yasak in ("apiClient", "fetch(", "Math.random"):
            if yasak in kod:
                k.append(f"E2 {ad} `{yasak}` kullanıyor")
    # ── E3 kapı ────────────────────────────────────────────────────────────
    kapi = re.search(r"export const orderKapisi[\s\S]*?\n};", hesap)
    kapi = kapi.group(0) if kapi else ""
    # Yazım değil davranış: `orders` üzerinde `me.order` eşleşmesi (some/find/findIndex/filter eşdeğer; mutasyon Y1).
    uyelik = re.search(r"orders\.(?:some|find|findIndex|filter)\(\s*\(?\s*(\w+)\s*\)?\s*=>\s*\1\.order === me\.order\s*\)", kapi)
    if not ("s.available" in kapi and "s.me" in kapi and uyelik and "return null" in kapi):
        k.append("E3 Order kapısı (`orderKapisi`: available + me + orders içinde me.order) yok")
    if order and not re.search(r"if \(!kapi\) return null;", order):
        k.append("E3 Order kartı kapı kapalıyken sıfır iz değil")
    if daily and not re.search(r"if \(!gorev\) return null;", daily):
        k.append("E3 Daily kartı `gorev` yokken sıfır iz değil")
    if games and not re.search(r"if \(ev\?\.available !== true\) return null;", games):
        k.append("E3 Games kartı `available` değilken sıfır iz değil")
    # ── E4 dil ─────────────────────────────────────────────────────────────
    ios_t = {d: {a: coz(v) for a, v in SATIR.findall(ios[d]) if a in ANAHTARLAR} for d in ("en", "tr")}
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    for d in ("en", "tr"):
        cogul = cogul_metinleri(ios_oku(cogul_yolu(I + f"Localization/{d}.lproj/Localizable.strings")) or "")
        ios_t[d].update({a: v for a, v in cogul.items() if a in ANAHTARLAR})
    rn_t = {d: json.load(open(os.path.join(ILER, f"dil/{d}.json"), encoding="utf-8")) for d in ("en", "tr")}
    ios_kart = ios["order"] + ios["daily"] + ios["games"]
    kartlar = order + daily + games
    for a in ANAHTARLAR:
        if f'"{a}"' not in ios_kart:
            k.append(f"E4 iOS kartları `{a}` okumuyor (anahtar listesi bayat)")
        for d in ("en", "tr"):
            if a not in ios_t[d]:
                k.append(f"E4 iOS {d} `{a}` yok")
            elif rn_t[d].get(a) != ios_t[d][a]:
                k.append(f"E4 RN {d}.json `{a}` iOS'tan farklı ya da yok")
        if f"t('{a}'" not in kartlar + hesap:
            k.append(f"E4 kartlar (ya da `ekstra.ts`) `{a}` okumuyor")
    soz = re.search(r"export const EKSTRA_SOZ = \{([\s\S]*?)\} as const;", hesap)
    sozler = re.findall(r"'([^']+)'", soz.group(1)) if soz else []
    # iOS 163'ten beri kartlarda tek sabit söz kalır: "UTC" (birim, iki dilde aynı).
    if not sozler:
        k.append("E4 `EKSTRA_SOZ` iOS sabit sözleri eksik (0)")
    for s in sozler:
        if s not in ios_kart:
            k.append(f"E4 `EKSTRA_SOZ` '{s}' iOS kartlarında yok (uydurma söz)")
    # ── E5 dokunuş ─────────────────────────────────────────────────────────
    for ios_ad, cagri in (("order", "router.pushOrderHub()"), ("daily", None), ("games", "router.pushGamesHub()")):
        if cagri and cagri not in ios[ios_ad]:
            k.append(f"E5 iOS {ios_ad} kartı `{cagri}` çağırmıyor")
    if "router.pushDailyChallenge()" not in nav or "playEnhanced(.tab, haptic: .light)" not in nav:
        k.append("E5 iOS Daily dokunuşu (`.tab` + light → pushDailyChallenge) okunamadı")
    for ad, kod, yol, his in (("OrderVarligiKarti", order, "orders", ("fx.his('light')", "fx.eylem('select')")),
                              ("GunlukGorevKarti", daily, "dailyChallenge", ("fx.eylem('tab', 'light')",)),
                              ("OyunModulleriKarti", games, "games", ("fx.his('light')",))):
        if kod and not re.search(r"yolYurut\(\s*'" + yol + r"'", kod):
            k.append(f"E5 {ad} dokunuşu `{yol}` yoluna gitmiyor")
        for h in his:
            if kod and h not in kod:
                k.append(f"E5 {ad} `{h}` yok (iOS sesi/hissi)")
        if kod and 'accessibilityRole="button"' not in kod:
            k.append(f"E5 {ad} düğme rolü yok")
    # ── E6 tr alanı ────────────────────────────────────────────────────────
    tipler = oku(os.path.join(ILER, "tipler.ts"))
    if not re.search(r"tr\?: \{ title: string; description: string \}", tipler) or "v.tr" not in tipler:
        k.append("E6 `GunlukModifier.tr` tipte/çözücüde yok")
    kurallar = oku(os.path.join(ILER, "kurallar.ts"))
    if not re.search(r"export const gosterilenAd = ", kurallar) or not re.search(r"export const gosterilenAciklama = ", kurallar) or "'—'" not in kurallar:
        k.append("E6 `gosterilenAd` / `gosterilenAciklama` (TR'de tr yoksa \"—\") yok")
    for yol in [os.path.join(ILER, f) for f in os.listdir(ILER) if f.endswith(".tsx")] + [os.path.join(KART, "GunlukGorevKarti.tsx")]:
        kod = yorumsuz(oku(yol))
        for m in re.finditer(r"\{\s*(?:m|gorev\.modifier|g\.modifier)\.(title|description)\s*\}", kod):
            k.append(f"E6 {os.path.relpath(yol, KOK)} modifier `{m.group(1)}`ini doğrudan basıyor (tek kapı `gosterilen*`)")
    if daily and ("gosterilenAd(" not in daily or "gosterilenAciklama(" not in daily):
        k.append("E6 Daily kartı `gosterilenAd` / `gosterilenAciklama` okumuyor")
    # ── E7 ⓘ ───────────────────────────────────────────────────────────────
    ayna = oku(os.path.join(KOK, "tools/sk-kabuk/bilgi-ayna.mjs"))
    if not re.search(r"'ch'", ayna):
        k.append("E7 bilgi aynası `ch` grubunu okumuyor")
    ch = oku(os.path.join(BILGI, "icerik/ch.icerik.json"))
    for sayfa in ("ch.activity.truemind", "ch.activity.market", "ch.activity.lfa"):
        if f'"{sayfa}"' not in ch:
            k.append(f"E7 katalog `{sayfa}` taşımıyor")
    if "/ch.icerik.json'" not in oku(os.path.join(BILGI, "SkBilgiKatalog.ts")):
        k.append("E7 `SkBilgiKatalog` `ch` içeriğini yüklemiyor")
    # ── E8 sıfır yasası ────────────────────────────────────────────────────
    if not re.search(r"bonusMultiplier !== 1 && m\.bonusMultiplier > 0", hesap):
        k.append("E8 çarpan çipi kapısı (`!== 1 && > 0`) yok")
    if not re.search(r"bonusMultiplier > 1", hesap):
        k.append("E8 altın yalnız `> 1` değil")
    if daily and ("t('daily.card.syncing')" not in daily or "'—'" in daily):
        k.append("E8 sayaç okunamazsa \"SYNCING\" değil")
    if "points > 0" not in hesap or "t('orders.presence.mine.zero')" not in hesap:
        k.append("E8 Order puanı 0'da ileri bakan cümle (`your first mark awaits`) yok")
    if k:
        for x in k:
            print(f"  · {x}")
        bitir(KIRMIZI, f"{AD}: {len(k)} ihlal")
    bitir(YESIL, f"{AD}: üç kart iOS sırasında · veri 3 kancadan · sıfır iz kapıları ✓ · {len(ANAHTARLAR)} anahtar EN+TR bayt bayt · "
                 f"iOS sabit söz {len(sozler)} · dokunuş 3 yol · modifier tr kapısı ✓ · ⓘ ch ✓ ({os.path.basename(IOS_KOK)}"
                 f"{' @' + IOS_REF if IOS_REF else ''})")


if __name__ == "__main__":
    main()
