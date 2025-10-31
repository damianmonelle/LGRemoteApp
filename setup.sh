#!/bin/bash

echo "========================================"
echo "   LG Remote App - Setup Script"
echo "========================================"
echo
echo "This script will set up your development environment."
echo "It will check prerequisites and install dependencies."
echo

echo "[1/6] Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ ERROR: Node.js not found. Please install Node.js v18 or higher."
    echo "Download from: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "⚠️  WARNING: Node.js version is less than v18. Recommended: v18 or higher."
else
    echo "✅ Node.js version: $(node --version)"
fi

echo
echo "[2/6] Checking npm..."
if ! command -v npm &> /dev/null; then
    echo "❌ ERROR: npm not found. npm comes with Node.js."
    exit 1
fi
echo "✅ npm version: $(npm --version)"

echo
echo "[3/6] Installing dependencies..."
echo "This may take a few minutes..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ ERROR: npm install failed"
    exit 1
fi
echo "✅ Dependencies installed successfully"

echo
echo "[4/6] Checking Android setup..."
if [ ! -d "android" ]; then
    echo "⚠️  WARNING: android directory not found. Skipping Android checks."
else
    cd android
    if [ -f "gradlew" ]; then
        chmod +x gradlew 2>/dev/null
        ./gradlew --version > /dev/null 2>&1
        if [ $? -eq 0 ]; then
            echo "✅ Android Gradle detected"
            cd ..
        else
            echo "⚠️  WARNING: Android Gradle wrapper found but gradlew failed."
            echo "   You may need to install Android Studio and Android SDK."
            echo "   Download from: https://developer.android.com/studio"
            cd ..
        fi
    else
        echo "⚠️  WARNING: Gradle wrapper not found. Android build may not work."
        echo "   Make sure Android Studio is installed."
        cd ..
    fi
fi

echo
echo "[5/6] Verifying React Native installation..."
npx react-native --version > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ React Native CLI available via npx"
else
    echo "⚠️  WARNING: Could not verify React Native CLI"
fi

echo
echo "[6/6] Setup completed successfully! 🎉"
echo
echo "========================================"
echo "   Next Steps"
echo "========================================"
echo
echo "1. Start Metro bundler (in one terminal):"
echo "   npm start"
echo
echo "2. Run on Android (in another terminal):"
echo "   npm run android"
echo
echo "3. To build an APK:"
echo "   ./build.sh"
echo
echo "For detailed instructions, see README.md"
echo "========================================"
echo
