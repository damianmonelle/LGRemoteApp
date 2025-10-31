# 🔧 Voice Feature Integration Guide

## 📋 Step-by-Step Integration

### 1. 📦 Install Dependencies

```bash
# Navigate to your project root
cd LGRemoteApp

# Install voice recognition dependencies
npm install @react-native-voice/voice react-native-permissions

# For iOS, install pods
cd ios && pod install && cd ..
```

### 2. 🔐 Add Permissions

#### Android Permissions
Add to `android/app/src/main/AndroidManifest.xml`:
```xml
<!-- Microphone permission for voice recognition -->
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-feature android:name="android.hardware.microphone" android:required="true" />
```

#### iOS Permissions
Add to `ios/LGRemoteApp/Info.plist`:
```xml
<key>NSMicrophoneUsageDescription</key>
<string>LG Remote needs access to your microphone to recognize voice commands for controlling your TV.</string>
<key>NSSpeechRecognitionUsageDescription</key>
<string>LG Remote uses speech recognition to convert your voice commands into TV control actions.</string>
```

### 3. 🔄 Replace VoiceService

#### Backup Current Service
```bash
# Backup current voice service
cp src/services/VoiceService.ts src/services/VoiceService.ts.backup
```

#### Replace with New Implementation
```bash
# Copy new voice service
cp feature-standby/voice-feature/VoiceService.ts src/services/VoiceService.ts
```

### 4. 🎨 Update UI Components

#### Add New Components
```bash
# Copy new components
cp feature-standby/voice-feature/VoiceButton.tsx src/components/VoiceButton.tsx
cp feature-standby/voice-feature/VoiceFeedbackComponent.tsx src/components/VoiceFeedbackComponent.tsx
cp feature-standby/voice-feature/VoiceSettingsScreen.tsx src/screens/VoiceSettingsScreen.tsx
```

#### Update TVRemoteScreen.tsx
Replace the voice button section with:

```typescript
import { VoiceButton } from '../components/VoiceButton';
import { VoiceFeedbackComponent } from '../components/VoiceFeedbackComponent';
import { VoiceSettingsScreen } from '../screens/VoiceSettingsScreen';

// Add state for voice feedback
const [lastVoiceCommand, setLastVoiceCommand] = useState<VoiceCommand | null>(null);
const [voiceError, setVoiceError] = useState<string | null>(null);
const [showVoiceSettings, setShowVoiceSettings] = useState(false);

// Replace the existing voice button with:
<VoiceButton
  voiceService={voiceService}
  onCommandRecognized={(command) => {
    setLastVoiceCommand(command);
    setVoiceError(null);
  }}
  onError={(error) => {
    setVoiceError(error);
    setLastVoiceCommand(null);
  }}
  disabled={!isVoiceEnabled || !currentTV}
  size="medium"
/>

// Add voice feedback component
<VoiceFeedbackComponent
  isListening={isListening}
  lastCommand={lastVoiceCommand}
  error={voiceError}
  onAnimationComplete={() => {
    setLastVoiceCommand(null);
    setVoiceError(null);
  }}
/>

// Add voice settings modal
<VoiceSettingsScreen
  visible={showVoiceSettings}
  onClose={() => setShowVoiceSettings(false)}
  voiceService={voiceService}
/>
```

### 5. ⚙️ Update App Initialization

#### Modify TVRemoteScreen.tsx initialization
```typescript
const initializeApp = async () => {
  try {
    console.log('[TVRemoteScreen] Starting app initialization...');
    
    // Initialize connection manager first
    await connectionManager.initialize();
    
    // Load saved TVs
    await tvManager.loadSavedTVs();
    const tvs = tvManager.getSavedTVs();
    setSavedTVs(tvs);
    
    // Initialize voice service with proper error handling
    console.log('[TVRemoteScreen] Initializing voice service...');
    voiceService.setTVController(tvController);
    
    try {
      const voiceAvailable = await voiceService.initialize();
      setIsVoiceEnabled(voiceAvailable);
      console.log(`[TVRemoteScreen] Voice service initialized: ${voiceAvailable}`);
    } catch (voiceError) {
      console.error('[TVRemoteScreen] Voice service initialization failed:', voiceError);
      setIsVoiceEnabled(false);
    }
    
    // Rest of initialization...
  } catch (error) {
    console.error('[TVRemoteScreen] Failed to initialize app:', error);
  }
};
```

