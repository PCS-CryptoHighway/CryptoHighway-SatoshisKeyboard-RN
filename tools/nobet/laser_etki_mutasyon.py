#!/usr/bin/env python3
"""LFA Laser eşya etkisi — mutasyon koşusu (RN Blok 338 · KARAR 106 · 111; elle koşulur, nöbet değil).
Her mutasyon bir ya da birkaç çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant GEÇERSİZ sayılır
(öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI vermeli — biri yeşil kalırsa mutasyon YAŞADI.
C* kontrolleri eşdeğer değişikliktir: hepsi YEŞİL kalmalı. Dosyalar her durumda geri yazılır.
Koşu sürerken bu dosyalar düzenlenmez (geri yazma okunan hâli yazar).
  `nobet` = `tools/nobet/laser_etki.py` · `jest` = `src/store/LFA/__tests__/laser.test.tsx`
Ölçüm dışı: Server `item.blueprint.ts` önkoşulu (N4, Server deposu) — bu depodan mutasyonla sınanmaz.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
STO = "src/store/LFA/LFA3Store.ts"
SLO = "src/components/LFAGame/ItemSlots.tsx"
HUD = "src/components/LFAGame/HUD.tsx"
LE = "src/localization/locales/en.json"
LT = "src/localization/locales/tr.json"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/laser_etki.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/store/LFA/__tests__/laser.test.tsx"],
}
NJ = ("nobet", "jest")
N = ("nobet",)
M = [
    # (ad, [(dosya, eski, yeni), ...], denetçiler; None = kontrol)
    ("M1 dokunuşa crit zarı döner (Math.random() < 0.05 → ×10)", [
        (STO, "        const comboGain = state.baseCpt;\n",
         "        const comboGain = Math.random() < 0.05 ? state.baseCpt * 10 : state.baseCpt;\n")], NJ),
    ("M2 ItemSlots yine LFA3Store equippedItems'ı okur", [
        (SLO, "import { useEquippedLFAItems } from '../../hook/LFA/lfa.hook';\n",
         "import { useEquippedLFAItems } from '../../hook/LFA/lfa.hook';\nimport { useLFAGameStore } from '../../store/LFA/LFA3Store';\n"),
        (SLO, "  const { data } = useEquippedLFAItems();\n",
         "  const { data } = useEquippedLFAItems();\n  const eskiYuk = useLFAGameStore(s => s.equippedItems) as unknown as ILFAGameItem[];\n"),
        (SLO, "    (data?.data ?? []).forEach(item => {", "    [...(data?.data ?? []), ...eskiYuk].forEach(item => {")], NJ),
    ("M3 EN loadoutBody'ye '+1 CPS' geri gelir", [
        (LE, "Each item's own line is on its card in that list.", "Each item's own line is on its card in that list. Momentum gives +1 CPS.")], N),
    ("M4 TR loadoutBody'ye 'Critical Overdrive' adı girer", [
        (LT, "Her eşyanın kendi cümlesi o listedeki kartında durur.", "Her eşyanın kendi cümlesi o listedeki kartında durur, Critical Overdrive dahil.")], N),
    ("M5 HUD momentum bonusu geri çizilir", [
        (HUD, "  const baseCpt = useLFAGameStore(state => state.baseCpt);\n",
         "  const baseCpt = useLFAGameStore(state => state.baseCpt);\n  const momentumCpsBonus = useLFAGameStore(state => state.momentumCpsBonus);\n"),
        (HUD, "            <Text style={styles.statValue}>{baseCps}</Text>\n",
         "            <Text style={styles.statValue}>{baseCps}</Text>\n            {momentumCpsBonus > 0 && <Text style={styles.statValue}>(+{momentumCpsBonus})</Text>}\n")], NJ),
    ("M6 saniyede Prism ×1.5 döner", [
        (STO, "        const comboFromCps = state.totalCps * deltaTime;", "        const comboFromCps = state.totalCps * deltaTime * 1.5;")], NJ),
    ("M7 çevrimdışında Prism ×1.5 döner", [
        (STO, "        const earned = Math.floor(state.baseCps * elapsedSeconds);", "        const earned = Math.floor(state.baseCps * elapsedSeconds * 1.5);")], NJ),
    ("M8 lazer alımında eski momentum CPS'e eklenir", [
        (STO, "          totalCps: newBaseCps,\n", "          totalCps: newBaseCps + state.momentumCpsBonus,\n")], NJ),
    ("M9 ItemSlots kendi renk kopyasını kullanır (tek kaynak bozulur)", [
        (SLO, "import { getItemColor, openLoadoutSheet } from '../Sheet/LoadoutBody';\n",
         "import { openLoadoutSheet } from '../Sheet/LoadoutBody';\nconst renk = (item: ILFAGameItem): string => item.metadata?.color ?? '#00FFFF';\n"),
        (SLO, "  const color = getItemColor(item);", "  const color = renk(item);")], N),
    ("M10 yuva adı harf oyunuyla kısalır (split)", [
        (SLO, "            {esyaAdi(item.itemCode, item.name)}", "            {esyaAdi(item.itemCode, item.name).split(' ')[0]}")], NJ),
    ("M11 ITEM_COLORS @deprecated işareti düşer", [
        (STO, " * @deprecated RN Blok 338: eşya rengi tek kaynak", " * RN Blok 338: eşya rengi tek kaynak")], N),
    ("M12 persist alanı equippedItems partialize'dan düşer (cihaz kaydı uyumu)", [
        (STO, "        equippedItems: state.equippedItems,\n", "")], N),
    ("M13 EN offlineBody'ye Momentum inkâr cümlesi döner", [
        (LE, "When you open the app, offline combo is added automatically.\"",
         "When you open the app, offline combo is added automatically. The Momentum bonus does not work while offline.\"")], N),
    ("M14 HUD yetim lfa.hud.momentum anahtarını okur", [
        (HUD, "import React from 'react';\n", "import React from 'react';\nimport i18next from 'i18next';\n"),
        (HUD, "          <Text style={styles.statLabel}>CPT</Text>\n",
         "          <Text style={styles.statLabel}>CPT</Text>\n          <Text>{i18next.t('lfa.hud.momentum', { seconds: 60 })}</Text>\n")], NJ),
    ("M15 Laser'da Prism adıyla çarpan cümlesi (EN goalBody)", [
        (LE, "Build combo, buy lasers, grow stronger", "Prism Refractor gives 1.5x. Build combo, buy lasers, grow stronger")], N),
    ("C1 kontrol: ItemSlots yorum satırı değişir (eşdeğer)", [
        (SLO, " * KARAR 105), renk", " *  KARAR 105), renk")], None),
]


def oku(p):
    with open(os.path.join(KOK, p), encoding="utf-8") as f:
        return f.read()


def yaz(p, s):
    with open(os.path.join(KOK, p), "w", encoding="utf-8") as f:
        f.write(s)


def kos(cmd):
    return subprocess.run(cmd, cwd=KOK, capture_output=True, text=True).returncode


def main():
    print("taban:", {k: kos(v) for k, v in DENETCI.items()}, "tsc", kos(TSC))
    oldu = yasadi = gecersiz = kontrol_kirmizi = 0
    for ad, degisiklikler, denetciler in M:
        dosyalar = sorted({d for d, _, _ in degisiklikler})
        orijinal = {d: oku(d) for d in dosyalar}
        yeni = dict(orijinal)
        capa_yok = False
        for d, eski, ye in degisiklikler:
            if eski not in yeni[d]:
                print(f"?? {ad}: çapa bulunamadı ({d})")
                capa_yok = True
                break
            yeni[d] = yeni[d].replace(eski, ye, 1)
        if capa_yok:
            gecersiz += 1
            continue
        for d in dosyalar:
            yaz(d, yeni[d])
        try:
            if kos(TSC) != 0:
                print(f"-- {ad}: derlenmedi → GEÇERSİZ")
                gecersiz += 1
                continue
            sonuc = {k: kos(DENETCI[k]) for k in (denetciler or DENETCI.keys())}
            if not denetciler:
                if all(v == 0 for v in sonuc.values()):
                    print(f"ok {ad}: yeşil kaldı {sonuc}")
                else:
                    print(f"!! {ad}: KONTROL KIRMIZI {sonuc}")
                    kontrol_kirmizi += 1
                continue
            if all(v != 0 for v in sonuc.values()):
                print(f"++ {ad}: öldü {sonuc}")
                oldu += 1
            else:
                print(f"!! {ad}: YAŞADI {sonuc}")
                yasadi += 1
        finally:
            for d in dosyalar:
                yaz(d, orijinal[d])
    print("geri alma tabanı:", {k: kos(v) for k, v in DENETCI.items()})
    print(f"SONUÇ: öldü {oldu} · yaşadı {yasadi} · geçersiz {gecersiz} · kontrol kırmızı {kontrol_kirmizi}")
    sys.exit(0 if yasadi == 0 and gecersiz == 0 and kontrol_kirmizi == 0 else 1)


if __name__ == "__main__":
    main()
