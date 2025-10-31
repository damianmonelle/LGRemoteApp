@echo off
echo ========================================
echo    LG Remote App - Setup Script
echo ========================================
echo.
echo This script will set up your development environment.
echo It will check prerequisites and install dependencies.
echo.

echo [1/6] Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found. Please install Node.js v18 or higher.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)
echo Node.js version: 
node --version

echo.
echo [2/6] Checking npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm not found. npm comes with Node.js.
    pause
    exit /b 1
)
echo npm version: 
npm --version

echo.
echo [3/6] Installing dependencies...
echo This may take a few minutes...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: npm install failed
    pause
    exit /b 1
)
echo Dependencies installed successfully

echo.
echo [4/6] Checking Android setup...
if not exist "android" (
    echo WARNING: android directory not found. Skipping Android checks.
) else (
    cd android
    if exist "gradlew.bat" (
        call gradlew.bat --version >nul 2>&1
        if %errorlevel% equ 0 (
            echo Android Gradle detected
            cd ..
        ) else (
            echo WARNING: Android Gradle wrapper found but gradlew failed.
            echo    You may need to install Android Studio and Android SDK.
            echo    Download from: https://developer.android.com/studio
            cd ..
        )
    ) else (
        echo WARNING: Gradle wrapper not found. Android build may not work.
        echo    Make sure Android Studio is installed.
        cd ..
    )
)

echo.
echo [5/6] Verifying React Native installation...
npx react-native --version >nul 2>&1
if %errorlevel% equ 0 (
    echo React Native CLI available via npx
) else (
    echo WARNING: Could not verify React Native CLI
)

echo.
echo [6/6] Setup completed successfully!
echo.
echo ========================================
echo    Next Steps
echo ========================================
echo.
echo 1. Start Metro bundler (in one terminal):
echo    npm start
echo.
echo 2. Run on Android (in another terminal):
echo    npm run android
echo.
echo 3. To build an APK:
echo    build.bat
echo.
echo For detailed instructions, see README.md
echo ========================================
echo.

pause