### 6. 🎯 Add Voice Settings Access

#### Add Settings Button
Add a settings button to access voice configuration:

```typescript
// Add to your quick buttons section
<TouchableOpacity 
  style={[styles.quickButton, styles.settingsButton]}
  onPress={() => setShowVoiceSettings(true)}
>
  <Text style={styles.quickButtonIcon}>⚙️</Text>
  <Text style={styles.quickButtonText}>Voice Settings</Text>
</TouchableOpacity>
```

### 7. 🧪 Test the Implementation

#### Test Checklist
- [ ] **Permissions** - Microphone permission granted
- [ ] **Voice Recognition** - Can hear and process voice input
- [ ] **Command Execution** - Voice commands control TV
- [ ] **Error Handling** - Proper error messages
- [ ] **UI Feedback** - Visual and haptic feedback
- [ ] **Settings** - Voice settings screen works
- [ ] **Custom Commands** - Can add/remove custom commands

#### Test Commands
Try these voice commands:
- "Volume up" - Should increase TV volume
- "Power" - Should turn TV on/off
- "Channel up" - Should change channel
- "Home" - Should go to home screen
- "Mute" - Should mute/unmute TV

### 8. 🐛 Troubleshooting

#### Common Issues and Solutions

**Issue: Voice recognition not working**
```bash
# Check if permissions are granted
adb shell dumpsys package com.lgremoteapp | grep permission

# Check microphone functionality
# Test on physical device (not simulator)
```

**Issue: Commands not recognized**
- Speak clearly and at normal volume
- Try different keyword variations
- Check command keywords in voice settings
- Ensure TV is connected

**Issue: App crashes on voice button press**
- Check if voice service is properly initialized
- Verify all dependencies are installed
- Check console logs for errors

**Issue: No haptic feedback**
- Ensure VIBRATE permission is granted
- Test on physical device
- Check if device supports vibration

### 9. 🚀 Build and Deploy

#### Clean Build
```bash
# Clean and rebuild
cd android
./gradlew clean
./gradlew assembleRelease
```

#### Test on Device
```bash
# Install on device
adb install -r app/build/outputs/apk/release/app-release.apk

# Test voice functionality
# Grant microphone permission when prompted
# Test voice commands
```

### 10. 📊 Performance Optimization

#### Optimize Voice Recognition
```typescript
// Adjust voice settings for better performance
voiceService.updateSettings({
  language: 'en-US',
  continuous: false,        // Disable for better battery life
  interimResults: false,    // Disable for better performance
  timeout: 5000,           // Reduce timeout for faster response
});
```

#### Memory Management
```typescript
// Clean up voice service when component unmounts
useEffect(() => {
  return () => {
    voiceService.destroy();
  };
}, []);
```

## 🎯 Integration Verification

### ✅ Success Indicators
- Voice button shows "Listening..." when pressed
- Voice commands are recognized and executed
- Visual feedback appears for successful commands
- Error messages show for unrecognized commands
- Voice settings screen opens and functions
- Custom commands can be added and removed

### ❌ Failure Indicators
- Voice button shows "Voice Unavailable"
- No response to voice commands
- App crashes when using voice features
- Permission denied errors
- No visual or haptic feedback

## 🔄 Rollback Plan

If issues occur, you can rollback:

```bash
# Restore original voice service
cp src/services/VoiceService.ts.backup src/services/VoiceService.ts

# Remove new components
rm src/components/VoiceButton.tsx
rm src/components/VoiceFeedbackComponent.tsx
rm src/screens/VoiceSettingsScreen.tsx

# Revert TVRemoteScreen.tsx changes
# Use git or your backup
```

## 📞 Support

If you encounter issues during integration:
1. Check the troubleshooting section
2. Verify all dependencies are installed
3. Test on physical device with microphone
4. Check console logs for detailed error messages
5. Ensure all permissions are properly configured

---

**Note:** This integration guide provides a complete step-by-step process to integrate the voice feature into your existing LG Remote App. Follow each step carefully and test thoroughly before deploying to production.
