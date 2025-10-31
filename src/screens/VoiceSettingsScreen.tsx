import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
  TextInput,
  FlatList,
} from 'react-native';
import { VoiceService, VoiceCommand, VoiceSettings } from '../services/VoiceService';

interface VoiceSettingsScreenProps {
  visible: boolean;
  onClose: () => void;
  voiceService: VoiceService;
}

export const VoiceSettingsScreen: React.FC<VoiceSettingsScreenProps> = ({
  visible,
  onClose,
  voiceService,
}) => {
  const [settings, setSettings] = useState<VoiceSettings>(voiceService.getSettings());
  const [voiceCommands, setVoiceCommands] = useState<VoiceCommand[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<VoiceCommand['category'] | 'all'>('all');
  const [showAddCommandModal, setShowAddCommandModal] = useState(false);
  const [newCommand, setNewCommand] = useState<Partial<VoiceCommand>>({
    command: '',
    description: '',
    keywords: [],
    category: 'menu'
  });

  const categories: { key: VoiceCommand['category'] | 'all', label: string }[] = [
    { key: 'all', label: 'All Commands' },
    { key: 'power', label: 'Power' },
    { key: 'volume', label: 'Volume' },
    { key: 'navigation', label: 'Navigation' },
    { key: 'channel', label: 'Channel' },
    { key: 'menu', label: 'Menu' },
    { key: 'input', label: 'Input' },
  ];

  useEffect(() => {
    if (visible) {
      loadVoiceCommands();
      setSettings(voiceService.getSettings());
    }
  }, [visible]);

  const loadVoiceCommands = () => {
    const commands = selectedCategory === 'all' 
      ? voiceService.getVoiceCommands()
      : voiceService.getCommandsByCategory(selectedCategory);
    setVoiceCommands(commands);
  };

  useEffect(() => {
    loadVoiceCommands();
  }, [selectedCategory]);

  const handleSettingChange = (key: keyof VoiceSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    voiceService.updateSettings(newSettings);
  };

  const handleAddCustomCommand = () => {
    if (!newCommand.command || !newCommand.description || !newCommand.keywords?.length) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const command: VoiceCommand = {
      command: newCommand.command.toUpperCase(),
      description: newCommand.description,
      keywords: newCommand.keywords,
      category: newCommand.category || 'menu'
    };

    voiceService.addCustomCommand(command);
    setNewCommand({ command: '', description: '', keywords: [], category: 'menu' });
    setShowAddCommandModal(false);
    loadVoiceCommands();
    Alert.alert('Success', 'Custom command added successfully');
  };

  const handleRemoveCommand = (command: string) => {
    Alert.alert(
      'Remove Command',
      'Are you sure you want to remove this command?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            voiceService.removeCustomCommand(command);
            loadVoiceCommands();
          }
        }
      ]
    );
  };

  const renderCommandItem = ({ item }: { item: VoiceCommand }) => (
    <View style={styles.commandItem}>
      <View style={styles.commandHeader}>
        <Text style={styles.commandName}>{item.command}</Text>
        <Text style={styles.commandCategory}>{item.category}</Text>
      </View>
      <Text style={styles.commandDescription}>{item.description}</Text>
      <View style={styles.keywordsContainer}>
        {item.keywords.map((keyword, index) => (
          <View key={index} style={styles.keywordTag}>
            <Text style={styles.keywordText}>"{keyword}"</Text>
          </View>
        ))}
      </View>
      {item.command.startsWith('CUSTOM_') && (
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveCommand(item.command)}
        >
          <Text style={styles.removeButtonText}>Remove</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderAddCommandModal = () => (
    <Modal visible={showAddCommandModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Add Custom Command</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Command (e.g., CUSTOM_NETFLIX)"
            value={newCommand.command}
            onChangeText={(text) => setNewCommand({ ...newCommand, command: text })}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Description (e.g., Launch Netflix)"
            value={newCommand.description}
            onChangeText={(text) => setNewCommand({ ...newCommand, description: text })}
          />
          
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Keywords (comma-separated, e.g., netflix, open netflix, launch netflix)"
            value={newCommand.keywords?.join(', ')}
            onChangeText={(text) => setNewCommand({ 
              ...newCommand, 
              keywords: text.split(',').map(k => k.trim()).filter(k => k.length > 0)
            })}
            multiline
            numberOfLines={3}
          />
          
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => setShowAddCommandModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.addButton]}
              onPress={handleAddCustomCommand}
            >
              <Text style={styles.addButtonText}>Add Command</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Voice Settings</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {/* Voice Recognition Settings */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recognition Settings</Text>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Language</Text>
                <TextInput
                  style={styles.languageInput}
                  value={settings.language}
                  onChangeText={(text) => handleSettingChange('language', text)}
                  placeholder="en-US"
                />
              </View>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Continuous Recognition</Text>
                <Switch
                  value={settings.continuous}
                  onValueChange={(value) => handleSettingChange('continuous', value)}
                />
              </View>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Interim Results</Text>
                <Switch
                  value={settings.interimResults}
                  onValueChange={(value) => handleSettingChange('interimResults', value)}
                />
              </View>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Timeout (ms)</Text>
                <TextInput
                  style={styles.numberInput}
                  value={settings.timeout.toString()}
                  onChangeText={(text) => handleSettingChange('timeout', parseInt(text) || 10000)}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Voice Commands */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Voice Commands</Text>
                <TouchableOpacity
                  style={styles.addCommandButton}
                  onPress={() => setShowAddCommandModal(true)}
                >
                  <Text style={styles.addCommandButtonText}>+ Add Custom</Text>
                </TouchableOpacity>
              </View>
              
              {/* Category Filter */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryFilter}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.key}
                    style={[
                      styles.categoryButton,
                      selectedCategory === category.key && styles.categoryButtonActive
                    ]}
                    onPress={() => setSelectedCategory(category.key)}
                  >
                    <Text style={[
                      styles.categoryButtonText,
                      selectedCategory === category.key && styles.categoryButtonTextActive
                    ]}>
                      {category.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              
              {/* Commands List */}
              <FlatList
                data={voiceCommands}
                renderItem={renderCommandItem}
                keyExtractor={(item) => item.command}
                style={styles.commandsList}
                showsVerticalScrollIndicator={false}
              />
            </View>
          </ScrollView>
        </View>
      </View>
      
      {renderAddCommandModal()}
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 10,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666',
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  languageInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 5,
    padding: 8,
    width: 100,
    textAlign: 'center',
  },
  numberInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 5,
    padding: 8,
    width: 80,
    textAlign: 'center',
  },
  addCommandButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  addCommandButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  categoryFilter: {
    marginBottom: 15,
  },
  categoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
  },
  categoryButtonActive: {
    backgroundColor: '#4CAF50',
  },
  categoryButtonText: {
    color: '#666',
    fontSize: 14,
  },
  categoryButtonTextActive: {
    color: '#FFF',
  },
  commandsList: {
    maxHeight: 300,
  },
  commandItem: {
    backgroundColor: '#F8F8F8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  commandHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  commandName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  commandCategory: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#E0E0E0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  commandDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  keywordsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  keywordTag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
    marginRight: 5,
    marginBottom: 5,
  },
  keywordText: {
    fontSize: 12,
    color: '#1976D2',
  },
  removeButton: {
    backgroundColor: '#F44336',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    alignSelf: 'flex-start',
  },
  removeButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 5,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#F0F0F0',
  },
  cancelButtonText: {
    color: '#666',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#4CAF50',
  },
  addButtonText: {
    color: '#FFF',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
