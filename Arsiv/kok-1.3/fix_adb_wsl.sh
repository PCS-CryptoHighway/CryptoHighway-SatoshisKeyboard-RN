#!/bin/bash
SDK_ADB="$HOME/Android/Sdk/platform-tools/adb"
WRAPPER="$HOME/bin/adb"

echo "Checking for wrapper script at $WRAPPER..."
if [ ! -f "$WRAPPER" ]; then
    echo "Error: Wrapper script not found at $WRAPPER. Please verify wrapper creation."
    exit 1
fi

if [ -f "$SDK_ADB" ] && [ ! -L "$SDK_ADB" ]; then
    echo "Backing up original SDK ADB binary..."
    mv "$SDK_ADB" "$SDK_ADB.original"
fi

if [ -L "$SDK_ADB" ]; then
    echo "Symlink already exists. Updating just in case..."
    rm "$SDK_ADB"
fi

echo "Linking wrapper script to SDK location..."
ln -sf "$WRAPPER" "$SDK_ADB"

echo "Done! Gradle will now use the Windows ADB bridge."
ls -l "$SDK_ADB"
