#!/bin/bash
set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
ADB="$HOME/Android/Sdk/platform-tools/adb"
PACKAGE="com.pcs.cryptohighway"

# Fix Windows line endings in .env
if [ -f "$PROJECT_DIR/.env" ]; then
  sed -i 's/\r$//' "$PROJECT_DIR/.env"
  echo "[dev] .env line endings fixed"
fi

# Kill existing Metro
if lsof -ti:8081 > /dev/null 2>&1; then
  kill $(lsof -ti:8081) 2>/dev/null
  sleep 2
  echo "[dev] Old Metro killed"
fi

# Clear caches
rm -rf /tmp/metro-cache /tmp/metro-file-map-* /tmp/haste-map-* 2>/dev/null
echo "[dev] Caches cleared"

# Start Metro
cd "$PROJECT_DIR"
npx react-native start --reset-cache --host 0.0.0.0 &
METRO_PID=$!
echo "[dev] Metro starting (pid: $METRO_PID)..."
sleep 8

# ADB setup
$ADB reverse tcp:8081 tcp:8081 2>/dev/null
echo "[dev] adb reverse set"

# Build if --build flag passed
if [ "$1" = "--build" ]; then
  echo "[dev] Building APK..."
  cd "$PROJECT_DIR/android" && ./gradlew assembleDebug
  echo "[dev] Installing APK..."
  $ADB install -r "$PROJECT_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
fi

# Restart app
$ADB shell am force-stop "$PACKAGE" 2>/dev/null
$ADB shell monkey -p "$PACKAGE" -c android.intent.category.LAUNCHER 1 2>/dev/null
echo "[dev] App launched"

# Keep Metro in foreground
wait $METRO_PID
