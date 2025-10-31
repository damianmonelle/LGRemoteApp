import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Vibration,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

interface DPadProps {
  onCommand: (command: string) => void;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
}

interface DPadButtonProps {
  command: string;
  icon: string;
  label: string;
  onPress: (command: string) => void;
  disabled?: boolean;
  isCenter?: boolean;
  position: 'up' | 'down' | 'left' | 'right' | 'center';
  positionData?: { x: number; y: number };
  buttonSize?: number;
}

const DPadButton: React.FC<DPadButtonProps> = ({
  command,
  icon,
  label,
  onPress,
  disabled = false,
  isCenter = false,
  position,
  positionData,
  buttonSize = 50,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (disabled) return;

    // Haptic feedback (with error handling)
    try {
      Vibration.vibrate(50);
    } catch (error) {
      console.log('[DPad] Vibration not available:', error);
    }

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

    onPress(command);
  };

  const getButtonStyle = () => {
    const size = isCenter ? buttonSize * 1.2 : buttonSize;
    const backgroundColor = isCenter ? '#4CAF50' : '#2196F3';
    const borderColor = isCenter ? '#388E3C' : '#1976D2';
    
    return {
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: disabled ? '#9E9E9E' : backgroundColor,
      borderWidth: 2,
      borderColor: disabled ? '#757575' : borderColor,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 3,
    };
  };

  const getTextStyle = () => {
    const baseStyle = [styles.buttonText];
    
    if (isCenter) {
      baseStyle.push(styles.centerButtonText);
    } else {
      baseStyle.push(styles.directionButtonText);
    }

    if (disabled) {
      baseStyle.push(styles.buttonTextDisabled);
    }

    return baseStyle;
  };

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: positionData?.x || 0,
          top: positionData?.y || 0,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={getButtonStyle()}
        onPress={handlePress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonIcon}>{icon}</Text>
        <Text style={getTextStyle()}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export const DPad: React.FC<DPadProps> = ({
  onCommand,
  disabled = false,
  size = 'medium',
}) => {
  // Calculate precise dimensions and positioning
  const buttonSize = size === 'small' ? 40 : size === 'large' ? 60 : 50;
  const okButtonSize = buttonSize * 1.2;
  const containerSize = size === 'small' ? 240 : size === 'large' ? 320 : 280;
  
  // Calculate precise diamond positioning
  const centerX = containerSize / 2;
  const centerY = containerSize / 2;
  const diamondRadius = buttonSize * 1.4; // Distance from center to direction buttons
  
  // Calculate exact positions for diamond layout
  const positions = {
    up: { x: centerX - buttonSize/2, y: centerY - diamondRadius - buttonSize/2 },
    down: { x: centerX - buttonSize/2, y: centerY + diamondRadius - buttonSize/2 },
    left: { x: centerX - diamondRadius - buttonSize/2, y: centerY - buttonSize/2 },
    right: { x: centerX + diamondRadius - buttonSize/2, y: centerY - buttonSize/2 },
    center: { x: centerX - okButtonSize/2, y: centerY - okButtonSize/2 }
  };

  const getContainerStyle = () => {
    return {
      width: containerSize,
      height: containerSize,
      backgroundColor: '#F8F8F8',
      borderRadius: 20,
      borderWidth: 2,
      borderColor: '#E0E0E0',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
      padding: 20,
      position: 'relative',
      alignSelf: 'center',
    };
  };

  return (
    <View style={getContainerStyle()}>
      {/* UP Button */}
      <DPadButton
        command="UP"
        icon="⬆️"
        label="UP"
        onPress={onCommand}
        disabled={disabled}
        position="up"
        positionData={positions.up}
        buttonSize={buttonSize}
      />

      {/* LEFT Button */}
      <DPadButton
        command="LEFT"
        icon="⬅️"
        label="LEFT"
        onPress={onCommand}
        disabled={disabled}
        position="left"
        positionData={positions.left}
        buttonSize={buttonSize}
      />

      {/* CENTER OK Button */}
      <DPadButton
        command="OK"
        icon="⭕"
        label="OK"
        onPress={onCommand}
        disabled={disabled}
        isCenter={true}
        position="center"
        positionData={positions.center}
        buttonSize={buttonSize}
      />

      {/* RIGHT Button */}
      <DPadButton
        command="RIGHT"
        icon="➡️"
        label="RIGHT"
        onPress={onCommand}
        disabled={disabled}
        position="right"
        positionData={positions.right}
        buttonSize={buttonSize}
      />

      {/* DOWN Button */}
      <DPadButton
        command="DOWN"
        icon="⬇️"
        label="DOWN"
        onPress={onCommand}
        disabled={disabled}
        position="down"
        positionData={positions.down}
        buttonSize={buttonSize}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  buttonIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  buttonText: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  directionButtonText: {
    fontSize: 10,
    color: '#FFFFFF',
  },
  centerButtonText: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  buttonTextDisabled: {
    color: '#BDBDBD',
  },
});
