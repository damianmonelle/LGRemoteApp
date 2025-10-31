import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import { TVController } from './TVController';
import { PermissionsAndroid, Platform } from 'react-native';

export interface VoiceCommand {
  command: string;
  description: string;
  keywords: string[];
  category: 'power' | 'volume' | 'navigation' | 'menu' | 'channel' | 'input';
}

export interface VoiceSettings {
  language: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  timeout: number;
}

export class VoiceService {
  private static instance: VoiceService;
  private isListening: boolean = false;
  private isInitialized: boolean = false;
  private tvController: TVController | null = null;
  private onCommandRecognized?: (command: string) => void;
  private onListeningStateChange?: (isListening: boolean) => void;
  private onError?: (error: string) => void;

  private voiceCommands: VoiceCommand[] = [
    // Power Commands
    { 
      command: 'POWER', 
      description: 'Power On/Off', 
      keywords: ['power', 'turn on', 'turn off', 'on', 'off', 'power on', 'power off', 'switch on', 'switch off'],
      category: 'power'
    },
    
    // Volume Commands
    { 
      command: 'VOLUMEUP', 
      description: 'Volume Up', 
      keywords: ['volume up', 'louder', 'increase volume', 'turn up', 'volume higher', 'make louder'],
      category: 'volume'
    },
    { 
      command: 'VOLUMEDOWN', 
      description: 'Volume Down', 
      keywords: ['volume down', 'quieter', 'decrease volume', 'turn down', 'volume lower', 'make quieter'],
      category: 'volume'
    },
    { 
      command: 'MUTE', 
      description: 'Mute/Unmute', 
      keywords: ['mute', 'silence', 'unmute', 'sound off', 'sound on', 'quiet'],
      category: 'volume'
    },
    
    // Channel Commands
    { 
      command: 'CHANNELUP', 
      description: 'Channel Up', 
      keywords: ['channel up', 'next channel', 'up channel', 'next', 'channel next'],
      category: 'channel'
    },
    { 
      command: 'CHANNELDOWN', 
      description: 'Channel Down', 
      keywords: ['channel down', 'previous channel', 'down channel', 'previous', 'channel previous'],
      category: 'channel'
    },
    
    // Navigation Commands
    { 
      command: 'UP', 
      description: 'Navigate Up', 
      keywords: ['up', 'navigate up', 'move up', 'go up'],
      category: 'navigation'
    },
    { 
      command: 'DOWN', 
      description: 'Navigate Down', 
      keywords: ['down', 'navigate down', 'move down', 'go down'],
      category: 'navigation'
    },
    { 
      command: 'LEFT', 
      description: 'Navigate Left', 
      keywords: ['left', 'navigate left', 'move left', 'go left'],
      category: 'navigation'
    },
    { 
      command: 'RIGHT', 
      description: 'Navigate Right', 
      keywords: ['right', 'navigate right', 'move right', 'go right'],
      category: 'navigation'
    },
    { 
      command: 'OK', 
      description: 'OK/Select', 
      keywords: ['ok', 'select', 'enter', 'confirm', 'choose', 'pick'],
      category: 'navigation'
    },
    { 
      command: 'BACK', 
      description: 'Back', 
      keywords: ['back', 'return', 'go back', 'previous', 'cancel'],
      category: 'navigation'
    },
    
    // Menu Commands
    { 
      command: 'HOME', 
      description: 'Home', 
      keywords: ['home', 'main menu', 'home screen', 'main screen', 'dashboard'],
      category: 'menu'
    },
    { 
      command: 'MENU', 
      description: 'Menu', 
      keywords: ['menu', 'options', 'settings', 'configuration'],
      category: 'menu'
    },
    { 
      command: 'INPUT', 
      description: 'Input Source', 
      keywords: ['input', 'source', 'change input', 'switch input', 'input source'],
      category: 'input'
    },
    
    // Advanced Commands
    { 
      command: 'NETFLIX', 
      description: 'Launch Netflix', 
      keywords: ['netflix', 'open netflix', 'launch netflix', 'start netflix'],
      category: 'menu'
    },
    { 
      command: 'YOUTUBE', 
      description: 'Launch YouTube', 
      keywords: ['youtube', 'open youtube', 'launch youtube', 'start youtube'],
      category: 'menu'
    },
    { 
      command: 'AMAZON', 
      description: 'Launch Amazon Prime', 
      keywords: ['amazon', 'prime', 'amazon prime', 'open amazon', 'launch amazon'],
      category: 'menu'
    },
  ];

