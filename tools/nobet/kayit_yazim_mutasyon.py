#!/usr/bin/env python3
"""Uyanış KAYDI ≠ KAPI mutasyon koşusu (RN Blok 246, T2 + T2b; elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI. C* kontrolleri eşdeğer değişikliktir:
hepsi YEŞİL kalmalı. Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
Denetçiler `__tests__/sk-uyanis/kayit-yazim.test.ts` içindeki K1–K7 bloklarıdır
(`jest -t`), yani mutant tam olarak sözü geçen kapıyı kırmızıya düşürmelidir.
Env gerekmez (kardeş depo okumaz).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
KAY = "src/sk/uyanis/servis/kayit.ts"
APP = "App.tsx"
TEST = "__tests__/sk-uyanis/kayit-yazim.test.ts"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]


def jest(k):
    return ["node_modules/.bin/jest", "--ci", "--silent", TEST, "-t", f"^{k} "]


DENETCI = {k: jest(k) for k in ("K1", "K2", "K3", "K4", "K5", "K6", "K7")}
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("V1 vuruş: eski koşul (önbellek bilinmiyor → çık)", KAY,
     "    if (!yazilir()) return;\n    const d = hesapKaydi.durum();\n",
     "    const d = hesapKaydi.durum();\n    if (d === 'bilinmiyor') return;\n", ("K1",)),
    ("V2 bitiş: eski koşul (bilinmiyor ∨ önbellek yok → çık)", KAY,
     "    if (!yazilir()) return;\n    if (hesapKaydi.durum() !== 'bilinmiyor' && onbellek) onbellek = { ...onbellek, durum: 'bitti' };\n",
     "    if (hesapKaydi.durum() === 'bilinmiyor' || !onbellek) return;\n    onbellek = { ...onbellek, durum: 'bitti' };\n", ("K1",)),
    ("V3 vuruş: oturum koşulu kalkar", KAY,
     "    if (!yazilir()) return;\n    const d = hesapKaydi.durum();\n", "    const d = hesapKaydi.durum();\n", ("K2",)),
    ("V4 bitiş: oturum koşulu kalkar", KAY,
     "    if (!yazilir()) return;\n    if (hesapKaydi.durum() !== 'bilinmiyor'",
     "    if (hesapKaydi.durum() !== 'bilinmiyor'", ("K2",)),
    ("G1 açılış garantisi çağrısı silinir (acilisKaydi)", KAY,
     "Promise.all([hesapKaydi.yukle(), bitisiGarantile()])", "Promise.all([hesapKaydi.yukle()])", ("K4",)),
    ("G2 App.tsx açılış çağrısı silinir", APP,
     "    if (!loading) acilisKaydi();\n", "    if (!loading) return;\n", ("K4",)),
    ("G3 garanti hesap başına bir kez değil", KAY,
     "  if (!u || garantiUid === u) return false;", "  if (!u) return false;", ("K4",)),
    ("G4 cihaz işareti okunmaz", KAY,
     "  if (!(await cihazBitti())) return false;\n  garantiUid = u;", "  garantiUid = u;", ("K4",)),
    ("G5 okunamadı = bitmedi sayılır", KAY,
     "r.hata || r.veri?.completed !== false", "r.veri?.completed === true", ("K4",)),
    ("G6 oturum değişimi denetlenmez", KAY,
     "  if (api.uid() !== u || r.hata", "  if (r.hata", ("K4",)),
    ("G7 garanti oturumsuz da okur", KAY,
     "  if (!u || garantiUid === u) return false;", "  if (garantiUid === u && u) return false;", ("K2",)),
    ("K1m kapı uid'ye bağlanır", KAY,
     "    yayinda: YAYINDA,\n", "    yayinda: YAYINDA || api.uid() != null,\n", ("K3",)),
    ("K2m vuruş bilinmiyor önbelleği basladi yapar", KAY,
     "    if (d === 'yok' && onbellek) onbellek = { ...onbellek, durum: 'basladi' };",
     "    if (onbellek) onbellek = { ...onbellek, durum: 'basladi' };\n    else if (api.uid()) onbellek = { uid: api.uid() as string, durum: 'basladi' };", ("K3",)),
    ("K3m bitiş bilinmiyor önbelleği bitti yapar", KAY,
     "    if (hesapKaydi.durum() !== 'bilinmiyor' && onbellek) onbellek = { ...onbellek, durum: 'bitti' };",
     "    onbellek = { uid: api.uid() as string, durum: 'bitti' };", ("K3",)),
    ("K4m önbellek başka hesabınkini sayar", KAY,
     "onbellek && u && onbellek.uid === u ? onbellek.durum", "onbellek && u ? onbellek.durum", ("K3",)),
    # T2b — son vuruş complete'ten önce (K5) · probe yalıtımı (K6)
    ("B1 garanti beat'i düşer", KAY,
     "  await api.vurusGonder(SON_VURUS);\n", "", ("K5",)),
    ("B2 sıra ters: complete beat'ten önce", KAY,
     "  await api.vurusGonder(SON_VURUS);\n  if (api.uid() !== u) return false;\n  gunluk('complete (açılış garantisi)');\n  await api.tamamlaGonder();\n",
     "  await api.tamamlaGonder();\n  await api.vurusGonder(SON_VURUS);\n  if (api.uid() !== u) return false;\n  gunluk('complete (açılış garantisi)');\n", ("K5",)),
    ("B3 beat beklenmez", KAY, "  await api.vurusGonder(SON_VURUS);\n", "  api.vurusGonder(SON_VURUS);\n", ("K5",)),
    ("B4 beat sonrası oturum denetlenmez", KAY,
     "  await api.vurusGonder(SON_VURUS);\n  if (api.uid() !== u) return false;\n", "  await api.vurusGonder(SON_VURUS);\n", ("K5",)),
    ("P1 yazma kuralında probe yok", KAY,
     "api.uid() != null && uyanisProbu.baslangic() == null", "api.uid() != null", ("K6",)),
    ("P2 garantide probe yok", KAY, "  if (uyanisProbu.baslangic() != null) return false;\n", "", ("K6",)),
    # K7 — garanti yalnız uyanışı bitiren uid'de (KARAR 16)
    ("U1 uid karşılaştırması yok sayılır", KAY, "  if ((await cihazBitirenUid()) !== u) return false;\n", "", ("K7",)),
    ("U2 tamamla uid yazmaz", KAY, "    if (bitiren && yazilir()) AsyncStorage.setItem(CIHAZ_UID_ANAHTARI, bitiren).catch(() => {});\n", "", ("K7",)),
    ("U3 saklı uid yoksa da koşar (eski kurulum)", KAY, "(await cihazBitirenUid()) !== u", "((await cihazBitirenUid()) ?? u) !== u", ("K7",)),
    ("C1 kontrol: yorum sözcüğü", KAY, "Kapının kararı (`kapiAcik`, `YAYINDA`, önbellek anlamı) DEĞİŞMEDİ",
     "Kapının kararı (`kapiAcik` · `YAYINDA` · önbellek anlamı) DEĞİŞMEDİ", ()),
    ("C2 kontrol: kanıt satırı isteğin ardından", KAY,
     "    gunluk(`beat ${v}`);\n    api.vurusGonder(v);\n", "    api.vurusGonder(v);\n    gunluk(`beat ${v}`);\n", ()),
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
        if eski not in orijinal:
            print(f"?? {ad}: çapa bulunamadı ({dosya})")
            gecersiz += 1
            continue
        yaz(dosya, orijinal.replace(eski, yeni, 1))
        try:
            if kos(TSC) != 0:
                print(f"-- {ad}: derlenmedi → GEÇERSİZ")
                gecersiz += 1
                continue
            sonuc = {k: kos(DENETCI[k]) for k in (denetciler or DENETCI.keys())}
            if not denetciler:  # kontrol: hepsi yeşil kalmalı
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
