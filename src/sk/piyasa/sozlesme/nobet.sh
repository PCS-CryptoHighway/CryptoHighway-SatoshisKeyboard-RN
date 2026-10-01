#!/usr/bin/env bash
# sk_piyasa — A-25 nöbeti (Manipulation + Token Launch).
#   1. Sahte kalabalık izi 0 (`kalabalik.js`; DERSLER KARAR 29).
#   2. Sözleşme + dil kaynaktan kaymadı (`uret.mjs --dogrula`: Server `sk-piyasa`
#      rota/DTO + iOS `SKPiyasaServisi` + `Localizable.strings` ↔ `server.json`,
#      `dil/*.json`). Yanıt şekillerinin RN tipleriyle eşliğini jest ölçer.
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (Server/IOS klasörü yok).
cd "$(git rev-parse --show-toplevel)" || exit 1
node src/sk/piyasa/sozlesme/kalabalik.js
k1=$?
node src/sk/piyasa/sozlesme/uret.mjs --dogrula
k2=$?
if [ "$k1" -eq 1 ] || [ "$k2" -eq 1 ]; then
  echo "🔴 sk_piyasa: kırmızı (kalabalık=$k1 · sözleşme=$k2)"; exit 1
fi
if [ "$k1" -eq 2 ] || [ "$k2" -eq 2 ]; then
  echo "⚪ sk_piyasa: ölçülemedi (kalabalık=$k1 · sözleşme=$k2) — yeşil değil"; exit 2
fi
echo "🟢 sk_piyasa: sahte kalabalık izi 0 · sözleşme + dil kaynakla aynı"
exit 0
