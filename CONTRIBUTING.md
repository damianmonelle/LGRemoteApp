# Contributing to LG Remote App

Thank you for your interest in contributing to the LG Remote App! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- React Native CLI
- Android Studio
- Git

### Development Setup
1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/lg-remote-app.git`
3. Install dependencies: `npm install`
4. Run setup script: `./setup.sh` (Linux/Mac) or `setup.bat` (Windows)
5. Start development: `npm start`

## 📝 How to Contribute

### Reporting Bugs
- Use the GitHub issue tracker
- Include detailed reproduction steps
- Provide device and OS information
- Include relevant logs

### Suggesting Features
- Use the GitHub issue tracker
- Describe the feature clearly
- Explain the use case
- Consider implementation complexity

### Code Contributions
1. Create a feature branch: `git checkout -b feature/your-feature-name`
2. Make your changes
3. Add tests if applicable
4. Run tests: `npm test`
5. Run linting: `npm run lint`
6. Commit your changes: `git commit -m "Add: your feature description"`
7. Push to your fork: `git push origin feature/your-feature-name`
8. Create a pull request

## 🏗️ Code Style

### TypeScript
- Use TypeScript for all new code
- Define proper interfaces and types
- Use strict type checking
- Avoid `any` type when possible

### React Native
- Follow React Native best practices
- Use functional components with hooks
- Implement proper error boundaries
- Use proper navigation patterns

### File Organization
- Keep components in `src/components/`
- Keep screens in `src/screens/`
- Keep services in `src/services/`
- Keep types in `src/types/`
- Keep utilities in `src/utils/`

### Naming Conventions
- Use PascalCase for components: `TVRemoteScreen`
- Use camelCase for functions: `connectToTV`
- Use UPPER_CASE for constants: `MAX_RETRY_ATTEMPTS`
- Use descriptive names

## 🧪 Testing

### Running Tests
```bash
npm test
```

### Test Coverage
- Aim for high test coverage
- Test critical functionality
- Test error scenarios
- Test edge cases

### Manual Testing
- Test on different Android versions
- Test on different screen sizes
- Test with different TV models
- Test network connectivity scenarios

## 📱 Building

### Debug Build
```bash
npm run build:android-debug
```

### Release Build
```bash
npm run build:android
```

### APK Location
- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release: `android/app/build/outputs/apk/release/app-release.apk`

## 🔍 Code Review Process

### Pull Request Guidelines
- Provide clear description
- Include screenshots for UI changes
- Reference related issues
- Ensure all tests pass
- Update documentation if needed

### Review Checklist
- [ ] Code follows style guidelines
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No breaking changes (unless intentional)
- [ ] Performance impact considered
- [ ] Security implications reviewed

## 🐛 Bug Fixes

### Priority Levels
1. **Critical**: App crashes, data loss
2. **High**: Major functionality broken
3. **Medium**: Minor functionality issues
4. **Low**: UI/UX improvements

### Fix Process
1. Reproduce the bug
2. Identify root cause
3. Implement fix
4. Add tests
5. Test thoroughly
6. Submit pull request

## ✨ Feature Development

### Feature Request Process
1. Discuss in issue tracker
2. Get approval from maintainers
3. Create detailed specification
4. Implement feature
5. Add tests and documentation
6. Submit pull request

### Feature Guidelines
- Keep features focused and atomic
- Consider backward compatibility
- Add proper error handling
- Include user documentation
- Consider performance impact

## 📚 Documentation

### Code Documentation
- Document complex functions
- Use JSDoc comments
- Explain business logic
- Include examples

### User Documentation
- Update README.md for new features
- Add screenshots for UI changes
- Update CHANGELOG.md
- Create user guides if needed

## 🤝 Community Guidelines

### Communication
- Be respectful and constructive
- Use clear and concise language
- Provide helpful feedback
- Ask questions when unsure

### Code of Conduct
- Treat everyone with respect
- Be inclusive and welcoming
- Focus on what's best for the community
- Show empathy towards others

## 📞 Getting Help

### Resources
- GitHub Issues: For bug reports and feature requests
- GitHub Discussions: For questions and general discussion
- README.md: For setup and usage instructions
- Code comments: For implementation details

### Contact
- Create an issue for questions
- Use discussions for general topics
- Tag maintainers for urgent issues

## 🎯 Areas for Contribution

### High Priority
- Voice command improvements
- Additional TV protocol support
- Performance optimizations
- UI/UX enhancements

### Medium Priority
- Additional input sources
- Customizable layouts
- Advanced settings
- Analytics integration

### Low Priority
- Theme customization
- Additional languages
- Widget support
- Wear OS companion

## 📋 Development Workflow

1. **Planning**: Discuss feature/bug in issue
2. **Development**: Create branch and implement
3. **Testing**: Test thoroughly on multiple devices
4. **Review**: Submit PR and address feedback
5. **Merge**: Maintainer reviews and merges
6. **Release**: Feature included in next release

Thank you for contributing to the LG Remote App! 🎉
