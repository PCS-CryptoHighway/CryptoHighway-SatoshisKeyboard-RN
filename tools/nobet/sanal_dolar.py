#!/usr/bin/env python3
"""Sanal $ tek kural (KARAR 52 R1–R2 · h.34) — RN-6, 2026-10-03.

Kural tek kaynak: proje kökü `SANAL-DOLAR-ISTEMCI-KURALI.md`. Dört yasa:

  Y1 TEK BİÇİMLEYİCİ — `src/sk/**` (test dışı .ts/.tsx) içinde sanal $
     işlevi (`dolar` · `isaretli` · `isaretliDolar` · `kisa` · `usdMetin`)
     yalnız `src/sk/para/sanalDolar.ts`te tanımlanır; eski üç kopyada
     (`sk/terminal` · `sk/piyasa` · `sk/uyanis/cekirdek` `bicim.ts`) gruplama
     regex'i de kalmaz (`grupla` çağrılır).
  Y2 KODDA P1X DİZESİ YOK — `src/sk/**` kodunun yorum dışı kısmında `P1X`
     sözcüğü oyuncuya gidebilecek hiçbir yerde yok (dize, şablon, JSX metni).
     Kod adları (`toplamP1x`, `P1X_PER`) sayılmaz.
  Y3 AYNA BORCU — `src/sk/**/*.json` değerlerindeki `P1X` iOS'tan üretilen
     aynalardır (`cikar.mjs --dogrula`); elle değişmez, iOS P1X → sanal $
     dilimi (iOS-8) inip ayna tazelenince düşer. 🟠 borç, tavan
     `borc.json › sanal_dolar_ayna`; yalnız düşer.
  Y4 VEKTÖR AYNASI — `src/sk/para/__tests__/sanal-dolar-vektorleri.json`
     Server `tests/icerik/sanal-dolar-vektorleri.json`ın bayt aynası
     (`origin/sk`, yoksa `origin/sk-sanal-dolar`). `../Server` yoksa ⚪.
  Y5 SATIN ALMA ÖDEMEYİ ÇARPMAZ (KARAR 66 · 68; U3, 2026-10-08) — bütün
     `src/` (test ve `__contract__` dışı .ts/.tsx + dil JSON'ları):
     (a) kod `usdMultiplier` ile ÇARPMAZ (`x * …usdMultiplier`, `usdMultiplier * x`):
         ULTIMATE_MASTER statı Gold bonusu yüzdesidir, sanal $'ı sunucu ham öder;
     (b) oyuncu metni Ultimate statına "Virtual $ / USD Multiplier", "Sanal $
         Çarpanı", "sanal $ çarpanı" ya da `…usdMultiplier}×` demez;
     (c) Gold bonusu satırı tavanı yazar (EN "up to 1,000 Gold a day" ·
         TR "günde en çok 1.000 Gold"; `lfa.gold.bonusLine`).

  Y6 CH P1X DEFTERİ HAM $ DEĞİL (h.34 · RN-p1x-ch, 2026-10-08) — `src/screens/**`,
     `src/components/**`, `src/hook/**` (test dışı .ts/.tsx). Cüzdan `usdBalance`,
     pozisyon `marginUsd`/`sizeUsd`/`pnlUsd`, equity akışı P1X defteridir
     (Server `activeMission.controller.ts:46-48`, `wallet.wire.ts`; 100 P1X = $1):
     (a) P1X alanı okuyan satır `$`/USD yazısı, sayı biçimleyicisi ya da `bilinenMetin`
         taşıyorsa aynı satırda `p1x…` yardımcısı olmalı (`p1x_ham_dolar`);
     (b) `P1X_DOSYALARI` ara değişkenle basar: orada `'$' +` / `` `$${ `` / `} USD`
         yalnız fiyat satırında (price/Price/liq) kalır (`p1x_dosyasi_dolar`);
         dosya `sanalDolar`dan p1x yardımcısı almalı (`p1x_yardimcisi_yok`);
     (c) KAPILAR (kaydırıcı üst sınırı, bakiye karşılaştırması) gösterim değildir:
         `P1X_KAPI` dosya+desen ile gerekçeli istisna.

  Y7 YUMUŞAK PARA TEK GEÇİT (h.34 · RN-merchant-p1x, 2026-10-08; iOS
     `p1x_kote_asset_guard.py` ikizi) — Server eşya pazarı `quoteAsset`/
     `quoteItemName` `'P1X'` gönderir (2026-04 göçü), RN `=== 'USD'` bekliyordu:
     sanal $ dalı hiç çalışmadı, oyuncu "P1X" ve ham defter sayısı gördü.
     (a) `src/sk/para/yumusakPara.ts` kümesi {P1X, USD} ikisini de taşır,
         `yumusakParaMi` kümeyi büyük harfle okur; `kurEtiketi` geçitten geçer
         (`gecit_bozuk`);
     (b) `src/` (test ve Admin dışı .ts/.tsx) hiçbir ifade ham `'USD'`/`'P1X'`
         ile KARŞILAŞTIRILMAZ (`===` `!==` `==` `!=` `case`) — `yumusakParaMi`
         (`ham_mandal`). Muaf: arayüz süzgeç anahtarı (`*filter*`, çip adı
         `kurEtiketi`yle basılır) — gerekçe değişken adında;
     (c) `quoteItemName` okuyan satır geçit yardımcısı taşır (`kurEtiketi` ·
         `birimAdi` · `yumusakParaMi` · `kotaTutari`): ham ad oyuncuya "P1X"
         basar (`ham_kota_adi`). Muaf: tip/özellik bildirimi, prop aktarımı,
         `.toLowerCase()` arama/eşya eşleşmesi;
     (d) `src/screens|components|hook` kodunda ve `src/localization/locales`
         değerlerinde `P1X` sözcüğü yok (`p1x_adi`);
     (e) eşya pazarı yüzeyleri (`KOTA_DOSYALARI`) ham `$` KURMAZ (`` `$${ `` ·
         `'$' +` · `style: 'currency'` · JSX `${…}`): pazarda gerçek $ fiyatı yok,
         her tutar kota birimindedir → `p1xMetni`/`p1xKisa`/`kotaTutari`/
         `kotaFiyati` (`kota_ham_dolar`). Dosya kaybolursa `kota_dosyasi_yok`.
     Vakum: geçit çağrısı en az `EN_AZ_GECIT`.

Dedektör her koşuda kendini sınar (mutasyon): kör bir sayaç "0" derse yeşil
ile "bakamadım" aynı şekle bürünürdü (RN/CLAUDE.md). Vakum: en az
`EN_AZ_KOD` dosya ve `EN_AZ_JSON` JSON görülmeden yeşil denmez.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, BORC, KIRMIZI, OLCULEMEDI, YESIL, bitir, borc, izlenen_dosyalar, kardes_kaynak  # noqa: E402
from hex_yok import yorumsuz  # noqa: E402

TEK = "src/sk/para/sanalDolar.ts"
UC_KOPYA = ["src/sk/terminal/bicim.ts", "src/sk/piyasa/bicim.ts", "src/sk/uyanis/cekirdek/bicim.ts"]
AYNA = "src/sk/para/__tests__/sanal-dolar-vektorleri.json"
SERVER_YOL = "tests/icerik/sanal-dolar-vektorleri.json"
EN_AZ_KOD, EN_AZ_JSON = 300, 90  # 2026-10-03 ölçümü: 310 kod · 101 JSON

PARA_TANIMI = re.compile(r"\bexport\s+(?:const|function)\s+(dolar|isaretli|isaretliDolar|kisa|usdMetin)\b")
GRUPLAMA = re.compile(r"\\B\(\?=\(\\d\{3\}\)\+\(\?!\\d\)\)")
P1X = re.compile(r"(?<![A-Za-z0-9_])P1X(?![A-Za-z0-9_])")
CARPIM = re.compile(r"\*\s*(?:\([^()]*?)?[\w.?!]*\busdMultiplier\b|\busdMultiplier\b\s*\)?\s*\*(?!\*)")
CARPAN_METNI = re.compile(
    r"(?:Virtual \$|USD|VIRTUAL \$)\s+Multiplier|Sanal \$ Çarpanı|sanal \$ çarpanı|usdMultiplier\s*\}?\s*×|×\s*\{?\s*[\w.?!]*usdMultiplier",
    re.IGNORECASE,
)
TAVAN = {"src/localization/locales/en.json": "up to 1,000 Gold a day",
         "src/localization/locales/tr.json": "günde en çok 1.000 Gold"}


def y1(yol, metin):
    isabet = []
    kod = yorumsuz(metin)
    if yol != TEK:
        for no, satir in enumerate(kod.split("\n"), 1):
            for m in PARA_TANIMI.finditer(satir):
                isabet.append((yol, no, f"para_kopyasi:{m.group(1)}"))
    if yol in UC_KOPYA:
        for no, satir in enumerate(kod.split("\n"), 1):
            if GRUPLAMA.search(satir):
                isabet.append((yol, no, "gruplama_kopyasi"))
    return isabet


def y2(yol, metin):
    if yol == "src/sk/para/yumusakPara.ts":  # Y7 (a): sunucu KOD kümesi {P1X, USD}, oyuncu dizesi değil
        return []
    return [(yol, no, "p1x_dizesi") for no, satir in enumerate(yorumsuz(metin).split("\n"), 1) if P1X.search(satir)]


def y5(yol, metin):
    """KARAR 66: istemci sanal $ ödemesini çarpmaz; Ultimate statı "çarpan" diye yazılmaz."""
    isabet = []
    if yol.endswith(".json"):
        for no, satir in enumerate(metin.split("\n"), 1):
            if CARPAN_METNI.search(satir):
                isabet.append((yol, no, "ultimate_carpan_metni"))
        if yol in TAVAN:
            try:
                satir = json.loads(metin)["lfa"]["gold"]["bonusLine"]
            except (ValueError, KeyError, TypeError):
                satir = ""
            if TAVAN[yol] not in satir:
                isabet.append((yol, 0, "gold_tavani_yazilmamis"))
        return isabet
    for no, satir in enumerate(yorumsuz(metin).split("\n"), 1):
        if CARPIM.search(satir):
            isabet.append((yol, no, "sanal_dolar_carpimi"))
        if CARPAN_METNI.search(satir):
            isabet.append((yol, no, "ultimate_carpan_metni"))
    return isabet


# Y6 — CH P1X defteri (RN-p1x-ch). Fiyat alanları (entryPrice, markPrice, …) gerçek $'dır, P1X değil.
P1X_ALAN = re.compile(r"(?<!formatted\.)\b(?:usdBalance|usdReserved|marginUsd|sizeUsd|pnlUsd|projectedUsd|unrealizedPnlUsd|balanceUsd|marketAvailableUsd)\b|\bcuzdanBakiyesi\(")
P1X_YARDIMCI = re.compile(r"\bp1x[A-Z]\w*\(")
DOLAR_YAZI = re.compile(r"""['"]\$['"]|\$\$\{|`\$\{|(?<![=\w'"])USD\b(?!['"])""")
SAYI_BICIM = re.compile(r"\b(?:formatNumberShort|formatSmartPrice|formatBalance|formatNumberWithSeparators|formatPrice|toFixed)\b|\bbilinenMetin\(")
DOSYA_DOLAR = re.compile(r"""['"]\$['"]\s*\+|\$\$\{|>\s*\$\{|\}\s*USD\b|\bUSD\s*<""")
FIYAT = re.compile(r"[Pp]rice|\bliq|Liq")
FIYAT_BICIMCI = re.compile(r"\bformat(?:Smart)?Price\b")  # biçimleyici adı fiyat alanı sayılmaz
P1X_KOKLER = ("src/screens/", "src/components/", "src/hook/")
P1X_DOSYALARI = [
    "src/components/SubHeader/index.tsx",
    "src/components/LivePnLBadge.tsx",
    "src/components/StaticPnLBadge.tsx",
    "src/components/TradeCard/TradeCard.tsx",
    "src/components/TradeCard/PositionCard.tsx",
    "src/components/TradeCard/OrderCard.tsx",
    "src/screens/ActivityScreen/components/ActivityHeader/index.tsx",
    "src/screens/ActivityScreen/components/AccountInfo/index.tsx",
    "src/screens/Profiles/WalletScreen/index.tsx",
    "src/screens/Profiles/ProfileScreen/index.tsx",
    "src/screens/CreateOrderScreen/components/MarginSection.tsx",
    "src/screens/CreateOrderScreen/components/OrderSummaryRow.tsx",
    "src/screens/MarketScreen/Action/index.tsx",
    "src/screens/MarketScreen/Action/MarginInput.tsx",
    "src/screens/MarketScreen/Trades/OrderBody.tsx",
    "src/screens/MarketScreen/Trades/PositionBody.tsx",
    "src/screens/MarketScreen/Trades/TradeBody.tsx",
    "src/screens/TerminalScreen/components/TradeCards/PositionCard/usePositionCard.ts",
    "src/screens/TerminalScreen/components/TradeCards/HistoryCard/useHistoryCard.ts",
    "src/screens/TerminalScreen/components/TradeCards/OrderCard/useOrderCard.ts",
    "src/screens/TerminalScreen/components/TradeCards/SignalCard/useSignalCard.ts",
    "src/screens/TerminalScreen/Contents/CryptoContent/components/UPnlBar/index.tsx",
    "src/screens/TerminalScreen/Contents/CryptoContent/components/RealizeSheet/index.tsx",
    "src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/PayAsset.tsx",
    "src/screens/TerminalScreen/Contents/CaravanContent/components/CaravanHeader.tsx",
    "src/screens/Admin/Users/UserDetailScreen.tsx",
    "src/screens/PnlAnalysis/index.tsx",
    "src/screens/RefinementScreen/components/RefinementStats.tsx",
    "src/screens/TerminalScreen/Contents/CryptoContent/components/TradesFilter/index.tsx",
]
# Kapı: bakiye/teminat KARŞILAŞTIRMASI ya da üst sınır — oyuncuya basılmaz (gerekçe satırda).
P1X_KAPI = [
    ("src/screens/MarketScreen/Action/MarginCard.tsx", re.compile(r"getActiveDisplayBalance\(")),
    ("src/screens/CreateOrderScreen/hooks/useCreateOrder.ts", re.compile(r"getActiveDisplayBalance\(")),
    ("src/screens/TerminalScreen/Contents/MerchantContent/components/Action/index.tsx", re.compile(r"getActiveDisplayBalance\(|wallet\?\.usdBalance,")),
]


def kapi_mi(yol, satir):
    return any(yol == d and k.search(satir) for d, k in P1X_KAPI)


def y6(yol, metin):
    if not yol.startswith(P1X_KOKLER) or not yol.endswith((".ts", ".tsx")):
        return []
    isabet = []
    satirlar = yorumsuz(metin).split("\n")
    for no, satir in enumerate(satirlar, 1):
        if (P1X_ALAN.search(satir) and (DOLAR_YAZI.search(satir) or SAYI_BICIM.search(satir))
                and not P1X_YARDIMCI.search(satir) and not kapi_mi(yol, satir)):
            isabet.append((yol, no, "p1x_ham_dolar"))
    if yol in P1X_DOSYALARI:
        for no, satir in enumerate(satirlar, 1):
            if DOSYA_DOLAR.search(satir) and not FIYAT.search(FIYAT_BICIMCI.sub("", satir)) and not P1X_YARDIMCI.search(satir):
                isabet.append((yol, no, "p1x_dosyasi_dolar"))
        if not re.search(r"from\s+'[^']*sk/para/(?:sanalDolar|p1xGirdi)'", metin):
            isabet.append((yol, 0, "p1x_yardimcisi_yok"))
    return isabet


# Y7 — yumuşak para tek geçit (RN-merchant-p1x). iOS `P1XSymbol.isSoftCurrency` ikizi.
GECIT_DOSYA = "src/sk/para/yumusakPara.ts"
KUR_DOSYA = "src/sk/para/kurAdi.ts"
EN_AZ_GECIT = 40  # 2026-10-08 ölçümü düzeltme sonrası; dip alarmı, hedef değil
Y7_DISI = ("src/screens/Admin/", "src/services/admin/")
HAM_LIT = r"""['"](?:USD|P1X)['"]"""
HAM_MANDAL = re.compile(
    r"([\w.?!\]\)]+)\s*(?:===?|!==?)\s*" + HAM_LIT + r"|" + HAM_LIT + r"\s*(?:===?|!==?)\s*([\w.?!]+)|\bcase\s+" + HAM_LIT)
GECIT_CAGRI = re.compile(r"\b(?:yumusakParaMi|kurEtiketi|birimAdi|kotaTutari|gonderim)\(")
KOTA_ADI = re.compile(r"\bquoteItemName\b")
KOTA_ADI_MUAF = re.compile(
    r"^\s*quoteItemName\??\s*:|^\s*quoteItemName,?\s*$|\bquoteItemName=\{|quoteItemName\)?\??\.toLowerCase\(\)")


KOTA_DOSYALARI = [
    "src/components/Sheet/TradePairListBody.tsx",
    "src/screens/LastTransactionScreen/components/TimeCard.tsx",
    "src/screens/LastTransactionScreen/index.tsx",
    "src/screens/LimitOrderScreen/Action/index.tsx",
    "src/screens/LimitOrderScreen/LimitForm/index.tsx",
    "src/screens/LimitOrderScreen/OrderSummary/index.tsx",
    "src/screens/ProScreen/Contents/MerchantProContent/components/TradePairItem.tsx",
    "src/screens/ProScreen/Contents/MerchantProContent/index.tsx",
    "src/screens/ProScreen/Contents/MerchantProContent/services/merchantProContent.service.ts",
    "src/screens/Profiles/SalesHistoryScreen/index.tsx",
    "src/screens/SwapDetailScreen/index.tsx",
    "src/screens/TerminalProScreen/TradePairDetailScreen.tsx",
    "src/screens/TerminalProScreen/components/DepthChartPro.tsx",
    "src/screens/TerminalProScreen/components/DepthSummary.tsx",
    "src/screens/TerminalProScreen/components/DepthSummaryPro.tsx",
    "src/screens/TerminalProScreen/components/LiveTicker.tsx",
    "src/screens/TerminalProScreen/components/MarketStats.tsx",
    "src/screens/TerminalProScreen/components/MarketStatsGrid.tsx",
    "src/screens/TerminalProScreen/components/OrderBook.tsx",
    "src/screens/TerminalProScreen/components/OrderBookPro.tsx",
    "src/screens/TerminalProScreen/components/PairHeader.tsx",
    "src/screens/TerminalProScreen/components/PairHeaderPro.tsx",
    "src/screens/TerminalProScreen/components/PairSelectorModal.tsx",
    "src/screens/TerminalProScreen/components/PairSelectorModalPro.tsx",
    "src/screens/TerminalProScreen/index.tsx",
    "src/screens/TerminalProScreen/kotaBicim.ts",
    "src/screens/TerminalScreen/Contents/CaravanContent/components/MarketItemCard.tsx",
    "src/screens/TerminalScreen/Contents/CaravanContent/index.tsx",
    "src/screens/TerminalScreen/Contents/MerchantContent/components/Action/index.tsx",
    "src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/Display.tsx",
    "src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/ItemDescription.tsx",
    "src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/PayAsset.tsx",
    "src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/ReceiveAsset.tsx",
    "src/screens/TerminalScreen/Contents/MerchantContent/components/Sheet/PriceInfoSheet.tsx",
    "src/screens/TerminalScreen/Contents/MerchantContent/services/merchantContent.service.ts",
]
KOTA_HAM_DOLAR = re.compile(r"`\$\$\{|'\$'\s*\+|style:\s*'currency'|^\s*\$\{|>\s*\$\{")


def y7_kapsam(yol):
    return (yol.startswith("src/") and yol.endswith((".ts", ".tsx")) and "/__tests__/" not in yol
            and not yol.startswith(Y7_DISI) and yol != GECIT_DOSYA)


def y7(yol, metin):
    """(b) ham mandal · (c) ham kota adı · (d) P1X adı — tek dosya."""
    isabet = []
    if yol.endswith(".json"):
        for no, satir in enumerate(metin.split("\n"), 1):
            if ":" in satir and P1X.search(satir.split(":", 1)[1]):
                isabet.append((yol, no, "p1x_adi"))
        return isabet
    if not y7_kapsam(yol):
        return []
    for no, satir in enumerate(yorumsuz(metin).split("\n"), 1):
        for m in HAM_MANDAL.finditer(satir):
            ad = m.group(1) or m.group(2) or ""
            if not re.search(r"filter", ad, re.IGNORECASE):
                isabet.append((yol, no, "ham_mandal"))
                break
        if KOTA_ADI.search(satir) and not KOTA_ADI_MUAF.search(satir) and not GECIT_CAGRI.search(satir):
            isabet.append((yol, no, "ham_kota_adi"))
        if yol.startswith(P1X_KOKLER) and P1X.search(HAM_MANDAL.sub("", satir)):  # mandal (b)'de sayılır
            isabet.append((yol, no, "p1x_adi"))
        if yol in KOTA_DOSYALARI and KOTA_HAM_DOLAR.search(satir):
            isabet.append((yol, no, "kota_ham_dolar"))
    return isabet


def y7_gecit(gecit, kur):
    """(a) küme iki kodu da taşır, gövde kümeyi büyük harfle okur, kurEtiketi geçitten geçer."""
    isabet = []
    kod = yorumsuz(gecit or "")
    kume = re.search(r"YUMUSAK_PARA_KODLARI[^=]*=\s*\[([^\]]*)\]", kod)
    if not kume or not all(re.search(rf"['\"]{k}['\"]", kume.group(1)) for k in ("P1X", "USD")):
        isabet.append((GECIT_DOSYA, 0, "gecit_bozuk:kume"))
    govde = re.search(r"export const yumusakParaMi\b[^;]*;", kod, re.S)
    if not govde or "YUMUSAK_PARA_KODLARI.includes(" not in govde.group(0) or "toUpperCase()" not in govde.group(0):
        isabet.append((GECIT_DOSYA, 0, "gecit_bozuk:govde"))
    kur_govde = re.search(r"export const kurEtiketi\b[^;]*;", yorumsuz(kur or ""), re.S)
    if not kur_govde or "yumusakParaMi(" not in kur_govde.group(0):
        isabet.append((KUR_DOSYA, 0, "gecit_bozuk:kurEtiketi"))
    return isabet


def y3(yol, metin):
    try:
        veri = json.loads(metin)
    except ValueError:
        return [(yol, 0, "json_okunamadi")]
    isabet = []

    def gez(d, iz):
        if isinstance(d, dict):
            for k, v in d.items():
                gez(v, f"{iz}.{k}")
        elif isinstance(d, list):
            for i, v in enumerate(d):
                gez(v, f"{iz}[{i}]")
        elif isinstance(d, str) and P1X.search(d):
            isabet.append((yol, iz, "ayna_p1x"))

    gez(veri, "")
    return isabet


MUTASYONLAR = [
    (y1, "src/sk/x/bicim.ts", "export const dolar = (n: number) => `$${n}`;", {"para_kopyasi:dolar"}),
    (y1, "src/sk/x/bicim.ts", "export function isaretliDolar(n) {}", {"para_kopyasi:isaretliDolar"}),
    (y1, "src/sk/x/bicim.ts", "export const kisaSayi = (n: number) => n;", set()),
    (y1, "src/sk/x/bicim.ts", "// export const dolar = 1", set()),
    (y1, TEK, "export const kisa = (u: number, d: ParaDili) => '';", set()),
    (y1, UC_KOPYA[1], "const g = tam.replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');", {"gruplama_kopyasi"}),
    (y2, "src/sk/a.tsx", "<Text>{`+${k}K P1X`}</Text>", {"p1x_dizesi"}),
    (y2, "src/sk/a.tsx", "const s = '1,500 P1X';", {"p1x_dizesi"}),
    (y2, "src/sk/a.tsx", "{tamSayi(d)} P1X", {"p1x_dizesi"}),
    (y2, "src/sk/a.tsx", "const toplamP1x = k.toplamP1x; const P1X_PER_DOLAR = 100;", set()),
    (y2, "src/sk/a.tsx", "/** 100 P1X = 1 $ */ const x = 1; // P1X adı görünmez", set()),
    (y2, "src/sk/para/yumusakPara.ts", "export const YUMUSAK_PARA_KODLARI = ['P1X', 'USD'];", set()),
    (y2, "src/sk/para/kurAdi.ts", "export const KOD = 'P1X';", {"p1x_dizesi"}),
    (y3, "src/sk/d/en.json", '{"a": "CLAIM %d P1X", "b": "Virtual $"}', {"ayna_p1x"}),
    (y3, "src/sk/d/en.json", '{"p1xBalance": "x", "b": "toplamP1x"}', set()),
    (y5, "src/store/a.ts", "finalCombo = state.combo * stats.usdMultiplier;", {"sanal_dolar_carpimi"}),
    (y5, "src/store/a.ts", "const x = stats?.usdMultiplier * combo;", {"sanal_dolar_carpimi"}),
    (y5, "src/store/a.ts", "const x = hamOdul * (100 + effects.usdMultiplier) / 100;", {"sanal_dolar_carpimi"}),
    (y5, "src/store/a.ts", "return goldBonusDegeri(stats.usdMultiplier); // combo * usdMultiplier eskiydi", set()),
    (y5, "src/a.tsx", "<Text>×{b.passives.usdMultiplier} USD Multiplier</Text>", {"ultimate_carpan_metni"}),
    (y5, "src/a.tsx", "{multiplier ? `${p.usdMultiplier}×` : ''}", {"ultimate_carpan_metni"}),
    (y5, "src/a.ts", "statLabel: 'Virtual $ Multiplier',", {"ultimate_carpan_metni"}),
    (y5, "src/a.ts", "description: 'Claim ettiğindeki sanal $ çarpanını katlar.',", {"ultimate_carpan_metni"}),
    (y5, "src/a.ts", "statLabel: 'Tap Multiplier', x: stats.mugetsuMultiplier * 2", set()),
    (y5, "src/x/en.json", '{"usd_multiplier": "Sanal $ Çarpanı"}', {"ultimate_carpan_metni"}),
    (y5, "src/localization/locales/en.json", '{"lfa": {"gold": {"bonusLine": "Gold bonus +{{p}}%"}}}', {"gold_tavani_yazilmamis"}),
    (y5, "src/localization/locales/tr.json", '{"lfa": {"gold": {"bonusLine": "Gold bonusu +%{{p}} · günde en çok 1.000 Gold"}}}', set()),
    # Y6 — CH P1X defteri (RN-p1x-ch)
    (y6, "src/screens/W/index.tsx", "<Text>{bilinenMetin(balance, b => '$' + formatNumberShort(b))}</Text>", set()),
    (y6, "src/screens/W/index.tsx", "const t = bilinenMetin(cuzdanBakiyesi(wallet), formatBalance);", {"p1x_ham_dolar"}),
    (y6, "src/screens/W/index.tsx", "value: '$' + formatNumberShort(position.marginUsd),", {"p1x_ham_dolar"}),
    (y6, "src/screens/W/index.tsx", "{bilinenMetin(wallet?.usdBalance, formatNumberShort)} USD", {"p1x_ham_dolar"}),
    (y6, "src/screens/W/index.tsx", "value: p1xKisa(position.marginUsd, dil),", set()),
    (y6, "src/screens/W/index.tsx", "entryPrice: '$' + formatSmartPrice(position.entryPrice),", set()),
    (y6, "src/screens/W/index.tsx", "export type P = { marginUsd: string; sizeUsd: string };", set()),
    (y6, "src/screens/W/index.tsx", "const pnl = Number(trade.pnlUsd) || 0;", set()),
    (y6, "src/screens/W/index.tsx", "message: `PnL: ${formatted.pnlUsd} (${formatted.pnlPercent})`,", set()),
    (y6, P1X_DOSYALARI[0], "import { useP1xGirdi } from '../../../sk/para/p1xGirdi';", set()),
    (y6, "src/sk/W/index.tsx", "value: '$' + formatNumberShort(position.marginUsd),", set()),
    (y6, "src/screens/MarketScreen/Action/MarginCard.tsx", "const s = getActiveDisplayBalance(data, 'MARKET');", set()),
    (y6, "src/screens/MarketScreen/Action/MarginCard.tsx", "<Text>{getActiveDisplayBalance(data, 'MARKET')} USD</Text>", set()),
    (y6, "src/screens/W/index.tsx", "<Text>{formatNumberShort(getActiveDisplayBalance(data))} USD</Text>", set()),
    (y6, P1X_DOSYALARI[0], "import { p1xKisa } from '../../sk/para/sanalDolar';\nconst a = `${isProfit ? '+' : ''}$${formatSmartPrice(Math.abs(pnl))}`;", {"p1x_dosyasi_dolar"}),
    (y6, P1X_DOSYALARI[0], "import { p1xKisa } from '../../sk/para/sanalDolar';\n<Text>Balance: {walletBalance} USD</Text>", {"p1x_dosyasi_dolar"}),
    (y6, P1X_DOSYALARI[0], "import { p1xKisa } from '../../sk/para/sanalDolar';\nlimitPrice: '$' + formatSmartPrice(order.price),", set()),
    (y6, P1X_DOSYALARI[0], "const x = 1;", {"p1x_yardimcisi_yok"}),
    (y6, P1X_DOSYALARI[0], "import {\n  p1xMetni,\n  seciliParaDili,\n} from '../../sk/para/sanalDolar';", set()),
    # Y7 — yumuşak para tek geçit (RN-merchant-p1x)
    (y7, "src/screens/T/a.tsx", "if (pair.quoteAsset === 'USD') return x;", {"ham_mandal"}),
    (y7, "src/screens/T/a.tsx", "filtered.filter(p => p.quoteAsset !== 'P1X');", {"ham_mandal"}),
    (y7, "src/components/a.tsx", "if ('USD' === normalizedQuote) {", {"ham_mandal"}),
    (y7, "src/screens/T/a.tsx", "switch (q) { case 'P1X': return 1; }", {"ham_mandal"}),
    (y7, "src/screens/T/a.tsx", "if (yumusakParaMi(pair.quoteAsset)) return x;", set()),
    (y7, "src/screens/T/a.tsx", "if (activeQuoteFilter === 'USD') {", set()),
    (y7, "src/screens/T/a.tsx", "const tab = activeTab === 'usd' ? 'USD' : 'ITEM';", set()),
    (y7, "src/screens/T/a.tsx", "// if (pair.quoteAsset === 'USD') eskiydi", set()),
    (y7, "src/screens/Admin/a.tsx", "if (pair.quoteAsset === 'USD') return x;", set()),
    (y7, "src/screens/T/a.tsx", "<Text>/ {pair.quoteItemName}</Text>", {"ham_kota_adi"}),
    (y7, "src/screens/T/a.tsx", "const quoteName = item.quoteItemName ?? '';", {"ham_kota_adi"}),
    (y7, "src/screens/T/a.tsx", "const quoteName = kurEtiketi(item.quoteItemName);", set()),
    (y7, "src/screens/T/a.tsx", "  quoteItemName: string | null;", set()),
    (y7, "src/screens/T/a.tsx", "  quoteItemName,", set()),
    (y7, "src/screens/T/a.tsx", "quoteItemName={activePair?.quoteItemName ?? null}", set()),
    (y7, "src/screens/T/a.tsx", "(p.quoteItemName && p.quoteItemName.toLowerCase().includes(query)),", set()),
    (y7, "src/screens/T/a.tsx", "if (currentPair.quoteItemName?.toLowerCase() === 'gold') {", set()),
    (y7, "src/screens/T/a.tsx", "const s = `${n} P1X`;", {"p1x_adi"}),
    (y7, "src/sk/a.tsx", "const s = '1,500 P1X';", set()),
    (y7, "src/localization/locales/en.json", '  "a": "Pay with P1X",', {"p1x_adi"}),
    (y7, "src/localization/locales/en.json", '  "P1X_KEY": "Virtual $",', set()),
    (y7, GECIT_DOSYA, "if (pair.quoteAsset === 'USD') return x;", set()),
    (y7, KOTA_DOSYALARI[0], "return `$${num.toLocaleString('en-US')}`;", {"kota_ham_dolar"}),
    (y7, KOTA_DOSYALARI[0], "value: '$' + formatPrice(p),", {"kota_ham_dolar"}),
    (y7, KOTA_DOSYALARI[0], "const s = n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });", {"kota_ham_dolar"}),
    (y7, KOTA_DOSYALARI[0], "            ${price.toLocaleString('en-US')}", {"kota_ham_dolar"}),
    (y7, KOTA_DOSYALARI[0], "<Text>${spread.toFixed(2)}</Text>", {"kota_ham_dolar"}),
    (y7, KOTA_DOSYALARI[0], "if (yumusakParaMi(q)) return p1xMetni(price, seciliParaDili());", set()),
    (y7, KOTA_DOSYALARI[0], "{t('terminalPro.volumeLabel', { value: `${v}` })}", set()),
    (y7, "src/screens/Baska/a.tsx", "return `$${num.toLocaleString('en-US')}`;", set()),
]


GECIT_IYI = ("export const YUMUSAK_PARA_KODLARI: readonly string[] = ['P1X', 'USD'];\n"
             "export const yumusakParaMi = (kod: string | null | undefined): boolean =>\n"
             "  kod != null && YUMUSAK_PARA_KODLARI.includes(kod.trim().toUpperCase());")
KUR_IYI = "export const kurEtiketi = (kod, itemAdi) =>\n  yumusakParaMi(kod) ? sanalKurEtiketi() : itemAdi ?? kod ?? '';"
GECIT_MUTASYONLARI = [
    (GECIT_IYI, KUR_IYI, set()),
    (GECIT_IYI.replace("['P1X', 'USD']", "['P1X']"), KUR_IYI, {"gecit_bozuk:kume"}),
    (GECIT_IYI.replace("['P1X', 'USD']", "['USD']"), KUR_IYI, {"gecit_bozuk:kume"}),
    (GECIT_IYI.replace("kod != null && YUMUSAK_PARA_KODLARI.includes(kod.trim().toUpperCase())", "false"), KUR_IYI, {"gecit_bozuk:govde"}),
    (GECIT_IYI.replace(".toUpperCase()", ""), KUR_IYI, {"gecit_bozuk:govde"}),
    (GECIT_IYI, KUR_IYI.replace("yumusakParaMi(kod)", "kod === 'USD'"), {"gecit_bozuk:kurEtiketi"}),
]


def mutasyon():
    kor = []
    for fn, yol, ornek, beklenen in MUTASYONLAR:
        bulunan = {ad for _y, _no, ad in fn(yol, ornek)}
        if bulunan != beklenen:
            kor.append(f"{fn.__name__} {ornek!r}: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    for gecit, kur, beklenen in GECIT_MUTASYONLARI:
        bulunan = {ad for _y, _no, ad in y7_gecit(gecit, kur)}
        if bulunan != beklenen:
            kor.append(f"y7_gecit: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    return kor


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8", errors="replace") as f:
        return f.read()


def server_vektorleri():
    """(metin | None, neden). None + 'yok' → ⚪; None + 'dosya' → 🔴."""
    ks = kardes_kaynak("Server")  # filo env'i (Blok 162)
    adaylar = [ks["kok"], os.path.join(KOK, "..", "Server")]
    kok = next((a for a in adaylar if a and os.path.exists(os.path.join(a, ".git"))), None)
    if not kok:
        return None, "yok"
    disk = os.path.join(kok, SERVER_YOL)
    if os.path.exists(disk):
        with open(disk, encoding="utf-8") as f:
            return f.read(), "disk"
    for ref in (ks["ref"], "origin/sk-sanal-dolar"):
        r = subprocess.run(["git", "-C", kok, "show", f"{ref}:{SERVER_YOL}"], capture_output=True, text=True)
        if r.returncode == 0:
            return r.stdout, ref
    return None, "dosya"


def main():
    liste = "--liste" in sys.argv[1:]
    kor = mutasyon()
    if kor:
        for k in kor:
            print(f"   {k}")
        bitir(KIRMIZI, f"sanal_dolar: dedektör kör — {len(kor)}/{len(MUTASYONLAR)} mutasyon yakalanmadı")

    kod = [y for y in izlenen_dosyalar("src/sk") if y.endswith((".ts", ".tsx")) and "/__tests__/" not in y]
    jsonlar = [y for y in izlenen_dosyalar("src/sk") if y.endswith(".json") and "/__tests__/" not in y]
    if len(kod) < EN_AZ_KOD or len(jsonlar) < EN_AZ_JSON:
        bitir(OLCULEMEDI, f"sanal_dolar: vakum — {len(kod)} kod / {len(jsonlar)} JSON (en az {EN_AZ_KOD}/{EN_AZ_JSON})")
    if not os.path.exists(os.path.join(KOK, TEK)):
        bitir(KIRMIZI, f"sanal_dolar: tek biçimleyici yok ({TEK})")

    kirmizi = []
    for y in kod:
        m = oku(y)
        kirmizi.extend(y1(y, m))
        kirmizi.extend(y2(y, m))
    y6_dosya = [y for y in izlenen_dosyalar("src") if y.startswith(P1X_KOKLER) and "/__tests__/" not in y]
    for y in y6_dosya:
        kirmizi.extend(y6(y, oku(y)))
    for y in P1X_DOSYALARI:
        if y not in y6_dosya:
            kirmizi.append((y, 0, "p1x_dosyasi_yok"))
    y7_dosya = [y for y in izlenen_dosyalar("src") if y7_kapsam(y)]
    gecit_cagri = 0
    for y in y7_dosya:
        m = oku(y)
        kirmizi.extend(y7(y, m))
        gecit_cagri += len(GECIT_CAGRI.findall(yorumsuz(m)))
    for y in TAVAN:
        if os.path.exists(os.path.join(KOK, y)):
            kirmizi.extend(y7(y, oku(y)))
    for y in KOTA_DOSYALARI:
        if y not in y7_dosya:
            kirmizi.append((y, 0, "kota_dosyasi_yok"))
    gecit_var = os.path.exists(os.path.join(KOK, GECIT_DOSYA))
    kirmizi.extend(y7_gecit(oku(GECIT_DOSYA) if gecit_var else "", oku(KUR_DOSYA)))
    if gecit_var and gecit_cagri < EN_AZ_GECIT:
        kirmizi.append((GECIT_DOSYA, 0, f"gecit_vakumu:{gecit_cagri}<{EN_AZ_GECIT}"))
    y5_dosya = [y for y in izlenen_dosyalar("src")
                if y.endswith((".ts", ".tsx", ".json")) and "/__tests__/" not in y and "/__contract__/" not in y]
    for y in y5_dosya:
        kirmizi.extend(y5(y, oku(y)))
    for y in TAVAN:
        if y not in y5_dosya:
            kirmizi.append((y, 0, "gold_tavani_dosyasi_yok"))
    ayna = []
    for y in jsonlar:
        ayna.extend(y3(y, oku(y)))

    sv, neden = server_vektorleri()
    vektor = "⚪ Server yok"
    if sv is not None:
        if sv == oku(AYNA):
            vektor = f"🟢 ayna = Server ({neden})"
        else:
            kirmizi.append((AYNA, 0, f"vektor_kaymasi:{neden}"))
            vektor = f"🔴 ayna ≠ Server ({neden})"
    elif neden == "dosya":
        kirmizi.append((AYNA, 0, "server_vektoru_yok"))
        vektor = "🔴 Server'da vektör dosyası yok"

    if liste or kirmizi:
        for y, no, ad in kirmizi + (ayna if liste else []):
            print(f"   {y}:{no} {ad}")
    tavan = borc("sanal_dolar_ayna").get("tavan")
    ozet = (f"{len(kod)} kod · {len(jsonlar)} JSON · Y1+Y2+Y5+Y6+Y7 {len(kirmizi)} ({len(y5_dosya)} dosya · Y6 {len(y6_dosya)} · Y7 {len(y7_dosya)}, geçit {gecit_cagri}) · ayna P1X {len(ayna)}"
            f" (tavan {tavan}) · vektör {vektor} · mutasyon {len(MUTASYONLAR) + len(GECIT_MUTASYONLARI)}/{len(MUTASYONLAR) + len(GECIT_MUTASYONLARI)}")
    if kirmizi:
        bitir(KIRMIZI, f"sanal_dolar: {ozet}")
    if tavan is None or len(ayna) > tavan:
        bitir(KIRMIZI, f"sanal_dolar: {ozet} — ayna borcu tavanı aştı/kayıtsız")
    if sv is None:
        bitir(OLCULEMEDI, f"sanal_dolar: {ozet}")
    if ayna:
        dus = f" · tavanı {len(ayna)}e düşür (borc.json)" if len(ayna) < tavan else ""
        bitir(BORC, f"sanal_dolar: {ozet}{dus}")
    bitir(YESIL, f"sanal_dolar: {ozet}")


if __name__ == "__main__":
    main()