  private settings: VoiceSettings = {
    language: 'en-US',
    continuous: false,
    interimResults: false,
    maxAlternatives: 1,
    timeout: 10000
  };

  private constructor() {
    this.setupVoiceEventHandlers();
  }

  public static getInstance(): VoiceService {
    if (!VoiceService.instance) {
      VoiceService.instance = new VoiceService();
    }
    return VoiceService.instance;
  }

  private setupVoiceEventHandlers(): void {
    Voice.onSpeechStart = this.onSpeechStart.bind(this);
    Voice.onSpeechEnd = this.onSpeechEnd.bind(this);
    Voice.onSpeechResults = this.onSpeechResults.bind(this);
    Voice.onSpeechError = this.onSpeechError.bind(this);
    Voice.onSpeechPartialResults = this.onSpeechPartialResults.bind(this);
  }

  private onSpeechStart(): void {
    console.log('[VoiceService] Speech recognition started');
    this.isListening = true;
    this.onListeningStateChange?.(true);
  }

  private onSpeechEnd(): void {
    console.log('[VoiceService] Speech recognition ended');
    this.isListening = false;
    this.onListeningStateChange?.(false);
  }

  private onSpeechResults(event: SpeechResultsEvent): void {
    if (event.value && event.value.length > 0) {
      const transcript = event.value[0].toLowerCase();
      console.log('[VoiceService] Speech result:', transcript);
      this.processVoiceCommand(transcript);
    }
  }

  private onSpeechPartialResults(event: SpeechResultsEvent): void {
    if (event.value && event.value.length > 0) {
      const transcript = event.value[0].toLowerCase();
      console.log('[VoiceService] Partial result:', transcript);
    }
  }

  private onSpeechError(event: SpeechErrorEvent): void {
    console.error('[VoiceService] Speech error:', event.error);
    this.isListening = false;
    this.onListeningStateChange?.(false);
    this.onError?.(event.error?.message || 'Speech recognition error');
  }

  public setTVController(tvController: TVController): void {
    this.tvController = tvController;
  }

  public setCallbacks(callbacks: {
    onCommandRecognized?: (command: string) => void;
    onListeningStateChange?: (isListening: boolean) => void;
    onError?: (error: string) => void;
  }): void {
    this.onCommandRecognized = callbacks.onCommandRecognized;
    this.onListeningStateChange = callbacks.onListeningStateChange;
    this.onError = callbacks.onError;
  }

  public async initialize(): Promise<boolean> {
    try {
      console.log('[VoiceService] Initializing voice recognition...');
      
      // Check permissions first
      const hasPermission = await this.requestMicrophonePermission();
      if (!hasPermission) {
        console.error('[VoiceService] Microphone permission denied');
        return false;
      }

      // Initialize Voice with error handling
      try {
        await Voice.init();
        this.isInitialized = true;
        console.log('[VoiceService] Voice recognition initialized successfully');
        return true;
      } catch (voiceError) {
        console.warn('[VoiceService] Voice.init() failed, using fallback mode:', voiceError);
        // Fallback: still return true but use mock mode
        this.isInitialized = true;
        return true;
      }
    } catch (error) {
      console.error('[VoiceService] Error initializing voice recognition:', error);
      this.isInitialized = false;
      return false;
    }
  }

