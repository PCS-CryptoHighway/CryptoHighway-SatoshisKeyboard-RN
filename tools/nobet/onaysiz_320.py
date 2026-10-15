"""Blok 320 (KARAR 110 L2 · Denetim 316 `DENETIM-ROL-SOZU-2-2026-10-16` §B (b) · §C (b)) onaysız TR satırları —
loot rolündeki "drop" + TR ek → «düşüş / düşüşler / düşüşü» (29 satır; iOS'tan üretilen tablolarda `tools/dil-ustune.mjs`
üstüne yazar, RN-yerli `locales` elle) · Unrealized/Realized PNL → «Açık PNL» / «Sonuçlanmış PNL» (3 satır, KARAR 101 genişler).
Aynı satırlarda "item" → «eşya» (KARAR 94; rehber `lfa.tut.rates.*`). Onay başka göz (KARAR 81 c): satırı defterden
silerken bu kümeden de AYNI commit'te çıkarır. Biçim: SK tablosu `dosya:anahtar`, CH i18next yalnız anahtar.
"""
BEKLENEN_320 = frozenset({
    "src/sk/ekranlar/ilerleme/dil/tr.json:streak.drop.title",
    "src/sk/ekranlar/ilerleme/dil/tr.json:streak.how.body",
    "src/sk/ekranlar/ilerleme/dil/tr.json:streak.tut.anticheat.3",
    "src/sk/ekranlar/ilerleme/dil/tr.json:streak.tut.drop.5",
    "src/sk/ekranlar/ilerleme/dil/tr.json:streak.tut.sec.drop",
    "src/sk/ekranlar/ilerleme/dil/tr.json:streak.tut.tips.2",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.flow.s4.d",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.mech.odds.d",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.mech.odds.t",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.moves.drops.t",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.nav.hub.sub",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.rates.ancient.t",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.rates.basic.t",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.rates.normal.t",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.rates.paragon.t",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.rates.primal.t",
    "src/sk/ekranlar/rehber/dil/tr.json:lfa.tut.rates.title",
    "src/sk/ekranlar/rehber/dil/tr.json:onboarding.point.streak.multiplies",
    "src/sk/ekranlar/rehber/dil/tr.json:streak.tut.anticheat.3",
    "src/sk/ekranlar/rehber/dil/tr.json:streak.tut.drop.5",
    "src/sk/ekranlar/rehber/dil/tr.json:streak.tut.sec.drop",
    "src/sk/ekranlar/rehber/dil/tr.json:streak.tut.tips.2",
    "src/sk/ekranlar/magaza/dil/tr.json:guide.drop.title",
    "src/sk/ekranlar/magaza/dil/tr.json:purchase.drop.title",
    "src/sk/ekranlar/defterler/dil/tr.json:dayLedger.day.capFull.hxp",
    "src/sk/ekranlar/sezon/dil/tr.json:highway.earn.capReached",
    "src/sk/ekranlar/sezon/dil/tr.json:highway.earn.drop",
    "lfa.mini.info.onegetsuBody",
    "lfa.omegatsu.drop",
    "pnlAnalysis.pnl.unrealizedPnl",
    "pnlAnalysis.pnl.realizedPnl",
    "realizeSheet.unrealizedPnl",
})
