"""RN Blok 340 (KARAR 112 · 54 · 73; `LASER-PARITE-MIMARI-NOTU-2026-10-15` §5 D-1) onaysız TR satırları — LFA Laser Server
katmanı (Laser Verimi kartı): kart sözleri iOS 0a89b667 `tr.lproj` `lfa.laser.*` satırlarının aynısı (tavan rakamı yer tutucuya,
`%@` → `{{rate}}`; saat birimi iOS `SureBirimi.saat`), yeni bilgi kartı «📡 Laser Verimi — Sunucu Hasadı», ve aynı rolde
`goalBody`/`overloadBody` «sanal $ yalnız sunucunun … LFA Ultimate» iddiası «yalnız sunucudan: LFA Ultimate ve Laser Verimi»ne.
RN-yerli (`locales/tr.json`). Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
BEKLENEN_340 = frozenset({
    "lfa.laser.yield.title",
    "lfa.laser.yield.claim",
    "lfa.laser.yield.rate",
    "lfa.laser.yield.statusReady",
    "lfa.laser.yield.statusNone",
    "lfa.laser.yield.capped",
    "lfa.laser.yield.offlineHours",
    "lfa.laser.yield.earned",
    "lfa.laser.yield.hours",
    "lfa.laser.info.yieldTitle",
    "lfa.laser.info.yieldBody",
    "lfa.laser.info.goalBody",
    "lfa.laser.info.overloadBody",
})
