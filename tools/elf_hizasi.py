#!/usr/bin/env python3
"""16 KB sayfa hizası denetimi (Google Play, targetSdk 35+).

Bir APK/AAB (ya da tek .so) içindeki 64-bit yerel kütüphanelerin her PT_LOAD
bölütünün hizası (p_align) 16 KB (2**14) ya da üstü olmalı. Aksi hâlde
uygulama 16 KB sayfalı cihazlarda açılmaz.

objdump'a bağımlı değildir: ELF program başlıkları doğrudan okunur, böylece
Mac'te ve CI'da (Linux) aynı sonucu verir.

Kullanım:  python3 tools/elf_hizasi.py <app.aab|app.apk|lib.so> [...]
Çıkış   :  0 hepsi hizalı · 1 hizasız kütüphane var · 2 girdi yok/okunamadı
           (2 = "ölçülemedi": yeşil sayılmaz).
"""
import struct
import sys
import zipfile

ESIK = 1 << 14  # 16 KB
PT_LOAD = 1


def load_hizalari(veri: bytes):
    """ELF'teki her PT_LOAD'un p_align değeri. ELF değilse None."""
    if len(veri) < 64 or veri[:4] != b"\x7fELF":
        return None
    sinif, endian = veri[4], veri[5]
    if sinif != 2:  # yalnız ELF64; 32-bit ABI'ler 16 KB kuralı dışında
        return []
    e = "<" if endian == 1 else ">"
    e_phoff = struct.unpack_from(e + "Q", veri, 0x20)[0]
    e_phentsize, e_phnum = struct.unpack_from(e + "HH", veri, 0x36)
    hizalar = []
    for i in range(e_phnum):
        o = e_phoff + i * e_phentsize
        p_type = struct.unpack_from(e + "I", veri, o)[0]
        if p_type == PT_LOAD:
            hizalar.append(struct.unpack_from(e + "Q", veri, o + 0x30)[0])
    return hizalar


def denetle(ad: str, veri: bytes, sonuc: list):
    h = load_hizalari(veri)
    if h is None or not h:
        return
    en_kucuk = min(h)
    sonuc.append((ad, en_kucuk, en_kucuk >= ESIK))


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    sonuc = []
    for yol in argv:
        try:
            if zipfile.is_zipfile(yol):
                with zipfile.ZipFile(yol) as z:
                    for ad in z.namelist():
                        if ad.endswith(".so") and "/lib/" in "/" + ad:
                            denetle(f"{yol}!{ad}", z.read(ad), sonuc)
            else:
                with open(yol, "rb") as f:
                    denetle(yol, f.read(), sonuc)
        except OSError as hata:
            print(f"⚪ ÖLÇÜLEMEDİ: {yol} okunamadı ({hata.strerror})")
            return 2
    if not sonuc:
        print("⚪ ÖLÇÜLEMEDİ: 64-bit yerel kütüphane bulunamadı — 'sıfır hizasız' iyi haber DEĞİL.")
        return 2
    kotu = [s for s in sonuc if not s[2]]
    for ad, hiza, iyi in sonuc:
        print(f"{'🟢' if iyi else '🔴'} {hiza:>6} {ad}")
    print(f"— {len(sonuc)} kütüphane · hizasız {len(kotu)} (eşik {ESIK})")
    return 1 if kotu else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
