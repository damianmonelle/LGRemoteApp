import { AppState, AppStateStatus } from 'react-native';
import { TVController } from './TVController';
import { TVManager, TVDevice } from './TVManager';
import { StorageService } from './StorageService';

interface ConnectionState {
  lastConnectedTV: TVDevice | null;
  isConnected: boolean;
  lastConnectionTime: string;
  pairingCode?: string;
  connectionType: 'ROAP' | 'WebSocket' | null;
  clientKey?: string; // Store the client key for auto-reconnection
}

export class ConnectionManager {
  private static instance: ConnectionManager;
  private tvController: TVController;
  private tvManager: TVManager;
  private appState: AppStateStatus = 'active';
  private connectionState: ConnectionState;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 3;
  private reconnectInterval: NodeJS.Timeout | null = null;
  private isReconnecting: boolean = false;

  private constructor() {
    this.tvController = new TVController('');
    this.tvManager = TVManager.getInstance();
    this.connectionState = {
      lastConnectedTV: null,
      isConnected: false,
      lastConnectionTime: '',
      connectionType: null,
      clientKey: null
    };
    
    this.setupAppStateListener();
  }

  public static getInstance(): ConnectionManager {
    if (!ConnectionManager.instance) {
      ConnectionManager.instance = new ConnectionManager();
    }
    return ConnectionManager.instance;
  }

  private setupAppStateListener(): void {
    AppState.addEventListener('change', this.handleAppStateChange);
  }

  private handleAppStateChange = (nextAppState: AppStateStatus): void => {
    console.log(`[ConnectionManager] App state changed: ${this.appState} -> ${nextAppState}`);
    
    if (this.appState === 'active' && nextAppState === 'background') {
      this.handleAppBackgrounded();
    } else if (this.appState === 'background' && nextAppState === 'active') {
      this.handleAppForegrounded();
    }
    
    this.appState = nextAppState;
  };

  private handleAppBackgrounded(): void {
    console.log('[ConnectionManager] App backgrounded - maintaining connection');
    // Keep connection alive, don't disconnect
  }

  private handleAppForegrounded(): void {
    console.log('[ConnectionManager] App foregrounded - checking connection');
    this.checkAndReconnect();
  }

  public async initialize(): Promise<void> {
    try {
      console.log('[ConnectionManager] Initializing connection manager...');
      
      // Load saved connection state
      await this.loadConnectionState();
      
      // Auto-reconnect to last TV if available
      if (this.connectionState.lastConnectedTV) {
        console.log(`[ConnectionManager] Auto-reconnecting to last TV: ${this.connectionState.lastConnectedTV.name}`);
        await this.autoReconnect();
      }
      
      console.log('[ConnectionManager] Connection manager initialized');
    } catch (error) {
      console.error('[ConnectionManager] Initialization error:', error);
    }
  }

  private async loadConnectionState(): Promise<void> {
    try {
      const stateData = await StorageService.getItem('connectionState');
      if (stateData) {
        const parsed = JSON.parse(stateData);
        this.connectionState = {
          ...parsed,
          lastConnectedTV: parsed.lastConnectedTV ? {
            ...parsed.lastConnectedTV,
            lastConnected: new Date(parsed.lastConnectedTV.lastConnected)
          } : null
        };
        console.log('[ConnectionManager] Loaded connection state:', this.connectionState);
      }
    } catch (error) {
      console.error('[ConnectionManager] Error loading connection state:', error);
    }
  }

  private async saveConnectionState(): Promise<void> {
    try {
      await StorageService.setItem('connectionState', JSON.stringify(this.connectionState));
      console.log('[ConnectionManager] Saved connection state');
    } catch (error) {
      console.error('[ConnectionManager] Error saving connection state:', error);
    }
  }

