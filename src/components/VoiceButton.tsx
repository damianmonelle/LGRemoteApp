import React, { useState, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Vibration,
} from 'react-native';
import { VoiceService, VoiceCommand } from '../services/VoiceService';

interface VoiceButtonProps {
  voiceService: VoiceService;
  onCommandRecognized?: (command: VoiceCommand) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
  style?: any;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  voiceService,
  onCommandRecognized,
  onError,
  disabled = false,
  size = 'medium',
  style,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<VoiceCommand | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Set up voice service callbacks
    voiceService.setCallbacks({
      onCommandRecognized: (command: string) => {
        const voiceCommand = voiceService.getVoiceCommands().find(cmd => cmd.command === command);
        if (voiceCommand) {
          setLastCommand(voiceCommand);
          onCommandRecognized?.(voiceCommand);
          
          // Clear last command after 3 seconds
          setTimeout(() => setLastCommand(null), 3000);
        }
      },
      onListeningStateChange: (listening: boolean) => {
        setIsListening(listening);
        if (listening) {
          startPulseAnimation();
        } else {
          stopPulseAnimation();
        }
      },
      onError: (errorMessage: string) => {
        setError(errorMessage);
        onError?.(errorMessage);
        
        // Clear error after 3 seconds
        setTimeout(() => setError(null), 3000);
      },
    });
  }, [voiceService, onCommandRecognized, onError]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const stopPulseAnimation = () => {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  };

  const handlePress = async () => {
    if (disabled) return;

    // Haptic feedback
    Vibration.vibrate(50);

    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    try {
      if (isListening) {
        await voiceService.stopListening();
      } else {
        await voiceService.startListening();
      }
    } catch (error) {
      console.error('Voice button error:', error);
      setError('Failed to start voice recognition');
    }
  };

  const getButtonStyle = () => {
    const baseStyle = [styles.button];
    
    // Size variations
    switch (size) {
      case 'small':
        baseStyle.push(styles.buttonSmall);
        break;
      case 'large':
        baseStyle.push(styles.buttonLarge);
        break;
      default:
        baseStyle.push(styles.buttonMedium);
    }

    // State variations
    if (disabled) {
      baseStyle.push(styles.buttonDisabled);
    } else if (isListening) {
      baseStyle.push(styles.buttonListening);
    } else if (error) {
      baseStyle.push(styles.buttonError);
    } else if (lastCommand) {
      baseStyle.push(styles.buttonSuccess);
    } else {
      baseStyle.push(styles.buttonNormal);
    }

    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle = [styles.buttonText];
    
    switch (size) {
      case 'small':
        baseStyle.push(styles.buttonTextSmall);
        break;
      case 'large':
        baseStyle.push(styles.buttonTextLarge);
        break;
      default:
        baseStyle.push(styles.buttonTextMedium);
    }

    if (disabled) {
      baseStyle.push(styles.buttonTextDisabled);
    }

    return baseStyle;
  };

  const getButtonText = () => {
    if (disabled) return 'Voice Unavailable';
    if (isListening) return 'Listening...';
    if (error) return 'Try Again';
    if (lastCommand) return 'Command Sent!';
    return 'Voice';
  };

  const getIcon = () => {
    if (disabled) return '🚫';
    if (isListening) return '🎤';
    if (error) return '⚠️';
    if (lastCommand) return '✅';
    return '🎤';
  };

  return (
    <Animated.View
      style={[
        {
          transform: [
            { scale: scaleAnim },
            { scale: isListening ? pulseAnim : 1 },
          ],
        },
        style,
      ]}
    >
      <TouchableOpacity
        style={getButtonStyle()}
        onPress={handlePress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <Text style={styles.icon}>{getIcon()}</Text>
        <Text style={getTextStyle()}>{getButtonText()}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  
  // Size variations
  buttonSmall: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 80,
  },
  buttonMedium: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    minWidth: 100,
  },
  buttonLarge: {
    paddingHorizontal: 30,
    paddingVertical: 16,
    minWidth: 120,
  },
  
  // State variations
  buttonNormal: {
    backgroundColor: '#4CAF50',
  },
  buttonListening: {
    backgroundColor: '#FF9800',
  },
  buttonSuccess: {
    backgroundColor: '#2196F3',
  },
  buttonError: {
    backgroundColor: '#F44336',
  },
  buttonDisabled: {
    backgroundColor: '#9E9E9E',
  },
  
  // Text styles
  buttonText: {
    color: '#FFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonTextSmall: {
    fontSize: 12,
  },
  buttonTextMedium: {
    fontSize: 14,
  },
  buttonTextLarge: {
    fontSize: 16,
  },
  buttonTextDisabled: {
    color: '#BDBDBD',
  },
  
  // Icon
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
});
