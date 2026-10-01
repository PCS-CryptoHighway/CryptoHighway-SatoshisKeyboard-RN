#!/usr/bin/env bash
# A-5 spike host driver: install the APK, run the probe screen, collect SPIKE lines, gfxinfo per phase,
# screenshots, the vibrator log and the MMKV second-launch proof. Usage: spike/kos.sh <apk> <out-dir>
# Expects ANDROID_ADB_SERVER_PORT and SERIAL in the environment (a dedicated adb server, never 5037).
set -euo pipefail
APK=$1
OUT=$2
PKG=com.pcs.cryptohighway
ADB="${ANDROID_HOME}/platform-tools/adb -s ${SERIAL}"
mkdir -p "$OUT"

spike_lines() { $ADB logcat -d -s ReactNativeJS:I | grep -o 'SPIKE {.*' || true; }
wait_for() { # $1 = fixed string inside a SPIKE line, $2 = seconds
  local n=$(( $2 * 4 ))
  for _ in $(seq 1 "$n"); do
    if spike_lines | grep -qF "$1"; then return 0; fi
    sleep 0.25
  done
  echo "TIMEOUT waiting for $1" >&2
  return 1
}

$ADB install -r "$APK" > "$OUT/install.txt"
$ADB shell am force-stop $PKG
$ADB shell pm clear $PKG > /dev/null
$ADB logcat -c
$ADB shell am start -W -n $PKG/.MainActivity > "$OUT/am-start-1.txt"

wait_for '"phase":"skia500"' 120
$ADB shell dumpsys gfxinfo $PKG reset > /dev/null
$ADB exec-out screencap -p > "$OUT/kare-1-lab.png"
wait_for '"id":"skia500-frames"' 40
$ADB shell dumpsys gfxinfo $PKG > "$OUT/gfxinfo-skia500.txt"
wait_for '"phase":"skia2000"' 10
$ADB shell dumpsys gfxinfo $PKG reset > /dev/null
sleep 4
$ADB exec-out screencap -p > "$OUT/kare-2-skia2000.png"
wait_for '"id":"skia2000-frames"' 40
$ADB shell dumpsys gfxinfo $PKG > "$OUT/gfxinfo-skia2000.txt"
wait_for '"id":"flashlist-onload"' 30
sleep 1
$ADB shell dumpsys gfxinfo $PKG reset > /dev/null
for _ in $(seq 1 10); do
  $ADB shell input swipe 540 2000 540 500 90
  sleep 0.9
done
$ADB exec-out screencap -p > "$OUT/kare-3-flashlist.png"
$ADB shell dumpsys gfxinfo $PKG > "$OUT/gfxinfo-flashlist.txt"
wait_for '"id":"flashlist-frames"' 40
$ADB exec-out screencap -p > "$OUT/kare-4-bitti.png"
$ADB shell dumpsys vibrator_manager > "$OUT/vibrator.txt" 2>&1 || true
spike_lines > "$OUT/spike-1.jsonl"
$ADB logcat -d > "$OUT/logcat-1.txt"

# Second launch: MMKV must read back what the first launch wrote (launches = 2).
$ADB shell am force-stop $PKG
$ADB logcat -c
$ADB shell am start -W -n $PKG/.MainActivity > "$OUT/am-start-2.txt"
wait_for '"id":"mmkv"' 60
spike_lines > "$OUT/spike-2.jsonl"
$ADB shell am force-stop $PKG
echo "OK $OUT"