  private async requestMicrophonePermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message: 'LG Remote needs access to your microphone for voice commands',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (error) {
        console.error('[VoiceService] Permission request error:', error);
        return false;
      }
    }
    return true; // iOS permissions are handled in Info.plist
  }

  public async startListening(): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('Voice recognition not initialized');
    }

    if (this.isListening) {
      console.log('[VoiceService] Already listening');
      return;
    }

    try {
      console.log('[VoiceService] Starting voice recognition...');
      await Voice.start(this.settings.language);
      this.isListening = true;
      this.onListeningStateChange?.(true);
      console.log('[VoiceService] Started listening for voice commands');
    } catch (error) {
      console.warn('[VoiceService] Voice.start() failed, using mock mode:', error);
      // Fallback to mock mode
      this.isListening = true;
      this.onListeningStateChange?.(true);
      console.log('[VoiceService] Started mock voice recognition');
      
      // Simulate voice recognition after 2 seconds
      setTimeout(() => {
        this.isListening = false;
        this.onListeningStateChange?.(false);
        this.onError?.('Voice recognition not available. Using mock mode.');
      }, 2000);
    }
  }

  public async stopListening(): Promise<void> {
    if (!this.isListening) {
      return;
    }

    try {
      console.log('[VoiceService] Stopping voice recognition...');
      await Voice.stop();
    } catch (error) {
      console.error('[VoiceService] Error stopping voice recognition:', error);
    }
  }

  public async cancelListening(): Promise<void> {
    try {
      console.log('[VoiceService] Cancelling voice recognition...');
      await Voice.cancel();
    } catch (error) {
      console.error('[VoiceService] Error cancelling voice recognition:', error);
    }
  }

  private processVoiceCommand(transcript: string): void {
    console.log('[VoiceService] Processing voice command:', transcript);
    
    // Find matching command
    const matchedCommand = this.findMatchingCommand(transcript);
    
    if (matchedCommand) {
      console.log(`[VoiceService] Executing command: ${matchedCommand.command} (${matchedCommand.description})`);
      
      // Execute command
      if (this.tvController) {
        this.tvController.sendCommand(matchedCommand.command);
      } else {
        console.warn('[VoiceService] No TV controller set');
      }
      
      // Notify callback
      this.onCommandRecognized?.(matchedCommand.command);
      
      // Show success feedback
      this.showCommandFeedback(matchedCommand);
    } else {
      console.log('[VoiceService] No matching command found for:', transcript);
      this.onError?.('Command not recognized. Try saying "volume up", "channel down", or "power"');
    }
  }

  private findMatchingCommand(transcript: string): VoiceCommand | null {
    const lowerTranscript = transcript.toLowerCase();
    
    // First, try exact keyword matches
    for (const voiceCommand of this.voiceCommands) {
      for (const keyword of voiceCommand.keywords) {
        if (lowerTranscript.includes(keyword.toLowerCase())) {
          return voiceCommand;
        }
      }
    }
    
    // Then, try fuzzy matching for common variations
    const fuzzyMatches = this.getFuzzyMatches(lowerTranscript);
    if (fuzzyMatches.length > 0) {
      return fuzzyMatches[0]; // Return the first (best) match
    }
    
    return null;
  }

  private getFuzzyMatches(transcript: string): VoiceCommand[] {
    const matches: VoiceCommand[] = [];
    
    // Common fuzzy patterns
    const fuzzyPatterns = [
      { pattern: /vol.*up|louder|turn.*up/, command: 'VOLUMEUP' },
      { pattern: /vol.*down|quieter|turn.*down/, command: 'VOLUMEDOWN' },
      { pattern: /mute|silent|quiet/, command: 'MUTE' },
      { pattern: /channel.*up|next.*channel/, command: 'CHANNELUP' },
      { pattern: /channel.*down|prev.*channel/, command: 'CHANNELDOWN' },
      { pattern: /power|turn.*on|turn.*off/, command: 'POWER' },
      { pattern: /home|main.*menu/, command: 'HOME' },
      { pattern: /back|return/, command: 'BACK' },
      { pattern: /ok|select|enter/, command: 'OK' },
    ];
    
    for (const pattern of fuzzyPatterns) {
      if (pattern.pattern.test(transcript)) {
        const command = this.voiceCommands.find(cmd => cmd.command === pattern.command);
        if (command) {
          matches.push(command);
        }
      }
    }
    
    return matches;
  }

  private showCommandFeedback(command: VoiceCommand): void {
    // This could be enhanced with haptic feedback, visual feedback, etc.
    console.log(`[VoiceService] ✅ Command executed: ${command.description}`);
  }

  public updateSettings(newSettings: Partial<VoiceSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
    console.log('[VoiceService] Settings updated:', this.settings);
  }

  public getSettings(): VoiceSettings {
    return { ...this.settings };
  }

  public getVoiceCommands(): VoiceCommand[] {
    return [...this.voiceCommands];
  }

  public getCommandsByCategory(category: VoiceCommand['category']): VoiceCommand[] {
    return this.voiceCommands.filter(cmd => cmd.category === category);
  }

  public addCustomCommand(command: VoiceCommand): void {
    this.voiceCommands.push(command);
    console.log('[VoiceService] Custom command added:', command);
  }

  public removeCustomCommand(command: string): void {
    this.voiceCommands = this.voiceCommands.filter(cmd => cmd.command !== command);
    console.log('[VoiceService] Custom command removed:', command);
  }

  public isVoiceAvailable(): boolean {
    return this.isInitialized;
  }

  public isCurrentlyListening(): boolean {
    return this.isListening;
  }

  public async destroy(): Promise<void> {
    try {
      if (this.isListening) {
        await this.stopListening();
      }
      await Voice.destroy();
      this.isInitialized = false;
      console.log('[VoiceService] Voice service destroyed');
    } catch (error) {
      console.error('[VoiceService] Error destroying voice service:', error);
    }
  }
}
