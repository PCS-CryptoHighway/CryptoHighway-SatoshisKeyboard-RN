"""RN Blok 338 (KARAR 106 · 109 · 111; ölçüm `OLCUM-RN-338-LASER-2026-10-15` §2 m.4) onaysız TR satırları — LFA Laser
bilgi kartı: `loadoutBody` 1.3'ün üç eşya etki satırı (Momentum +1 CPS · Prism 1,5x · Critical %5 10x; Server motorunda
yok ya da başka) yerine yuvaların gerçeği (Server LFA yuvaları · LFA Classic aynı yuvaları okur · eşyanın kendi cümlesi
LOADOUT listesindeki kartında); `offlineBody` var olmayan Momentum bonusunun cümlesi çıktı. RN-yerli (`locales/tr.json`;
iOS/Server/web'de eşi yok). Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
BEKLENEN_338 = frozenset({
    "lfa.laser.info.loadoutBody",
    "lfa.laser.info.offlineBody",
})
