"""RN Blok 340 (KARAR 112 · 54 · 73; `LASER-PARITE-MIMARI-NOTU-2026-10-15` §5 D-1) onaysız TR satırları — LFA Laser Server
katmanı (Laser Verimi kartı): kart sözleri iOS 0a89b667 `tr.lproj` `lfa.laser.*` satırlarının aynısı (tavan rakamı yer tutucuya,
`%@` → `{{rate}}`; saat birimi iOS `SureBirimi.saat`), yeni bilgi kartı «📡 Laser Verimi — Sunucu Hasadı», ve aynı rolde
`goalBody`/`overloadBody` «sanal $ yalnız sunucunun … LFA Ultimate» iddiası «yalnız sunucudan: LFA Ultimate ve Laser Verimi»ne.
RN-yerli (`locales/tr.json`). Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
# Onay 51 (DENETIM-TR-ONAY-51-RN-LASER-2026-10-15, başka göz): 12 ONAY → çıktı (onaylı metin laser_hasat N5 ONAY_340'ta
# çivili). #13 yieldBody DÜZELT («offline» → «çevrimdışı», A-2) yeni metinle kalır. Onay 51 §B (defter dışı, aynı ekran): storeBody
# «eşyalar korunur» → eşyalar sunucuda (KARAR 106/111; EN de) · offlineTitle «Offline» → «Çevrimdışı» (A-2, KARAR 57/58) — yazan 340,
# onay 52+ başka göz.
# Onay 53 (DENETIM-TR-ONAY-53-2026-10-15, başka göz): kalan satır(lar) ONAY → çıktı. Küme boş; onaylı metin laser_hasat N5
# ONAY_340'ta çivili.
BEKLENEN_340 = frozenset()
