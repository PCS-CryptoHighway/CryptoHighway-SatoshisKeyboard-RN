#!/usr/bin/env python3
"""ADMIN KAYNAK DİL mutasyon koşusu (RN Blok 331; Server 326 bulgusu; elle koşulur, nöbet değil).

Her mutant tek çapayı değiştirir. ÖNCE `tsc`: derlenmeyen mutant GEÇERSİZ (öldü sayılmaz). Derlenen mutantta
jest `__tests__/admin-kaynak-dil` KIRMIZI (çıkış ≠ 0) vermeli, yoksa YAŞADI. Dosya her durumda geri yazılır.
Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SV = "src/services/admin/catalogManagement/catalogManagement.service.ts"
IF = "src/screens/Admin/Items/ItemFormScreen.tsx"
GF = "src/screens/Admin/Games/GameFormScreen.tsx"
AC = "src/services/apiClient.ts"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
JEST = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/admin-kaynak-dil"]

M = [
    ("M1 Game formu yüklemesi kaynak dili bırakır", SV,
     "`/games/${gameId}`, KAYNAK_DIL);", "`/games/${gameId}`);"),
    ("M2 Item yüklemesi kaynak dili bırakır", SV,
     "    params: { page: DEFAULT_PAGE, size: DEFAULT_LIMIT },\n    ...KAYNAK_DIL,\n",
     "    params: { page: DEFAULT_PAGE, size: DEFAULT_LIMIT },\n"),
    ("M3 kaynak dil tr olur", SV,
     "const KAYNAK_DIL = { headers: { 'Accept-Language': 'en' } };",
     "const KAYNAK_DIL = { headers: { 'Accept-Language': 'tr' } };"),
    ("M4 başlık adı bozulur", SV,
     "const KAYNAK_DIL = { headers: { 'Accept-Language': 'en' } };",
     "const KAYNAK_DIL = { headers: { 'Accept-Lang': 'en' } };"),
    ("M5 Item formu liste satırını yeniden kullanır", IF,
     "const existing = await getItem(editingItemId || '');",
     "const existing = (route.params as any).initialItem ?? (await getItem(editingItemId || ''));"),
    ("M6 Game formu yüklenen açıklamayı forma yazmaz", GF,
     "          description: game.description,\n", "          description: '',\n"),
    ("M7 istemci uygulama dilini seçenek başlığının üstüne yazar", AC,
     "      ...(token ? { Authorization: `Bearer ${token}` } : {}),\n      ...(options?.headers ?? {}),\n",
     "      ...(token ? { Authorization: `Bearer ${token}` } : {}),\n      ...(options?.headers ?? {}),\n"
     "      ...(appLanguage ? { 'Accept-Language': appLanguage } : {}),\n"),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True).returncode


def main():
    tuttu, gecersiz = 0, 0
    for ad, yol, eski, yeni in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: GEÇERSİZ (çapa {asil.count(eski)} kez)")
            gecersiz += 1
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni))
            if kos(TSC) != 0:
                print(f"{ad}: GEÇERSİZ (tsc derlemiyor)")
                gecersiz += 1
                continue
            kod = kos(JEST)
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if kod != 0:
            tuttu += 1
            print(f"{ad}: öldü (jest={kod})")
        else:
            print(f"{ad}: YAŞADI (jest=0)")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
