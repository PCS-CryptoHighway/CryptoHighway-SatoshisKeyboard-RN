#!/usr/bin/env python3
"""Uyanış tek kaynak mutasyon koşusu (KARAR 88 aynası, RN Blok 157; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI. `Y*` satırları sahte pozitif
sınavıdır: davranışı değiştirmeyen düzenlemede HER denetçi YEŞİL kalmalı.
  `nobet` = `tools/nobet/uyanis_tek_kaynak.py` (`SK_IOS_KOK`/`SK_IOS_REF` ortamdan; iOS ⊇ 143)
  `jest`  = `__tests__/sk-uyanis/tek-kaynak.test.tsx`
  `ayna`  = `tools/nobet/sk_uyanis_ayna.py` (`ayna.mjs --dogrula`)
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
ARCADE = "src/sk/uyanis/ekran/Arcade.tsx"
STRIKE = "src/sk/uyanis/ekran/Strike.tsx"
METIN = "src/sk/uyanis/metin.ts"
EN = "src/sk/uyanis/dil/en.json"
TR = "src/sk/uyanis/dil/tr.json"
AYNA = "tools/sk-uyanis/ayna.mjs"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/uyanis_tek_kaynak.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/sk-uyanis/tek-kaynak.test.tsx"],
    "ayna": ["python3", "tools/nobet/sk_uyanis_ayna.py"],
}
NJ = ("nobet", "jest")
KENDI = "if (!durum || !(durum.connected || durum.account.linked) || ad === '') return ut('uyanis.tablo.sen');"
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # U1/U2 (a) Arcade tek kaynak
    ("U1a sonuç cümlesi uyanış literaline döner", ARCADE, "'sk.arcade.gitti.kucuk' : 'sk.arcade.gitti'",
     "'sk.arcade.gitti.kucuk' : 'uyanis.arcade.gitti'", NJ),
    ("U1b yön sözü uyanış literaline döner", ARCADE, "ut(t === 'up' ? 'sk.arcade.up' : 'sk.arcade.down')",
     "ut(t === 'up' ? 'uyanis.arcade.up' : 'sk.arcade.down')", NJ),
    ("U2a havuz satırı sabit söz", ARCADE, "{tarafMetni('up') + ' ' + dolarMetni(tur.pools.up",
     "{'UP' + ' ' + dolarMetni(tur.pools.up", ("nobet",)),
    ("U2b TR katalog sözü iOS'tan kayar", TR, '"sk.arcade.up": "YUKARI"', '"sk.arcade.up": "Yukarı"', ("nobet", "jest", "ayna")),
    ("U2c küçük taraf cümlesi düşer", ARCADE, "g.outcome === 'win' && g.jackpot === true ? 'sk.arcade.gitti.kucuk'",
     "g.outcome === 'win' && g.jackpot === false ? 'sk.arcade.gitti.kucuk'", ("jest",)),
    # U3 (c) kendi satırı
    ("U3a bağlı hesap (linked) ad almaz", STRIKE, KENDI,
     "if (!durum || !durum.connected || ad === '') return ut('uyanis.tablo.sen');", NJ),
    ("U3b ad kırpılmaz", STRIKE, "const ad = kullaniciAdi?.trim() ?? '';", "const ad = kullaniciAdi ?? '';", NJ),
    ("U3c satır hep YOU/SEN", STRIKE, "{kendiAdi(cuzdan, kullaniciAdi)}", "{ut('uyanis.tablo.sen')}", NJ),
    ("U3d boş ad yedeğe düşmez", STRIKE, KENDI,
     "if (!durum || !(durum.connected || durum.account.linked)) return ut('uyanis.tablo.sen');", ("jest",)),
    ("U3e misafir de ad görür", STRIKE, KENDI, "if (ad === '') return ut('uyanis.tablo.sen');", NJ),
    ("U3f TR yedek eski söz", TR, '"uyanis.tablo.sen": "SEN"', '"uyanis.tablo.sen": "Sen"', ("nobet", "jest", "ayna")),
    # U4 zaman
    ("U4 başlık sabit 24 saat", STRIKE, "utf('uyanis.tablo.baslik', saatMetni(alan.windowHours",
     "utf('uyanis.tablo.baslik', saatMetni(24", ("nobet",)),
    # U6 çoğul
    ("U6a çoğul kapısı tekili seçmez", METIN, "`${anahtar}#${n === 1 ? 'one' : 'other'}`", "`${anahtar}#other`", ("jest",)),
    ("U6b sayaç düz biçime döner", STRIKE, "{ucogul('uyanis.tablo.canli', alan.playersLive)}",
     "{utf('uyanis.tablo.canli#other', String(alan.playersLive))}", NJ),
    ("U6c EN tekil satırı iOS'tan kayar", EN, '"uyanis.tablo.canli#one": "%d player live"',
     '"uyanis.tablo.canli#one": "%d players live"', ("nobet", "jest", "ayna")),
    # Üreteç
    ("A1 ayna katalog sözünü almaz", AYNA, " || ARCADE_KATALOG.includes(k)),", "),", ("ayna",)),
    ("A2 ayna çoğulu almaz", AYNA, "const UYANIS_COGULLAR = ['uyanis.tablo.canli'];", "const UYANIS_COGULLAR = [];", ("ayna",)),
    # Sahte pozitif sınavı (YEŞİL kalmalı)
    ("Y1 kendiAdi yüklemi eşdeğer yazım", STRIKE, KENDI,
     "if (!durum || !(durum.account.linked || durum.connected) || ad.length === 0) return ut('uyanis.tablo.sen');", ("nobet", "jest")),
    ("Y2 yön sözü eşdeğer dal", ARCADE, "ut(t === 'up' ? 'sk.arcade.up' : 'sk.arcade.down')",
     "ut(t !== 'up' ? 'sk.arcade.down' : 'sk.arcade.up')", ("nobet", "jest")),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in liste:
        sahte = ad.startswith("Y")
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme) — sayılmadı", flush=True)
            gecersiz += 1
            continue
        sonuc = {}
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = kos(TSC) == 0
            if derlendi:
                for d in denetciler:
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
            continue
        if sahte:
            kirmizi = [d for d, k in sonuc.items() if k != 0]
            if kirmizi:
                print(f"{ad}: SAHTE POZİTİF ({', '.join(kirmizi)} kırmızı)", flush=True)
            else:
                olen += 1
                print(f"{ad}: yeşil kaldı ✓", flush=True)
            continue
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            print(f"{ad}: YAŞADI ({', '.join(yasayan)} yeşil)", flush=True)
        else:
            olen += 1
            print(f"{ad}: öldü ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nTUTTU {olen}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/sk-uyanis"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
