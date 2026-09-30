#!/usr/bin/env bash
# Play sürümü (AAB) — ANDROID-MIMARI-NOTU §5 B8 (A-0, 2026-09-28).
#
# İmza DEĞERLERİ depo dışındadır (`~/.gradle/gradle.properties` ya da CI
# gizli değişkeni; bkz. android/gradle.properties başlığı). Bu betik onları
# okumaz, yazmaz, basmaz. İmza kurulmazsa Gradle eksik ÖZELLİK ADINI yazar;
# betik bunu yakalar ve imzasız AAB'yi "hazır" diye bildirmez.
#
# ⚠ İlk Play yüklemesi upload key RESET'ini bekler (Reader; plan §0.6).
#
# Çıkış: 0 imzalı + 16 KB hizalı AAB · 1 derleme/nöbet/hiza kırmızı ·
#        2 ölçülemedi (Android SDK yok) · 3 AAB imzasız
set -euo pipefail
KOK="$(cd "$(dirname "$0")/.." && pwd)"
cd "$KOK"

if [ -z "${ANDROID_HOME:-}${ANDROID_SDK_ROOT:-}" ] && ! grep -qs '^sdk.dir=' android/local.properties; then
  echo "⚪ ÖLÇÜLEMEDİ: Android SDK yok (ANDROID_HOME / android/local.properties sdk.dir)."
  echo "   Android Studio › SDK Manager ile kurulur (Reader) — betik kurmaz."
  exit 2
fi

# Not: mimari not `yarn install --immutable` yazıyor; o Yarn 2+ sözdizimi.
# Bu repo Yarn 1 (yarn.lock v1) — karşılığı --frozen-lockfile.
yarn install --frozen-lockfile

set +e
tools/nobetler.sh; NOBET=$?
set -e
if [ "$NOBET" -eq 1 ]; then echo "🔴 nöbet kırmızı — sürüm derlenmez."; exit 1; fi

KAYIT="$(mktemp -t release-android)"
( cd android && ./gradlew bundleRelease -PuseUnity=false -PreactNativeArchitectures=arm64-v8a ) 2>&1 | tee "$KAYIT"
if grep -q "release imzası KURULMADI" "$KAYIT"; then
  echo "🟠 AAB İMZASIZ — Play'e yüklenemez. Eksik özellik adı yukarıda (değer basılmadı)."
  exit 3
fi

AAB="android/app/build/outputs/bundle/release/app-release.aab"
[ -f "$AAB" ] || { echo "🔴 $AAB üretilmedi"; exit 1; }
scripts/check-elf-alignment.sh "$AAB"

SURUM="$(grep -E '^\s*versionName ' android/app/build.gradle | tr -d ' "' | sed 's/versionName//')"
KOD="$(grep -E '^\s*versionCode ' android/app/build.gradle | tr -dc '0-9')"
echo "🟢 $AAB · $SURUM ($KOD) · sha256 $(shasum -a 256 "$AAB" | cut -c1-16)…"
