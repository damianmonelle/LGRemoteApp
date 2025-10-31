# LG Remote App

A modern React Native application for controlling LG Smart TVs with advanced features including voice commands, multiple TV support, and persistent connections.

## ⚡ Quick Start

Get the app running in 3 simple steps:

### Windows
```bash
git clone <repository-url>
cd LGRemoteApp
setup.bat
npm start
# In a new terminal: npm run android
```

### Linux/Mac
```bash
git clone <repository-url>
cd LGRemoteApp
chmod +x setup.sh build.sh  # Make scripts executable
./setup.sh
npm start
# In a new terminal: npm run android
```

**That's it!** The setup script will:
- ✅ Check all prerequisites (Node.js, Android SDK)
- ✅ Install all dependencies
- ✅ Verify your development environment
- ✅ Prepare the project for development

> **Note**: Make sure you have [Node.js](https://nodejs.org/) (v18+) and [Android Studio](https://developer.android.com/studio) installed before running the setup script.

## 🚀 Features

- **Universal TV Control**: Support for both ROAP and WebSocket protocols
- **Multiple TV Management**: Add, save, and switch between multiple LG TVs
- **Persistent Connections**: Auto-reconnect to last used TV on app restart
- **Voice Commands**: Speech recognition for hands-free TV control
- **Volume Control**: Dedicated volume slider and mute functionality
- **Input Source Management**: Switch between different TV input sources
- **Offline Mode**: Queue commands when TV is unreachable
- **Modern UI**: Clean, intuitive interface with haptic feedback
- **D-Pad Navigation**: Precise directional control with geometric alignment

## 📱 Screenshots

The app features a clean, modern interface with:
- Connection status indicator
- TV selection and management
- D-pad navigation controls
- Number pad for channel input
- Volume and input source controls
- Voice command integration

## 📦 Detailed Installation

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Android Studio** - [Download](https://developer.android.com/studio)
- **Java Development Kit (JDK)** (JDK 11 or higher)
- **Android SDK** (API level 21 or higher)

### Installation Steps

#### Option 1: Automated Setup (Recommended)

**Windows:**
```bash
git clone <repository-url>
cd LGRemoteApp
setup.bat
```

**Linux/Mac:**
```bash
git clone <repository-url>
cd LGRemoteApp
chmod +x setup.sh
./setup.sh
```

The setup script will automatically:
1. Check Node.js installation
2. Install npm dependencies
3. Verify Android Studio and Gradle setup
4. Prepare your development environment

#### Option 2: Manual Setup

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd LGRemoteApp
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Android Setup** (Optional - prepares Gradle)
   ```bash
   cd android
   ./gradlew clean
   cd ..
   ```

### Running the App

1. **Start Metro Bundler** (in one terminal)
   ```bash
   npm start
   ```

2. **Run on Android** (in another terminal)
   ```bash
   npm run android
   ```

   Or use the single command:
   ```bash
   npm run android
   ```
   (This will start Metro automatically if not running)

## 🔧 Building APK

### Using Build Scripts (Recommended)

**Windows:**
```bash
build.bat
```

**Linux/Mac:**
```bash
chmod +x build.sh
./build.sh
```

The build script will:
- Clean previous builds
- Install dependencies
- Build the release APK
- Show the APK location and size

### Manual Build

**Debug Build:**
```bash
cd android
./gradlew assembleDebug
```

**Release Build:**
```bash
cd android
./gradlew assembleRelease
```

**Output Location:**
- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release: `android/app/build/outputs/apk/release/app-release.apk`

**Install APK on Device:**
```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

## 📋 Usage

### Adding a TV
1. Open the app
2. Tap "Select TV" or "Add New TV"
3. Enter TV name and IP address
4. Tap "Add TV"

### Pairing with TV
1. Select your TV from the list
2. A pairing code will appear on your TV screen
3. Enter the code in the app
4. Tap "Pair TV"

### Using Voice Commands
1. Tap the voice button (🎙️)
2. Speak your command clearly
3. The app will execute the command automatically

### Supported Voice Commands
- "Power on/off"
- "Volume up/down"
- "Channel up/down"
- "Mute"
- "Home"
- "Back"
- "Menu"
- "Input"
- And many more...

## 🏗️ Project Structure

```
LGRemoteApp/
├── android/                 # Android-specific code
├── ios/                     # iOS-specific code
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── DPad.tsx        # Directional pad component
│   │   └── RemoteButton.tsx # Remote button component
│   ├── screens/            # App screens
│   │   ├── TVRemoteScreen.tsx # Main remote screen
│   │   └── SettingsScreen.tsx # Settings screen
│   ├── services/           # Business logic services
│   │   ├── ConnectionManager.ts # Connection management
│   │   ├── StorageService.ts    # Persistent storage
│   │   ├── TVController.ts      # TV communication
│   │   ├── TVManager.ts         # TV management
│   │   ├── VoiceService.ts      # Voice commands
│   │   └── VolumeService.ts     # Volume control
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts
│   └── utils/              # Utility functions
├── assets/                 # Images and static assets
├── feature-standby/        # Future features (voice, etc.)
├── App.tsx                 # Main app component
├── package.json           # Dependencies and scripts
└── README.md              # This file
```

## 🔌 TV Compatibility

### Supported Protocols
- **ROAP (HTTP)**: Older LG TVs (2012-2018)
- **WebSocket**: Modern LG TVs (2019+)

### Network Requirements
- TV and phone must be on the same Wi-Fi network
- TV must have "LG Connect Apps" enabled
- Some TVs may require "Mobile TV On" to be enabled

## 🎯 Key Features Explained

### Persistent Storage
- TV configurations are saved automatically
- Pairing codes are stored securely
- App remembers last connected TV
- Auto-reconnection on app restart

### Connection Management
- Automatic retry logic for failed connections
- Offline mode for queued commands
- Heartbeat monitoring for connection health
- Background/foreground state handling

### Voice Integration
- Real-time speech recognition
- Predefined command mapping
- Visual and haptic feedback
- Error handling and fallbacks

## 🐛 Troubleshooting

### Common Issues

**App won't connect to TV:**
- Ensure TV and phone are on same Wi-Fi
- Check TV IP address is correct
- Verify "LG Connect Apps" is enabled on TV
- Try restarting both TV and app

**Voice commands not working:**
- Grant microphone permissions
- Check internet connection
- Ensure quiet environment
- Try speaking clearly and slowly

**App crashes on startup:**
- Clear app data and cache
- Reinstall the app
- Check device compatibility
- Update to latest version

### Debug Mode
Enable debug logging by setting `__DEV__ = true` in the code.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- React Native community for the excellent framework
- LG for the TV control protocols
- Contributors and testers

## 📞 Support

For support, please open an issue on GitHub or contact the development team.

## ✅ First Time Setup Checklist

After cloning the repository, ensure you have:

- [ ] **Node.js v18+** installed ([Download](https://nodejs.org/))
- [ ] **Android Studio** installed with Android SDK ([Download](https://developer.android.com/studio))
- [ ] **Java JDK 11+** installed (usually comes with Android Studio)
- [ ] **Android device** connected via USB (with USB debugging enabled) OR **Android Emulator** running
- [ ] Your **device/emulator** is on the **same Wi-Fi network** as your LG TV

### Verification Commands

```bash
# Check Node.js
node --version  # Should be v18.0.0 or higher

# Check npm
npm --version

# Check Android SDK (after Android Studio setup)
adb devices  # Should show your connected device
```

## 🎯 What to Expect After Setup

Once you run the setup script and start the app:

1. ✅ All dependencies will be installed
2. ✅ Gradle will be configured for Android builds
3. ✅ Metro bundler will start successfully
4. ✅ App will compile and launch on your device/emulator
5. ✅ You can immediately start adding and pairing with LG TVs

---

**Made with ❤️ for LG Smart TV users**
