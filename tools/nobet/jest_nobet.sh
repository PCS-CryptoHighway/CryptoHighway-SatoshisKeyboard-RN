#!/usr/bin/env bash
# Jest: bütün testler yeşil ve EN AZ BİR test koşmuş olmalı
# ("0 test" yeşil sayılmaz — A-0 öncesi suite kırıktı ve 0 test koşuyordu).
# Kardeş depo (../Server · ../IOS) yoksa onu okuyan testler ⚪ ölçülemedi:
# hüküm ⚪, yeşil değil (tools/jest/olculemedi.js · tools/nobet/jest_hukum.js).
cd "$(git rev-parse --show-toplevel)" || exit 2
[ -x node_modules/.bin/jest ] || { echo "⚪ jest: node_modules/.bin/jest yok (yarn install)"; exit 2; }
RAPOR="$(mktemp)"; HATA="$(mktemp)"; trap 'rm -f "$RAPOR" "$HATA"' EXIT
node_modules/.bin/jest --ci --silent --json --outputFile="$RAPOR" >/dev/null 2>"$HATA"; KOD=$?
grep -E '^(Test Suites|Tests):' "$HATA" | sed 's/^/   /'
node tools/nobet/jest_hukum.js "$RAPOR" "$KOD"
