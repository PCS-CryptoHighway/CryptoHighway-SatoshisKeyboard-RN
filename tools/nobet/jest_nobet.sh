#!/usr/bin/env bash
# Jest: bütün testler yeşil ve EN AZ BİR test koşmuş olmalı
# ("0 test" yeşil sayılmaz — A-0 öncesi suite kırıktı ve 0 test koşuyordu).
cd "$(git rev-parse --show-toplevel)" || exit 2
[ -x node_modules/.bin/jest ] || { echo "⚪ jest: node_modules/.bin/jest yok (yarn install)"; exit 2; }
RAPOR="$(mktemp)"; trap 'rm -f "$RAPOR"' EXIT
node_modules/.bin/jest --ci --silent --json --outputFile="$RAPOR" >/dev/null 2>&1; KOD=$?
read -r TOPLAM GECEN KALAN < <(node -e 'try{const r=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));console.log(r.numTotalTests,r.numPassedTests,r.numFailedTests+r.numRuntimeErrorTestSuites)}catch(e){console.log("0 0 -1")}' "$RAPOR")
if [ "$KALAN" = "-1" ]; then echo "⚪ jest: rapor okunamadı (çıkış $KOD)"; exit 2; fi
if [ "$KOD" -eq 0 ] && [ "$TOPLAM" -gt 0 ] && [ "$KALAN" -eq 0 ]; then echo "🟢 jest: $GECEN/$TOPLAM geçti"; exit 0; fi
echo "🔴 jest: $GECEN/$TOPLAM geçti · kırık $KALAN (çıkış $KOD)"; exit 1
