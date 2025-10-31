import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  Switch,
  Dimensions,
} from 'react-native';
import { TVController } from '../services/TVController';
import { TVManager, TVDevice } from '../services/TVManager';
import { VoiceService } from '../services/VoiceService';
import { VolumeService } from '../services/VolumeService';
import { ConnectionManager } from '../services/ConnectionManager';
import { RemoteButton } from '../components/RemoteButton';
import { DPad } from '../components/DPad';
import { VoiceButton } from '../components/VoiceButton';
import { VoiceFeedbackComponent } from '../components/VoiceFeedbackComponent';
import { VoiceSettingsScreen } from './VoiceSettingsScreen';
import { VoiceCommand } from '../services/VoiceService';

const { width } = Dimensions.get('window');

export const TVRemoteScreen: React.FC = () => {
  const [connectionManager] = useState(() => ConnectionManager.getInstance());
  const [tvController] = useState(() => connectionManager.getTVController());
  const [tvManager] = useState(() => TVManager.getInstance());
  const [voiceService] = useState(() => VoiceService.getInstance());
  const [volumeService] = useState(() => VolumeService.getInstance(tvController));
  
  const [isConnected, setIsConnected] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [queuedCommandsCount, setQueuedCommandsCount] = useState(0);
  const [currentTV, setCurrentTV] = useState<TVDevice | null>(null);
  const [savedTVs, setSavedTVs] = useState<TVDevice[]>([]);
  const [tvIP, setTvIP] = useState('');
  const [pairingCode, setPairingCode] = useState('');
  const [showPairingModal, setShowPairingModal] = useState(false);
  const [showTVManagerModal, setShowTVManagerModal] = useState(false);
  const [showAddTVModal, setShowAddTVModal] = useState(false);
  const [showVolumeModal, setShowVolumeModal] = useState(false);
  const [showInputModal, setShowInputModal] = useState(false);
  const [newTVName, setNewTVName] = useState('');
  const [newTVIP, setNewTVIP] = useState('');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastVoiceCommand, setLastVoiceCommand] = useState<VoiceCommand | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [volume, setVolume] = useState(50);
  const [isMuted, setIsMuted] = useState(false);
  const [currentInput, setCurrentInput] = useState('TV');

  const pairingInputRef = useRef<TextInput>(null);

  useEffect(() => {
    console.log('[TVRemoteScreen] Component mounted, initializing app...');
    initializeApp();
    
    // Cleanup function
    return () => {
      console.log('[TVRemoteScreen] Component unmounting, cleaning up...');
      connectionManager.destroy();
    };
  }, []);

  // Set up voice service callbacks
  useEffect(() => {
    voiceService.setCallbacks({
      onCommandRecognized: (command: string) => {
        const voiceCommand = voiceService.getVoiceCommands().find(cmd => cmd.command === command);
        if (voiceCommand) {
          setLastVoiceCommand(voiceCommand);
          setVoiceError(null);
        }
      },
      onListeningStateChange: (listening: boolean) => {
        setIsListening(listening);
      },
      onError: (error: string) => {
        setVoiceError(error);
        setLastVoiceCommand(null);
      },
    });
  }, [voiceService]);

  const initializeApp = async () => {
    try {
      console.log('[TVRemoteScreen] Starting app initialization...');
      
      // Initialize connection manager first
      console.log('[TVRemoteScreen] Initializing connection manager...');
      await connectionManager.initialize();
      
      // Load saved TVs
      await tvManager.loadSavedTVs();
      const tvs = tvManager.getSavedTVs();
      setSavedTVs(tvs);
      console.log(`[TVRemoteScreen] Loaded ${tvs.length} saved TVs`);
      
      // Initialize voice service and connect it to TV controller
      console.log('[TVRemoteScreen] Initializing voice service...');
      voiceService.setTVController(tvController);
      const voiceAvailable = await voiceService.initialize();
      setIsVoiceEnabled(voiceAvailable);
      console.log(`[TVRemoteScreen] Voice service initialized: ${voiceAvailable}`);
      
      // Check if connection manager has a last connected TV
      const lastConnectedTV = connectionManager.getCurrentTV();
      if (lastConnectedTV) {
        console.log(`[TVRemoteScreen] Found last connected TV: ${lastConnectedTV.name}`);
        setCurrentTV(lastConnectedTV);
        setIsConnected(connectionManager.isConnected());
        setIsOfflineMode(tvController.isInOfflineMode());
      } else if (tvs.length > 0) {
        // Fallback to most recently connected TV from saved list
        const lastTV = tvs.sort((a, b) => 
          new Date(b.lastConnected).getTime() - new Date(a.lastConnected).getTime()
        )[0];
        console.log(`[TVRemoteScreen] Auto-connecting to most recent TV: ${lastTV.name} (${lastTV.ip})`);
        setCurrentTV(lastTV);
        await connectToTV(lastTV);
      } else {
        console.log('[TVRemoteScreen] No saved TVs found, user needs to add one');
      }
      
      updateConnectionStatus();
      console.log('[TVRemoteScreen] App initialization completed');
    } catch (error) {
      console.error('[TVRemoteScreen] Failed to initialize app:', error);
    }
  };

  const updateConnectionStatus = async () => {
    setIsConnected(tvController.isTVConnected());
    setIsOfflineMode(tvController.isInOfflineMode());
    setQueuedCommandsCount(await tvController.getQueuedCommandsCount());
  };

  const connectToTV = async (tv: TVDevice) => {
    try {
      console.log(`[TVRemoteScreen] Attempting to connect to TV: ${tv.name} (${tv.ip})`);
      setTvIP(tv.ip);
      setCurrentTV(tv); // Set current TV first so pairing can reference it
      
      // Use connection manager to connect
      const connected = await connectionManager.connectToTV(tv);
      
      if (connected) {
        console.log(`[TVRemoteScreen] Successfully connected to TV: ${tv.name}`);
        if (tvController.needsPairingCode()) {
          console.log('[TVRemoteScreen] TV requires pairing code');
          setShowPairingModal(true);
          setTimeout(() => pairingInputRef.current?.focus(), 100);
          // Don't clear currentTV here - we're connected but need pairing
        } else {
          console.log('[TVRemoteScreen] TV connected without pairing required');
          // Update the current TV state
          const updatedTV = { ...tv, isConnected: true, lastConnected: new Date() };
          setCurrentTV(updatedTV);
          
          // Update the saved TVs list
          const updatedTVs = savedTVs.map(savedTV => 
            savedTV.id === tv.id ? updatedTV : savedTV
          );
          setSavedTVs(updatedTVs);
          
          setIsConnected(true);
          setIsOfflineMode(false);
          await updateConnectionStatus();
        }
      } else {
        console.log(`[TVRemoteScreen] Failed to connect to TV: ${tv.name}`);
        setCurrentTV(null); // Clear current TV on connection failure
        Alert.alert('Connection Failed', 'Could not connect to TV. Check IP address and network connection.');
      }
    } catch (error) {
      console.error('[TVRemoteScreen] Connection error:', error);
      setCurrentTV(null); // Clear current TV on error
      Alert.alert('Connection Error', 'Failed to connect to TV');
    }
  };

  const handlePairing = async () => {
    try {
      console.log(`[TVRemoteScreen] Attempting to pair with code: ${pairingCode}`);
      const success = await tvController.completePairing(pairingCode);
      if (success) {
        console.log('[TVRemoteScreen] Pairing successful');
        setShowPairingModal(false);
        setPairingCode('');
        
        if (currentTV) {
          // Update connection manager with the paired TV
          await connectionManager.connectToTV(currentTV);
          
          // Update the current TV state
          const updatedTV = { ...currentTV, isConnected: true, lastConnected: new Date() };
          setCurrentTV(updatedTV);
          
          // Update the saved TVs list
          const updatedTVs = savedTVs.map(tv => 
            tv.id === currentTV.id ? updatedTV : tv
          );
          setSavedTVs(updatedTVs);
          
          // Update connection status
          setIsConnected(true);
          setIsOfflineMode(false);
          await updateConnectionStatus();
          
          console.log(`[TVRemoteScreen] TV ${currentTV.name} is now connected and paired`);
        }
        Alert.alert('Success', 'TV paired successfully!');
      } else {
        console.log('[TVRemoteScreen] Pairing failed - invalid code');
        Alert.alert('Pairing Failed', 'Invalid pairing code. Please try again.');
      }
    } catch (error) {
      console.error('[TVRemoteScreen] Pairing error:', error);
      Alert.alert('Pairing Error', 'Failed to complete pairing');
    }
  };

  const sendCommand = async (command: string) => {
    try {
      // Check if we have a valid TV connection before sending commands
      if (!currentTV || !currentTV.ip || currentTV.ip.trim() === '') {
        console.log(`[TVRemoteScreen] Cannot send command ${command}: No TV selected or invalid IP`);
        Alert.alert('No TV Selected', 'Please select a TV first before sending commands');
        return;
      }

      console.log(`[TVRemoteScreen] Sending command: ${command} to TV: ${currentTV.name} (${currentTV.ip})`);
      await tvController.sendCommand(command);
      await updateConnectionStatus();
      console.log(`[TVRemoteScreen] Command sent successfully: ${command}`);
    } catch (error) {
      console.error('[TVRemoteScreen] Command error:', error);
      Alert.alert('Command Failed', `Failed to send ${command} command`);
    }
  };

  const handleVoiceCommand = async () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
    } else {
      try {
        setIsListening(true);
        await voiceService.startListening();
        setIsListening(false);
      } catch (error) {
        console.error('Voice command error:', error);
        setIsListening(false);
        Alert.alert('Voice Error', 'Failed to process voice command');
      }
    }
  };

  const handleVolumeChange = async (newVolume: number) => {
    try {
      await volumeService.setVolume(newVolume);
      setVolume(newVolume);
    } catch (error) {
      console.error('Volume change error:', error);
    }
  };

  const handleMuteToggle = async () => {
    try {
      await volumeService.toggleMute();
      setIsMuted(!isMuted);
    } catch (error) {
      console.error('Mute toggle error:', error);
    }
  };

  const handleInputChange = async (inputId: string) => {
    try {
      await volumeService.setInputSource(inputId);
      const source = volumeService.getInputSources().find(s => s.id === inputId);
      setCurrentInput(source?.name || 'Unknown');
      setShowInputModal(false);
    } catch (error) {
      console.error('Input change error:', error);
    }
  };

  const addNewTV = async () => {
    console.log('[TVRemoteScreen] Add New TV button pressed');
    setShowTVManagerModal(false);
    setShowAddTVModal(true);
  };

  const handleAddTV = async () => {
    console.log('[TVRemoteScreen] Adding new TV:', { name: newTVName, ip: newTVIP });
    if (!newTVName.trim() || !newTVIP.trim()) {
      Alert.alert('Error', 'Please enter both TV name and IP address');
      return;
    }

    try {
      const newTV = await tvManager.addTV(newTVName.trim(), newTVIP.trim());
      setSavedTVs([...savedTVs, newTV]);
      setNewTVName('');
      setNewTVIP('');
      setShowAddTVModal(false);
      Alert.alert('Success', 'TV added successfully!');
      console.log('[TVRemoteScreen] TV added successfully:', newTV);
    } catch (error) {
      console.error('[TVRemoteScreen] Error adding TV:', error);
      Alert.alert('Error', 'Failed to add TV');
    }
  };

  const remoteButtons: Array<{id: string, command: string, label: string, icon?: string}> = [
    { id: 'power', command: 'POWER', label: 'Power', icon: '🔌' },
    { id: 'home', command: 'HOME', label: 'Home', icon: '🏠' },
    { id: 'back', command: 'BACK', label: 'Back', icon: '⬅️' },
    { id: 'menu', command: 'MENU', label: 'Menu', icon: '☰' },
    { id: 'channelup', command: 'CHANNELUP', label: 'Ch+', icon: '📺' },
    { id: 'channeldown', command: 'CHANNELDOWN', label: 'Ch-', icon: '📺' },
  ];

  const numberButtons = [
    { id: 'number_1', command: 'NUMBER_1', label: '1' },
    { id: 'number_2', command: 'NUMBER_2', label: '2' },
    { id: 'number_3', command: 'NUMBER_3', label: '3' },
    { id: 'number_4', command: 'NUMBER_4', label: '4' },
    { id: 'number_5', command: 'NUMBER_5', label: '5' },
    { id: 'number_6', command: 'NUMBER_6', label: '6' },
    { id: 'number_7', command: 'NUMBER_7', label: '7' },
    { id: 'number_8', command: 'NUMBER_8', label: '8' },
    { id: 'number_9', command: 'NUMBER_9', label: '9' },
    { id: 'number_0', command: 'NUMBER_0', label: '0' },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Connection Status */}
      <View style={styles.statusBar}>
        <View style={[styles.statusIndicator, { backgroundColor: isConnected ? '#4CAF50' : isOfflineMode ? '#FF9800' : '#F44336' }]} />
        <Text style={styles.statusText}>
          {isConnected ? 'Connected' : isOfflineMode ? 'Offline Mode' : 'Disconnected'}
        </Text>
        {currentTV && (
          <Text style={styles.tvNameText}>{currentTV.name}</Text>
        )}
        {queuedCommandsCount > 0 && (
          <Text style={styles.queuedText}>({queuedCommandsCount} queued)</Text>
        )}
      </View>

      {/* TV Selection */}
      <View style={styles.tvSelector}>
        <Text style={styles.sectionTitle}>Current TV:</Text>
        <TouchableOpacity 
          style={styles.tvButton}
          onPress={() => setShowTVManagerModal(true)}
        >
          <Text style={styles.tvButtonText}>
            {currentTV ? currentTV.name : 'Select TV'}
          </Text>
          <Text style={styles.tvButtonSubtext}>
            {currentTV ? currentTV.ip : 'Tap to manage TVs'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Quick Controls */}
      <View style={styles.quickControls}>
        <TouchableOpacity 
          style={[styles.quickButton, styles.volumeButton]}
          onPress={() => setShowVolumeModal(true)}
        >
          <Text style={styles.quickButtonIcon}>🔊</Text>
          <Text style={styles.quickButtonText}>Volume</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.quickButton, styles.inputButton]}
          onPress={() => setShowInputModal(true)}
        >
          <Text style={styles.quickButtonIcon}>📺</Text>
          <Text style={styles.quickButtonText}>Input</Text>
        </TouchableOpacity>
        
        {isVoiceEnabled && (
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
            disabled={!currentTV || !currentTV.ip}
          />
        )}
      </View>

      {/* Remote Control Grid */}
      <View style={styles.remoteGrid}>
        {remoteButtons.map((button) => (
          <RemoteButton
            key={button.id}
            command={button.command}
            label={button.label}
            icon={button.icon}
            onPress={() => sendCommand(button.command)}
            disabled={!currentTV || !currentTV.ip}
          />
        ))}
      </View>

      {/* D-Pad Navigation */}
      <View style={styles.dpadContainer}>
        <DPad
          onCommand={sendCommand}
          disabled={!currentTV || !currentTV.ip}
          size="medium"
        />
      </View>

      {/* Number Pad */}
      <View style={styles.numberPad}>
        {/* First Row: 1, 2, 3 */}
        <View style={styles.numberRow}>
          {numberButtons.slice(0, 3).map((button) => (
            <RemoteButton
              key={button.id}
              command={button.command}
              label={button.label}
              onPress={() => sendCommand(button.command)}
              disabled={!currentTV || !currentTV.ip}
            />
          ))}
        </View>
        
        {/* Second Row: 4, 5, 6 */}
        <View style={styles.numberRow}>
          {numberButtons.slice(3, 6).map((button) => (
            <RemoteButton
              key={button.id}
              command={button.command}
              label={button.label}
              onPress={() => sendCommand(button.command)}
              disabled={!currentTV || !currentTV.ip}
            />
          ))}
        </View>
        
        {/* Third Row: 7, 8, 9 */}
        <View style={styles.numberRow}>
          {numberButtons.slice(6, 9).map((button) => (
            <RemoteButton
              key={button.id}
              command={button.command}
              label={button.label}
              onPress={() => sendCommand(button.command)}
              disabled={!currentTV || !currentTV.ip}
            />
          ))}
        </View>
        
        {/* Fourth Row: 0 (centered) */}
        <View style={styles.numberRow}>
          <View style={styles.numberSpacer} />
          <RemoteButton
            key={numberButtons[9].id}
            command={numberButtons[9].command}
            label={numberButtons[9].label}
            onPress={() => sendCommand(numberButtons[9].command)}
            disabled={!currentTV || !currentTV.ip}
          />
          <View style={styles.numberSpacer} />
        </View>
      </View>

      {/* Volume Modal */}
      <Modal visible={showVolumeModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Volume Control</Text>
            
            <View style={styles.volumeContainer}>
              <Text style={styles.volumeLabel}>Volume: {volume}</Text>
              <View style={styles.volumeSliderContainer}>
                <TouchableOpacity 
                  style={styles.volumeSliderButton}
                  onPress={() => {
                    const newVolume = Math.max(0, volume - 10);
                    setVolume(newVolume);
                    handleVolumeChange(newVolume);
                  }}
                >
                  <Text style={styles.volumeSliderButtonText}>-10</Text>
                </TouchableOpacity>
                
                <View style={styles.volumeSliderTrack}>
                  <View style={[styles.volumeSliderFill, { width: `${volume}%` }]} />
                </View>
                
                <TouchableOpacity 
                  style={styles.volumeSliderButton}
                  onPress={() => {
                    const newVolume = Math.min(100, volume + 10);
                    setVolume(newVolume);
                    handleVolumeChange(newVolume);
                  }}
                >
                  <Text style={styles.volumeSliderButtonText}>+10</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.volumeButtons}>
              <TouchableOpacity 
                style={styles.volumeButton}
                onPress={() => volumeService.volumeDown()}
              >
                <Text style={styles.volumeButtonText}>-</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.volumeButton, isMuted && styles.muteButton]}
                onPress={handleMuteToggle}
              >
                <Text style={styles.volumeButtonText}>
                  {isMuted ? '🔇' : '🔊'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.volumeButton}
                onPress={() => volumeService.volumeUp()}
              >
                <Text style={styles.volumeButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowVolumeModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Input Source Modal */}
      <Modal visible={showInputModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Input Source</Text>
            
            <View style={styles.inputList}>
              {volumeService.getInputSources().map((source) => (
                <TouchableOpacity
                  key={source.id}
                  style={[
                    styles.inputItem,
                    source.isActive && styles.inputItemActive
                  ]}
                  onPress={() => handleInputChange(source.id)}
                >
                  <Text style={[
                    styles.inputItemText,
                    source.isActive && styles.inputItemTextActive
                  ]}>
                    {source.name}
                  </Text>
                  {source.isActive && <Text style={styles.activeIndicator}>●</Text>}
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowInputModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* TV Manager Modal */}
      <Modal visible={showTVManagerModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Manage TVs</Text>
            
            <ScrollView style={styles.tvList}>
              {savedTVs.map((tv) => (
                <TouchableOpacity
                  key={tv.id}
                  style={[
                    styles.tvItem,
                    currentTV?.id === tv.id && styles.tvItemActive
                  ]}
                  onPress={() => {
                    connectToTV(tv);
                    setShowTVManagerModal(false);
                  }}
                >
                  <View style={styles.tvItemInfo}>
                    <Text style={styles.tvItemName}>{tv.name}</Text>
                    <Text style={styles.tvItemIP}>{tv.ip}</Text>
                    <Text style={styles.tvItemDate}>
                      Last connected: {new Date(tv.lastConnected).toLocaleDateString()}
                    </Text>
                  </View>
                  {currentTV?.id === tv.id && <Text style={styles.activeIndicator}>●</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity 
              style={styles.addButton}
              onPress={addNewTV}
            >
              <Text style={styles.addButtonText}>+ Add New TV</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowTVManagerModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add TV Modal */}
      <Modal visible={showAddTVModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New TV</Text>
            
            <TextInput
              style={styles.pairingInput}
              value={newTVName}
              onChangeText={setNewTVName}
              placeholder="Enter TV name (e.g., Living Room TV)"
              autoCapitalize="words"
            />
            
            <TextInput
              style={styles.pairingInput}
              value={newTVIP}
              onChangeText={setNewTVIP}
              placeholder="Enter TV IP address (e.g., 192.168.1.100)"
              keyboardType="numeric"
              autoCapitalize="none"
            />

            <View style={styles.pairingButtons}>
              <TouchableOpacity 
                style={styles.pairingButton}
                onPress={handleAddTV}
              >
                <Text style={styles.pairingButtonText}>Add TV</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.pairingButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddTVModal(false);
                  setNewTVName('');
                  setNewTVIP('');
                }}
              >
                <Text style={styles.pairingButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Pairing Modal */}
      <Modal visible={showPairingModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>TV Pairing</Text>
            <Text style={styles.pairingText}>
              Enter the pairing code displayed on your TV:
            </Text>
            
            <TextInput
              ref={pairingInputRef}
              style={styles.pairingInput}
              value={pairingCode}
              onChangeText={setPairingCode}
              placeholder="Enter pairing code"
              keyboardType="numeric"
              maxLength={8}
            />

            <View style={styles.pairingButtons}>
              <TouchableOpacity 
                style={styles.pairingButton}
                onPress={handlePairing}
              >
                <Text style={styles.pairingButtonText}>Pair</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.pairingButton, styles.cancelButton]}
                onPress={() => {
                  setShowPairingModal(false);
                  setPairingCode('');
                }}
              >
                <Text style={styles.pairingButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Voice Feedback Component */}
      <VoiceFeedbackComponent
        isListening={isListening}
        lastCommand={lastVoiceCommand || undefined}
        error={voiceError || undefined}
        onAnimationComplete={() => {
          setLastVoiceCommand(null);
          setVoiceError(null);
        }}
      />

      {/* Voice Settings Modal */}
      <VoiceSettingsScreen
        visible={showVoiceSettings}
        onClose={() => setShowVoiceSettings(false)}
        voiceService={voiceService}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  tvNameText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  queuedText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  tvSelector: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  tvButton: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  tvButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  tvButtonSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  quickControls: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  quickButton: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  volumeButton: {
    backgroundColor: '#E3F2FD',
  },
  inputButton: {
    backgroundColor: '#F3E5F5',
  },
  voiceButton: {
    backgroundColor: '#E8F5E8',
  },
  voiceButtonActive: {
    backgroundColor: '#4CAF50',
  },
  quickButtonIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  quickButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  remoteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    justifyContent: 'space-between',
  },
  dpadContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#F8F8F8',
    marginHorizontal: 16,
    borderRadius: 15,
    marginVertical: 10,
  },
  numberPad: {
    padding: 16,
  },
  numberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  numberSpacer: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: width * 0.9,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  volumeContainer: {
    marginBottom: 20,
  },
  volumeLabel: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  volumeSliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  volumeSliderButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  volumeSliderButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  volumeSliderTrack: {
    flex: 1,
    height: 20,
    backgroundColor: '#E0E0E0',
    borderRadius: 10,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  volumeSliderFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 10,
  },
  volumeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  volumeButton: {
    backgroundColor: '#f0f0f0',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  muteButton: {
    backgroundColor: '#FF9800',
  },
  volumeButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  inputList: {
    marginBottom: 20,
  },
  inputItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  inputItemActive: {
    backgroundColor: '#E3F2FD',
  },
  inputItemText: {
    fontSize: 16,
    color: '#333',
  },
  inputItemTextActive: {
    fontWeight: 'bold',
    color: '#1976D2',
  },
  activeIndicator: {
    fontSize: 20,
    color: '#4CAF50',
  },
  tvList: {
    maxHeight: 300,
    marginBottom: 20,
  },
  tvItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tvItemActive: {
    backgroundColor: '#E3F2FD',
  },
  tvItemInfo: {
    flex: 1,
  },
  tvItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  tvItemIP: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  tvItemDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
  },
  pairingText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  pairingInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  pairingButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  pairingButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  pairingButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
