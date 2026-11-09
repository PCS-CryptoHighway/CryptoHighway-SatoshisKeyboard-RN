#!/usr/bin/env python3
"""`sheet_dinamik_boy` + `bilgi-panel.test.tsx` mutasyon koşusu (RN X90; elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc`: derlenmeyen mutant GEÇERSİZ sayılır. Derlenenlerde
listelenen HER denetçi KIRMIZI vermeli; biri yeşil kalırsa YAŞADI. C* eşdeğer değişiklik: YEŞİL kalmalı.
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
B = "src/sk/bilgi/SkBilgiSayfasi.tsx"
T = "src/sk/terminal/bilesen/SkTerminalBilgi.tsx"
H = "src/components/Sheet/index.tsx"
R = "src/screens/ResetPasswordScreen/ResetPasswordBottomSheet.tsx"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/sheet_dinamik_boy.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "--no-cache", "src/sk/bilgi/__tests__/bilgi-panel.test.tsx"],
}
NJ = ("nobet", "jest")
KAY = "const Kaydirici = disKapat ? ScrollView : BottomSheetScrollView;"
M = [
    ("M1 ⓘ kök kusur: hep düz ScrollView", B, KAY, "const Kaydirici = ScrollView;", NJ),
    ("M2 dal ters", B, KAY, "const Kaydirici = disKapat ? BottomSheetScrollView : ScrollView;", NJ),
    ("M3 gövdeye düz ScrollView etiketi", B, '      <Pressable\n        testID="sk-bilgi-kapat"', '      <ScrollView />\n      <Pressable\n        testID="sk-bilgi-kapat"', ("nobet",)),
    ("M4 ⓘ dinamik kapanır", B, "  enableDynamicSizing: true,", "  enableDynamicSizing: false,", NJ),
    ("M5 tavan %72 değil", B, ".height * 0.72", ".height * 0.9", NJ),
    ("M6 alt güvenli alan düşer", B, "paddingBottom: 24 + altBosluk", "paddingBottom: 24", ("nobet",)),
    ("M7 SheetHost varsayılan durak ekler", H, "if (present.enableDynamicSizing && !present.snapPoints?.length) return [];", "", NJ),
    ("M8 sabit durak eklenir (X89 hâli)", B, "  allowBackdropClose: true,\n  wrapWithBase", "  snapPoints: ['72%'],\n  allowBackdropClose: true,\n  wrapWithBase", ("jest",)),
    ("M9 terminal elle dinamik", T, "bilgiPaneliSecenekleri(),", "{ ...bilgiPaneliSecenekleri(), enableDynamicSizing: true },", ("nobet",)),
    ("M10 terminal seçeneği düşürür", T, "bilgiPaneliSecenekleri(),", "{ allowBackdropClose: true, wrapWithBase: false },", ("jest",)),
    ("M11 terminal gövdeye kapat verir", T, "<SkBilgiGovdesi id={id} sayfa={sayfa} canli={[]} />", "<SkBilgiGovdesi id={id} sayfa={sayfa} canli={[]} kapat={() => {}} />", NJ),
    ("M12 bayraksız modal düz ScrollView", R,
     ["<BottomSheetView style={[styles.container]}>", "</BottomSheetView>", "import { BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';"],
     ["<ScrollView style={[styles.container]}>", "</ScrollView>", "import { BottomSheetModal } from '@gorhom/bottom-sheet';\nimport { ScrollView } from 'react-native';"],
     ("nobet",)),
    ("C1 kontrol: yorum değişir", B, "panel hiç açılmaz.", "panel hiç açılmıyor.", ()),
    ("C2 kontrol: yorumda yasak sözcük", B, "// Boyu ve kaydırmayı", "// <ScrollView enableDynamicSizing: true yorumda sayılmaz. Boyu ve kaydırmayı", ()),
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
    for ad, dosya, eski, yeni, denetciler in M:
        orijinal = oku(dosya)
        eskiler = eski if isinstance(eski, list) else [eski]
        yeniler = yeni if isinstance(yeni, list) else [yeni]
        if any(e not in orijinal for e in eskiler):
            print(f"?? {ad}: çapa bulunamadı ({dosya})")
            gecersiz += 1
            continue
        degisen = orijinal
        for e, y in zip(eskiler, yeniler):
            degisen = degisen.replace(e, y, 1)
        yaz(dosya, degisen)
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
            yaz(dosya, orijinal)
    print("geri alma tabanı:", {k: kos(v) for k, v in DENETCI.items()})
    print(f"SONUÇ: öldü {oldu} · yaşadı {yasadi} · geçersiz {gecersiz} · kontrol kırmızı {kontrol_kirmizi}")
    sys.exit(0 if yasadi == 0 and gecersiz == 0 and kontrol_kirmizi == 0 else 1)


if __name__ == "__main__":
    main()
