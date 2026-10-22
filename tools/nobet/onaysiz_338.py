"""RN Blok 338 (KARAR 106 · 109 · 111; ölçüm `OLCUM-RN-338-LASER-2026-10-15` §2 m.4) onaysız TR satırları — LFA Laser
bilgi kartı: `loadoutBody` 1.3'ün üç eşya etki satırı (Momentum +1 CPS · Prism 1,5x · Critical %5 10x; Server motorunda
yok ya da başka) yerine yuvaların gerçeği (Server LFA yuvaları · LFA Classic aynı yuvaları okur · eşyanın kendi cümlesi
LOADOUT listesindeki kartında); `offlineBody` var olmayan Momentum bonusunun cümlesi çıktı. RN-yerli (`locales/tr.json`;
iOS/Server/web'de eşi yok). Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
# Onay 51 (DENETIM-TR-ONAY-51-RN-LASER-2026-10-15, başka göz): #1 loadoutBody ONAY → çıktı (onaylı metin laser_hasat N5
# ONAY_340'ta çivili). #2 offlineBody DÜZELT («offline» → «çevrimdışı», A-2) yeni metinle kalır (yazan 340 → onay 52+ başka göz).
# Onay 53 (DENETIM-TR-ONAY-53-2026-10-15, başka göz): kalan satır(lar) ONAY → çıktı. Küme boş; onaylı metin laser_hasat N5
# ONAY_340'ta çivili.
BEKLENEN_338 = frozenset()
