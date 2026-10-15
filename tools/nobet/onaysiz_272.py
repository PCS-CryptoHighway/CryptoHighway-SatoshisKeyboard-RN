"""Blok 272 (KARAR 98 dokun/vuruş · 99 düğme · 100 yuva · 102 iç ad 0) onaysız TR satırları — metni Denetim 270
(DENETIM-ROL-SOZU-2026-10-15 §A–§E) önerdi; §A satırlarını Blok 272 yazdı. Onay başka göz (KARAR 81 c).
Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır. Biçim: `anahtar` (locales/tr.json) ya da
`dosya:anahtar` (rehber; iOS'tan üretilir, `tools/dil-ustune.mjs` iOS'tan önce uygular).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
BEKLENEN_272 = frozenset({
    "lfa.laser.info.tapBody",  # onay 16 #17 DÜZELT (metni 275 yazdı) → onay başka göz
    # ek 2: KARAR 103 (Denetim 274 §A R1–R9 · §L L2) — 20 satır
    "notificationsScreen.filters.trade",
    "notificationsScreen.topics.TRADE",
    "settingsScreen.notifications.topics.TRADE",
    "trades.empty.trades.title",
    "trades.filter.trades",
    "onboarding.description2",
    "lockScreen.modules.cryptoHighway",
    "walletScreen.barbell.whyBody",
    "inventory.empty.description",
    "src/sk/ekran/dil/tr.json:activity.market.subtitle",
    "src/sk/ekran/dil/tr.json:Activate Barbell in Wallet to start trading.",
    "src/sk/ekranlar/ayarlar/dil/android.json:notifications.primer.body",
    "src/sk/ekranlar/ayarlar/dil/tr.json:settings.notif.topic.trade",
    "src/sk/ekranlar/ayarlar/dil/tr.json:notifications.primer.body",
    "src/sk/ekranlar/ayarlar/dil/tr.json:settings.graphics.preset.d.performance.4",
    "src/sk/ekranlar/lonca/dil/tr.json:orderhub.feeds.line",
    "src/sk/ekranlar/lonca/dil/tr.json:orderhub.feeds.quiet",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tutorial.hurts.i1.d",
    "src/sk/ekranlar/salon/dil/tr.json:showcase.limit.full",
    "src/sk/ekranlar/magaza/dil/tr.json:subs.p1xRule",
    # ek 3: onay 16 §D-1 CPC → CPT (orkestra KARARI)
    "lfa.screen.cpc",
    "lfa.classic.info.statsTitle",
    "lfa.classic.info.statsBody",
    "lfa.items.CPS_MASTER.statLabel",
    "lfa.items.statCpsMaster",
    # ek 4: onay 17 §L RN (KARAR 101 · 104)
    "terminal.sheet.bid",
    "src/sk/ekran/dil/tr.json:sk.pro.tus.realizeAll",
    "src/sk/ekranlar/defterler/dil/tr.json:proving.correction.rate",
    "src/sk/ekranlar/lonca/dil/tr.json:orders.mine.fault.cancel",
})
