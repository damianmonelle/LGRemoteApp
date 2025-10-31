import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Vibration,
} from 'react-native';
import { VoiceCommand } from '../services/VoiceService';

interface VoiceFeedbackComponentProps {
  isListening: boolean;
  lastCommand?: VoiceCommand;
  error?: string;
  onAnimationComplete?: () => void;
}

export const VoiceFeedbackComponent: React.FC<VoiceFeedbackComponentProps> = ({
  isListening,
  lastCommand,
  error,
  onAnimationComplete,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const { width } = Dimensions.get('window');

  useEffect(() => {
    if (isListening) {
      startListeningAnimation();
    } else {
      stopListeningAnimation();
    }
  }, [isListening]);

  useEffect(() => {
    if (lastCommand) {
      showCommandFeedback();
    }
  }, [lastCommand]);

  useEffect(() => {
    if (error) {
      showErrorFeedback();
    }
  }, [error]);

  const startListeningAnimation = () => {
    // Pulse animation for listening state
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Show listening indicator
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const stopListeningAnimation = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  };

  const showCommandFeedback = () => {
    // Haptic feedback
    Vibration.vibrate(100);

    // Success animation
    Animated.sequence([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(1500),
      Animated.timing(slideAnim, {
        toValue: -50,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onAnimationComplete?.();
    });
  };

  const showErrorFeedback = () => {
    // Error haptic feedback
    Vibration.vibrate([100, 50, 100]);

    // Error animation
    Animated.sequence([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(slideAnim, {
        toValue: -50,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onAnimationComplete?.();
    });
  };

  if (!isListening && !lastCommand && !error) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Listening Indicator */}
      {isListening && (
        <Animated.View
          style={[
            styles.listeningIndicator,
            {
              transform: [
                { scale: scaleAnim },
                { scale: pulseAnim },
              ],
              opacity: opacityAnim,
            },
          ]}
        >
          <View style={styles.microphoneIcon}>
            <Text style={styles.microphoneEmoji}>🎤</Text>
          </View>
          <View style={styles.soundWaves}>
            {[...Array(3)].map((_, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.soundWave,
                  {
                    transform: [
                      {
                        scale: pulseAnim.interpolate({
                          inputRange: [1, 1.2],
                          outputRange: [0.8, 1.2],
                        }),
                      },
                    ],
                    opacity: pulseAnim.interpolate({
                      inputRange: [1, 1.2],
                      outputRange: [0.6, 1],
                    }),
                  },
                ]}
              />
            ))}
          </View>
        </Animated.View>
      )}

      {/* Command Feedback */}
      {lastCommand && (
        <Animated.View
          style={[
            styles.commandFeedback,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.successIcon}>
            <Text style={styles.checkmark}>✅</Text>
          </View>
          <View style={styles.commandInfo}>
            <Text style={styles.commandTitle}>Command Executed</Text>
            <Text style={styles.commandName}>{lastCommand.description}</Text>
            <Text style={styles.commandCategory}>{lastCommand.category}</Text>
          </View>
        </Animated.View>
      )}

      {/* Error Feedback */}
      {error && (
        <Animated.View
          style={[
            styles.errorFeedback,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.errorIcon}>
            <Text style={styles.errorEmoji}>❌</Text>
          </View>
          <View style={styles.errorInfo}>
            <Text style={styles.errorTitle}>Command Not Recognized</Text>
            <Text style={styles.errorMessage}>{error}</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  listeningIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  microphoneIcon: {
    marginRight: 15,
  },
  microphoneEmoji: {
    fontSize: 24,
  },
  soundWaves: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  soundWave: {
    width: 4,
    height: 20,
    backgroundColor: '#FFF',
    marginHorizontal: 2,
    borderRadius: 2,
  },
  commandFeedback: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.95)',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 15,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  successIcon: {
    marginRight: 15,
  },
  checkmark: {
    fontSize: 24,
  },
  commandInfo: {
    flex: 1,
  },
  commandTitle: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: 'bold',
  },
  commandName: {
    fontSize: 16,
    color: '#FFF',
    fontWeight: '600',
  },
  commandCategory: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textTransform: 'capitalize',
  },
  errorFeedback: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(244, 67, 54, 0.95)',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 15,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  errorIcon: {
    marginRight: 15,
  },
  errorEmoji: {
    fontSize: 24,
  },
  errorInfo: {
    flex: 1,
  },
  errorTitle: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: 'bold',
  },
  errorMessage: {
    fontSize: 14,
    color: '#FFF',
  },
});
