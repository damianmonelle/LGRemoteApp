@echo off
echo ========================================
echo LG Remote Voice Feature Installation
echo ========================================
echo.

echo [1/8] Installing dependencies...
call npm install @react-native-voice/voice react-native-permissions
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo ✓ Dependencies installed successfully
echo.

echo [2/8] Installing iOS pods...
cd ios
call pod install
cd ..
if %errorlevel% neq 0 (
    echo WARNING: iOS pod installation failed (this is normal if not on macOS)
)
echo ✓ iOS pods installation completed
echo.

echo [3/8] Backing up current voice service...
if exist "src\services\VoiceService.ts" (
    copy "src\services\VoiceService.ts" "src\services\VoiceService.ts.backup"
    echo ✓ Current voice service backed up
) else (
    echo WARNING: Current voice service not found
)
echo.

echo [4/8] Installing new voice service...
copy "feature-standby\voice-feature\VoiceService.ts" "src\services\VoiceService.ts"
if %errorlevel% neq 0 (
    echo ERROR: Failed to copy voice service
    pause
    exit /b 1
)
echo ✓ New voice service installed
echo.

echo [5/8] Installing voice components...
if not exist "src\components" mkdir "src\components"
copy "feature-standby\voice-feature\VoiceButton.tsx" "src\components\VoiceButton.tsx"
copy "feature-standby\voice-feature\VoiceFeedbackComponent.tsx" "src\components\VoiceFeedbackComponent.tsx"
if %errorlevel% neq 0 (
    echo ERROR: Failed to copy voice components
    pause
    exit /b 1
)
echo ✓ Voice components installed
echo.

echo [6/8] Installing voice settings screen...
if not exist "src\screens" mkdir "src\screens"
copy "feature-standby\voice-feature\VoiceSettingsScreen.tsx" "src\screens\VoiceSettingsScreen.tsx"
if %errorlevel% neq 0 (
    echo ERROR: Failed to copy voice settings screen
    pause
    exit /b 1
)
echo ✓ Voice settings screen installed
echo.

echo [7/8] Adding Android permissions...
echo WARNING: You need to manually add the following permissions to android\app\src\main\AndroidManifest.xml:
echo.
echo ^<uses-permission android:name="android.permission.RECORD_AUDIO" /^>
echo ^<uses-permission android:name="android.permission.INTERNET" /^>
echo ^<uses-permission android:name="android.permission.VIBRATE" /^>
echo ^<uses-feature android:name="android.hardware.microphone" android:required="true" /^>
echo.
echo Press any key to continue after adding permissions...
pause
echo.

echo [8/8] Building the app...
cd android
call gradlew clean
call gradlew assembleRelease
if %errorlevel% neq 0 (
    echo ERROR: Build failed
    cd ..
    pause
    exit /b 1
)
cd ..
echo ✓ App built successfully
echo.

echo ========================================
echo Voice Feature Installation Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Test the app on a physical device
echo 2. Grant microphone permission when prompted
echo 3. Try voice commands like "volume up" or "power"
echo 4. Access voice settings from the app menu
echo.
echo For troubleshooting, see:
echo - feature-standby\voice-feature\README.md
echo - feature-standby\voice-feature\integration-guide.md
echo.
pause
