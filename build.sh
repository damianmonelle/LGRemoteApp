#!/bin/bash

echo "========================================"
echo "   LG Remote App - Build Script"
echo "========================================"
echo

echo "[1/4] Cleaning previous builds..."
cd android
./gradlew clean
if [ $? -ne 0 ]; then
    echo "ERROR: Clean failed"
    exit 1
fi
cd ..

echo
echo "[2/4] Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: npm install failed"
    exit 1
fi

echo
echo "[3/4] Building release APK (self-contained)..."
cd android
./gradlew assembleRelease
if [ $? -ne 0 ]; then
    echo "ERROR: Build failed"
    exit 1
fi
cd ..

echo
echo "[4/4] Build completed successfully!"
echo
echo "APK Location: android/app/build/outputs/apk/release/app-release.apk"
echo

echo "========================================"
echo "   Build Summary"
echo "========================================"
echo "Status: SUCCESS"
echo "APK: Ready for installation"
echo "Size: $(du -h android/app/build/outputs/apk/release/app-release.apk | cut -f1)"
echo

echo "To install on device:"
echo "adb install -r android/app/build/outputs/apk/release/app-release.apk"
echo
