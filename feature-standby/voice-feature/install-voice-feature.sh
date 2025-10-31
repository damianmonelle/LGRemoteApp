#!/bin/bash

echo "========================================"
echo "LG Remote Voice Feature Installation"
echo "========================================"
echo

echo "[1/8] Installing dependencies..."
npm install @react-native-voice/voice react-native-permissions
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies"
    exit 1
fi
echo "✓ Dependencies installed successfully"
echo

echo "[2/8] Installing iOS pods..."
cd ios
pod install
cd ..
if [ $? -ne 0 ]; then
    echo "WARNING: iOS pod installation failed"
fi
echo "✓ iOS pods installation completed"
echo

echo "[3/8] Backing up current voice service..."
if [ -f "src/services/VoiceService.ts" ]; then
    cp "src/services/VoiceService.ts" "src/services/VoiceService.ts.backup"
    echo "✓ Current voice service backed up"
else
    echo "WARNING: Current voice service not found"
fi
echo

echo "[4/8] Installing new voice service..."
cp "feature-standby/voice-feature/VoiceService.ts" "src/services/VoiceService.ts"
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to copy voice service"
    exit 1
fi
echo "✓ New voice service installed"
echo

echo "[5/8] Installing voice components..."
mkdir -p "src/components"
cp "feature-standby/voice-feature/VoiceButton.tsx" "src/components/VoiceButton.tsx"
cp "feature-standby/voice-feature/VoiceFeedbackComponent.tsx" "src/components/VoiceFeedbackComponent.tsx"
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to copy voice components"
    exit 1
fi
echo "✓ Voice components installed"
echo

echo "[6/8] Installing voice settings screen..."
mkdir -p "src/screens"
cp "feature-standby/voice-feature/VoiceSettingsScreen.tsx" "src/screens/VoiceSettingsScreen.tsx"
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to copy voice settings screen"
    exit 1
fi
echo "✓ Voice settings screen installed"
echo

echo "[7/8] Adding Android permissions..."
echo "WARNING: You need to manually add the following permissions to android/app/src/main/AndroidManifest.xml:"
echo
echo '<uses-permission android:name="android.permission.RECORD_AUDIO" />'
echo '<uses-permission android:name="android.permission.INTERNET" />'
echo '<uses-permission android:name="android.permission.VIBRATE" />'
echo '<uses-feature android:name="android.hardware.microphone" android:required="true" />'
echo
read -p "Press Enter to continue after adding permissions..."
echo

echo "[8/8] Building the app..."
cd android
./gradlew clean
./gradlew assembleRelease
if [ $? -ne 0 ]; then
    echo "ERROR: Build failed"
    cd ..
    exit 1
fi
cd ..
echo "✓ App built successfully"
echo

echo "========================================"
echo "Voice Feature Installation Complete!"
echo "========================================"
echo
echo "Next steps:"
echo "1. Test the app on a physical device"
echo "2. Grant microphone permission when prompted"
echo "3. Try voice commands like 'volume up' or 'power'"
echo "4. Access voice settings from the app menu"
echo
echo "For troubleshooting, see:"
echo "- feature-standby/voice-feature/README.md"
echo "- feature-standby/voice-feature/integration-guide.md"
echo