  public async connectToTV(tv: TVDevice): Promise<boolean> {
    try {
      console.log(`[ConnectionManager] Connecting to TV: ${tv.name} (${tv.ip})`);
      
      const connected = await this.tvController.connectToTV(tv.ip);
      
      // Check if connection was successful OR if it just needs pairing
      if (connected || this.tvController.needsPairingCode()) {
        // Update connection state
        this.connectionState.lastConnectedTV = tv;
        this.connectionState.isConnected = connected; // Only true if fully connected
        this.connectionState.lastConnectionTime = new Date().toISOString();
        this.connectionState.connectionType = this.tvController.getConnectionType();
        this.connectionState.clientKey = this.tvController.getClientKey();
        
        // Save state
        await this.saveConnectionState();
        
        if (connected) {
          // Update TV manager only if fully connected
          await this.tvManager.updateTV(tv.id, { 
            isConnected: true, 
            lastConnected: new Date() 
          });
          console.log(`[ConnectionManager] Successfully connected to ${tv.name}`);
        } else {
          console.log(`[ConnectionManager] Connected to ${tv.name} but needs pairing`);
        }
        
        return true; // Return true for both connected and needs-pairing cases
      } else {
        console.log(`[ConnectionManager] Failed to connect to ${tv.name}`);
        return false;
      }
    } catch (error) {
      console.error('[ConnectionManager] Connection error:', error);
      return false;
    }
  }

  public async disconnectFromTV(): Promise<void> {
    try {
      console.log('[ConnectionManager] Disconnecting from TV');
      
      this.tvController.disconnect();
      
      // Update connection state
      this.connectionState.isConnected = false;
      this.connectionState.connectionType = null;
      this.connectionState.clientKey = null;
      
      // Save state
      await this.saveConnectionState();
      
      console.log('[ConnectionManager] Disconnected from TV');
    } catch (error) {
      console.error('[ConnectionManager] Disconnect error:', error);
    }
  }

  public async autoReconnect(): Promise<boolean> {
    if (!this.connectionState.lastConnectedTV || this.isReconnecting) {
      return false;
    }

    try {
      this.isReconnecting = true;
      console.log(`[ConnectionManager] Auto-reconnecting to ${this.connectionState.lastConnectedTV.name}...`);
      
      // Restore client key if available
      if (this.connectionState.clientKey) {
        console.log('[ConnectionManager] Restoring saved client key for auto-reconnection');
        // The TVController will load the pairing code automatically in connectToTV
      }
      
      const connected = await this.connectToTV(this.connectionState.lastConnectedTV);
      
      if (connected) {
        this.reconnectAttempts = 0;
        console.log('[ConnectionManager] Auto-reconnection successful');
        return true;
      } else {
        this.reconnectAttempts++;
        console.log(`[ConnectionManager] Auto-reconnection failed (attempt ${this.reconnectAttempts})`);
        
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          // Schedule retry
          setTimeout(() => {
            this.autoReconnect();
          }, 5000); // Retry after 5 seconds
        }
        
        return false;
      }
    } catch (error) {
      console.error('[ConnectionManager] Auto-reconnection error:', error);
      return false;
    } finally {
      this.isReconnecting = false;
    }
  }

  public async checkAndReconnect(): Promise<void> {
    if (!this.connectionState.lastConnectedTV) {
      return;
    }

    try {
      // Check if we're still connected
      if (!this.tvController.isConnected()) {
        console.log('[ConnectionManager] Connection lost, attempting to reconnect...');
        await this.autoReconnect();
      } else {
        console.log('[ConnectionManager] Connection is still active');
      }
    } catch (error) {
      console.error('[ConnectionManager] Connection check error:', error);
    }
  }

  public getTVController(): TVController {
    return this.tvController;
  }

  public getCurrentTV(): TVDevice | null {
    return this.connectionState.lastConnectedTV;
  }

  public isConnected(): boolean {
    return this.connectionState.isConnected && this.tvController.isConnected();
  }

  public getConnectionState(): ConnectionState {
    return { ...this.connectionState };
  }

  public async clearConnectionState(): Promise<void> {
    try {
      this.connectionState = {
        lastConnectedTV: null,
        isConnected: false,
        lastConnectionTime: '',
        connectionType: null,
        clientKey: null
      };
      await this.saveConnectionState();
      console.log('[ConnectionManager] Connection state cleared');
    } catch (error) {
      console.error('[ConnectionManager] Error clearing connection state:', error);
    }
  }

  public destroy(): void {
    AppState.removeEventListener('change', this.handleAppStateChange);
    if (this.reconnectInterval) {
      clearInterval(this.reconnectInterval);
    }
  }
}
