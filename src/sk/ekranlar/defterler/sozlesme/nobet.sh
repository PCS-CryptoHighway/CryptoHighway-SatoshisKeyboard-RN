#!/usr/bin/env bash
# sk_defterler_sozlesme — A-17 defterlerinin iki kaynağa bağlılığı:
#   1. dil: iOS `{Proving,DayLedger,RecordHall,Locker,Kanit,Sicil}.strings` ↔ `dil/{en,tr}.json`
#   2. yanıt: RN'nin okuduğu her alan Server `origin/sk` kaynağında adıyla var mı
# Yol ↔ Server rotası eşliği ayrı: `src/services/__contract__/rest-sozlesme.test.js`
# (bütün `src/` taranır, defterler dâhil) + `__tests__/sk-defterler/sozlesme.test.ts`.
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (kaynak deposu yok).
cd "$(git rev-parse --show-toplevel)" || exit 1
D=src/sk/ekranlar/defterler/sozlesme
node "$D/dil-cikar.mjs" --dogrula; dil=$?
node "$D/yanit-aynasi.mjs"; yanit=$?
kod=0
for k in "$dil" "$yanit"; do
  if [ "$k" -eq 1 ]; then kod=1; elif [ "$k" -eq 2 ] && [ "$kod" -eq 0 ]; then kod=2; fi
done
case "$kod" in
  0) echo "🟢 sk_defterler_sozlesme: dil iOS ile birebir · yanıt alanları Server'da" ;;
  2) echo "⚪ sk_defterler_sozlesme: IOS ya da Server deposu yok — ölçülemedi (yeşil değil)" ;;
  *) echo "🔴 sk_defterler_sozlesme: ayrıştı — dil için dil-cikar.mjs'i koş; yanıt için alanı Server'la eşitle"; kod=1 ;;
esac
exit "$kod"
