#!/usr/bin/env bash
# 16 KB sayfa hizası denetimi — APK/AAB içindeki 64-bit .so'lar.
# Asıl iş tools/elf_hizasi.py'de (objdump'sız, Mac ve CI aynı sonuç).
# Kullanım: scripts/check-elf-alignment.sh android/app/build/outputs/bundle/release/app-release.aab
set -euo pipefail
KOK="$(cd "$(dirname "$0")/.." && pwd)"
exec python3 "$KOK/tools/elf_hizasi.py" "$@"
