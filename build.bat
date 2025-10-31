@echo off
echo ========================================
echo    LG Remote App - Build Script
echo ========================================
echo.

echo [1/4] Cleaning previous builds...
cd android
call gradlew clean
if %errorlevel% neq 0 (
    echo ERROR: Clean failed
    pause
    exit /b 1
)
cd ..

echo.
echo [2/4] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: npm install failed
    pause
    exit /b 1
)

echo.
echo [3/4] Building release APK...
cd android
call gradlew assembleRelease
if %errorlevel% neq 0 (
    echo ERROR: Build failed
    pause
    exit /b 1
)
cd ..

echo.
echo [4/4] Build completed successfully!
echo.
echo APK Location: android\app\build\outputs\apk\release\app-release.apk
echo.

echo ========================================
echo    Build Summary
echo ========================================
echo Status: SUCCESS
echo APK: Ready for installation
echo Size: 
for %%A in (android\app\build\outputs\apk\release\app-release.apk) do echo %%~zA bytes
echo.

echo To install on device:
echo adb install -r android\app\build\outputs\apk\release\app-release.apk
echo.

pause
