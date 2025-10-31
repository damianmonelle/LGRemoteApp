# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-05

### Added
- Initial release of LG Remote App
- Support for both ROAP and WebSocket protocols
- Multiple TV management and switching
- Persistent connection management
- Voice command integration
- Volume control with slider
- Input source management
- D-pad navigation with geometric alignment
- Offline mode with command queuing
- Auto-reconnection on app restart
- Haptic feedback for better UX
- Modern, clean UI design
- Comprehensive error handling
- Connection retry logic
- Heartbeat monitoring
- Background/foreground state handling

### Features
- **TV Control**: Full remote control functionality
- **Voice Commands**: Speech recognition for hands-free control
- **Multiple TVs**: Add, save, and switch between multiple LG TVs
- **Persistent Storage**: Remembers settings and connections
- **Auto-Reconnect**: Automatically reconnects to last used TV
- **Offline Mode**: Queue commands when TV is unreachable
- **Modern UI**: Clean, intuitive interface with animations

### Technical
- React Native 0.81.4
- TypeScript support
- AsyncStorage for persistence
- Comprehensive logging
- Error handling and recovery
- Modular architecture
- Clean code structure

### Supported TVs
- LG Smart TVs (2012+)
- ROAP protocol (older TVs)
- WebSocket protocol (modern TVs)
- All LG TV models with network connectivity

### Requirements
- Android 5.0+ (API level 21)
- Node.js 18+
- React Native development environment
