"""Blok 341 (KARAR 113; Denetim `DENETIM-ROL-SOZU-3-2026-10-15` §A–§B · §L L2 · §D D-1) onaysız TR satırları —
ilan rolü «İlan Aç» / «Listele» · harvest rolü «Kâr Hasadı» / «kâr hasadı» · ilan birimi GOLD (olgu: Server
`store.item.service.ts` `createStoreItem` çifti GOLD'la kurar; iOS `merchant.field.*Gold` aynı). Hepsi RN-yerli
`locales`. Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
# Onay 47 (DENETIM-TR-ONAY-47-2026-10-15, başka göz): 9/9 ONAY → çıktı. Küme boş; onaylı metin esya_rn E9 ONAY_341'de çivili.
BEKLENEN_341 = frozenset()
