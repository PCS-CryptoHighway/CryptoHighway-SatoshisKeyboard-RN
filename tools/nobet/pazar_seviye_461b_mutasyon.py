#!/usr/bin/env python3
"""Pazar seviye 461b (Server 425a tüketicisi, onay 101) mutasyon koşusu — elle koşulur, nöbet değil.

Her mutasyon tek çapayı değiştirir; denetçi `__tests__/sk-aktarim/pazar-seviye.test.ts` KIRMIZI vermeli,
yeşil kalırsa mutasyon YAŞADI. Mutantlar sözdizimce geçerlidir (babel-jest tip denetlemez; tsc ayrıca
`tools/nobet/tsc_nobet.sh`te). Dosya her durumda geri yazılır; koşu sürerken bu dosyalar düzenlenmez
(mutation-concurrent-edit-loss). Karne `pazar-seviye-461b-mutasyon-karnesi.txt`.
"""
import pathlib
import subprocess
import sys

KOK = pathlib.Path(subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip())
KARNE = KOK / "tools/nobet/pazar-seviye-461b-mutasyon-karnesi.txt"
JEST = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/sk-aktarim/pazar-seviye.test.ts"]
TUR = "src/services/inventory/inventory.types.ts"
HATA = "src/services/inventory/aktarimHata.ts"
BOS = "src/components/Sheet/InventoryEmptyState.tsx"
GOVDE = "src/components/Sheet/InventoryBody.tsx"
ILAN = "src/components/Sheet/OpenMerchantBody.tsx"
MERCHANT = "src/screens/TerminalScreen/Contents/MerchantContent/components/Action/index.tsx"
EN = "src/localization/locales/en.json"
TR = "src/localization/locales/tr.json"
M = [
    # (ad, dosya, eski, yeni)
    ("B1 EN baytı kayar", EN, "Items of a higher tier or level stay", "Items of higher tier or level stay"),
    ("B2 TR baytı kayar", TR, "Pazarda yalnız Standard +0", "Pazarda sadece Standard +0"),
    ("R1 +0 satırı da reddedilir", TUR, "(item.level ?? 0) > 0 &&\n  (item.availableQuantity", "(item.level ?? 0) >= 0 &&\n  (item.availableQuantity"),
    ("R2 adet şartı düşer", TUR, "  (item.availableQuantity ?? item.quantity ?? 0) > 0 &&\n  item.itemCode !== ITEM_CODES.GOLD &&\n  aktarilabilir(item);",
     "  item.itemCode !== ITEM_CODES.GOLD &&\n  aktarilabilir(item);"),
    ("R3 GOLD şartı düşer", TUR, "  item.itemCode !== ITEM_CODES.GOLD &&\n  aktarilabilir(item);", "  aktarilabilir(item);"),
    ("R4 aktarım şartı düşer", TUR, "  item.itemCode !== ITEM_CODES.GOLD &&\n  aktarilabilir(item);", "  item.itemCode !== ITEM_CODES.GOLD;"),
    ("K1 kod adı kayar", TUR, "SEVIYELI_ILAN_KODU = 'LEVELED_ITEM_NOT_TRADABLE'", "SEVIYELI_ILAN_KODU = 'LEVELED_ITEM'"),
    ("H1 kod süzgeci düşer", HATA, "hata?.backendCode === SEVIYELI_ILAN_KODU ?", "hata ?"),
    ("H2 sunucu sözü yok sayılır", HATA, "? aktarimHataMetni(hata, dil, yedek) : null", "? yedek : null"),
    ("Y1 boş hâl sebebi seçmez", BOS, "t(seviyeli ? 'market.leveled.reject' : 'inventory.empty.description')", "t(seviyeli ? 'inventory.empty.description' : 'inventory.empty.description')"),
    ("Y2 gövde seviyeyi aramaz", GOVDE, "list.some(seviyeliIlanRedi)", "list.some(() => false)"),
    ("Y3 gövde bayrağı geçmez", GOVDE, "<InventoryEmptyState seviyeli={seviyeliVar} />", "<InventoryEmptyState />"),
    ("Y4 ilan aç genel hataya düşer", ILAN, "seviyeliIlanHataMetni(ae, aktarimDili(i18n.language), t('market.leveled.reject'))", "seviyeliIlanHataMetni(ae, aktarimDili(i18n.language), t('openMerchant.errors.unknown'))"),
    ("Y5 Merchant LIMIT ham mesaj", MERCHANT, "          message:\n            seviyeliIlanHataMetni(appError, aktarimDili(i18n.language), t('market.leveled.reject')) ??\n            (appError?.message || t('action.errors.limitOrderFailed')),",
     "          message: appError?.message || t('action.errors.limitOrderFailed'),"),
    ("Y6 Merchant MARKET genel anahtar", MERCHANT, "      const seviyeli = seviyeliIlanHataMetni(appError, aktarimDili(i18n.language), t('market.leveled.reject'));",
     "      const seviyeli = seviyeliIlanHataMetni(appError, aktarimDili(i18n.language), t('errors.backend.unknown'));"),
]


def kos() -> int:
    return subprocess.run(JEST, cwd=KOK, capture_output=True, text=True).returncode


def main() -> int:
    if kos() != 0:
        print("taban yeşil değil — sınav geçersiz")
        return 1
    satirlar, yasayan = [], 0
    for ad, f, a, b in M:
        p = KOK / f
        asil = p.read_bytes()
        t = asil.decode("utf-8")
        if t.count(a) != 1:
            satirlar.append(f"⚪ {ad}: çapa {t.count(a)} kez (tek olmalı)")
            yasayan += 1
            continue
        try:
            p.write_text(t.replace(a, b, 1), encoding="utf-8")
            rc = kos()
        finally:
            p.write_bytes(asil)
        oldu = rc != 0
        yasayan += 0 if oldu else 1
        satirlar.append(f"{'🟢 öldü' if oldu else '🔴 YAŞADI'} {ad}")
    ozet = f"{len(M) - yasayan}/{len(M)} öldü"
    KARNE.write_text("# pazar seviye 461b mutasyon karnesi\n" + "\n".join(satirlar) + f"\n{ozet}\n", encoding="utf-8")
    print("\n".join(satirlar))
    print(ozet)
    return 0 if yasayan == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
