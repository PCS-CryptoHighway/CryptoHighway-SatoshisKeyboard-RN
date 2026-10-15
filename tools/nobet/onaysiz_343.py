"""Blok 343 (KARAR 94 «item» kalanları; onay 44 ölçümü) onaysız TR satırları — iOS `origin/sk-ios-kesme-317` (0a89b667) bu dört
mağaza rehberi satırında hâlâ «item» taşıyor (iOS 333'ün 42 satırının dışında kaldı); RN `tools/dil-ustune.mjs` `magaza` ile iOS'tan
önce «eşya»ya çeker (iOS 333 sözü: «feda eşyası» · «taban eşya»). Onay başka göz (KARAR 81 c): satırı defterden silerken bu
kümeden de AYNI commit'te çıkarır.
"""
BEKLENEN_343 = frozenset({
    "src/sk/ekranlar/magaza/dil/tr.json:guide.forge.i1",
    "src/sk/ekranlar/magaza/dil/tr.json:guide.forge.i4",
    "src/sk/ekranlar/magaza/dil/tr.json:guide.subs.i2",
    "src/sk/ekranlar/magaza/dil/tr.json:guide.subs.i3",
})
