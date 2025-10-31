import { Alert } from 'react-native';
import { StorageService } from './StorageService';

const ROAP_PORT = 8080; // ROAP protocol port
const WS_PORT = 3000; // WebSocket protocol port
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY_MS = 2000;
const CONNECTION_TIMEOUT_MS = 10000;

interface QueuedCommand {
  command: string;
  timestamp: string;
  retryCount: number;
}

export class TVController {
  private tvIP: string;
  private clientKey: string | null = null;
  private isConnected: boolean = false;
  private needsPairing: boolean = false;
  private udap: boolean = false; // Flag to indicate if we are using UDAP/WebSocket (false for ROAP)
  private isOfflineMode: boolean = false;
  private retryCount: number = 0;
  private connectionTimeout: NodeJS.Timeout | null = null;
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(ipAddress: string) {
    this.tvIP = ipAddress;
  }

  public getClientKey(): string | null {
    return this.clientKey;
  }

  public async connectToTV(ip: string): Promise<boolean> {
    this.tvIP = ip;
    this.retryCount = 0;
    this.isOfflineMode = false;
    console.log(`Attempting to connect to TV at ${ip}`);
    
    // Try to load saved pairing code first
    const savedPairingCode = await this.loadPairingCode();
    if (savedPairingCode) {
      console.log(`[TVController] Found saved pairing code for ${ip}, attempting auto-pairing`);
      this.clientKey = savedPairingCode;
    }

    return await this.connectWithRetry();
  }

  private async connectWithRetry(): Promise<boolean> {
    while (this.retryCount < MAX_RETRY_ATTEMPTS) {
      try {
        console.log(`Connection attempt ${this.retryCount + 1}/${MAX_RETRY_ATTEMPTS}`);
        
        // Try ROAP first (port 8080)
        this.udap = false;
        const roapConnected = await this.tryROAPConnectionWithTimeout();
        if (roapConnected) {
          this.isConnected = true;
          this.retryCount = 0;
          this.startHeartbeat();
          console.log('Successfully connected to TV via ROAP');
          return true;
        }

        // If ROAP fails, try WebSocket (port 3000)
        console.log('ROAP failed, trying WebSocket...');
        this.udap = true;
        const wsConnected = await this.tryWebSocketConnectionWithTimeout();
        if (wsConnected) {
          this.isConnected = true;
          this.retryCount = 0;
          this.startHeartbeat();
          console.log('Successfully connected to TV via WebSocket');
          return true;
        }

        this.retryCount++;
        if (this.retryCount < MAX_RETRY_ATTEMPTS) {
          console.log(`Connection failed, retrying in ${RETRY_DELAY_MS}ms...`);
          await this.delay(RETRY_DELAY_MS);
        }
      } catch (error: any) {
        console.error(`Connection attempt ${this.retryCount + 1} failed:`, error);
        this.retryCount++;
        if (this.retryCount < MAX_RETRY_ATTEMPTS) {
          await this.delay(RETRY_DELAY_MS);
        }
      }
    }

    console.log('All connection attempts failed, entering offline mode');
    this.isOfflineMode = true;
    this.isConnected = false;
    return false;
  }

  private async tryROAPConnectionWithTimeout(): Promise<boolean> {
    return new Promise((resolve) => {
      this.connectionTimeout = setTimeout(() => {
        console.log('ROAP connection timeout');
        resolve(false);
      }, CONNECTION_TIMEOUT_MS);

      this.tryROAPConnection().then((result) => {
        if (this.connectionTimeout) {
          clearTimeout(this.connectionTimeout);
          this.connectionTimeout = null;
        }
        resolve(result);
      }).catch(() => {
        if (this.connectionTimeout) {
          clearTimeout(this.connectionTimeout);
          this.connectionTimeout = null;
        }
        resolve(false);
      });
    });
  }

  private async tryWebSocketConnectionWithTimeout(): Promise<boolean> {
    return new Promise((resolve) => {
      this.connectionTimeout = setTimeout(() => {
        console.log('WebSocket connection timeout');
        resolve(false);
      }, CONNECTION_TIMEOUT_MS);

      this.tryWebSocketConnection().then((result) => {
        if (this.connectionTimeout) {
          clearTimeout(this.connectionTimeout);
          this.connectionTimeout = null;
        }
        resolve(result);
      }).catch(() => {
        if (this.connectionTimeout) {
          clearTimeout(this.connectionTimeout);
          this.connectionTimeout = null;
        }
        resolve(false);
      });
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(async () => {
      if (this.isConnected && !this.isOfflineMode) {
        try {
          await this.sendHeartbeat();
        } catch (error) {
          console.log('Heartbeat failed, attempting reconnection...');
          this.isConnected = false;
          await this.connectWithRetry();
        }
      }
    }, 30000); // Heartbeat every 30 seconds
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private async sendHeartbeat(): Promise<void> {
    // Send a simple command to check connection
    await this.httpPost('/roap/api/command',
      '<?xml version="1.0" encoding="utf-8"?><command><name>HandleKeyInput</name><value>0</value></command>');
  }

  private async tryROAPConnection(): Promise<boolean> {
    try {
      console.log('[TVController] Starting ROAP connection...');
      // Step 1: Request pairing key
      const authResponse = await this.httpPost('/roap/api/auth',
        '<?xml version="1.0" encoding="utf-8"?><auth><type>AuthKeyReq</type></auth>');

      console.log('[TVController] ROAP auth response:', authResponse);

      if (!authResponse) {
        console.log('[TVController] ROAP auth failed');
        return false;
      }

      console.log('[TVController] ROAP auth request successful, pairing key should be displayed on TV');
      // Set flag that we need pairing
      this.needsPairing = true;
      return true;
    } catch (error) {
      console.error('[TVController] ROAP connection failed:', error);
      return false;
    }
  }

  private async tryWebSocketConnection(): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        console.log(`Opening WebSocket connection to ws://${this.tvIP}:${WS_PORT}`);
        const socket = new WebSocket(`ws://${this.tvIP}:${WS_PORT}`);
        
        socket.onopen = () => {
          console.log('[WebSocket] Connection established');
          this.registerWebSocket(socket, resolve);
        };

        socket.onerror = (error) => {
          console.error('[WebSocket] Connection error:', error);
          resolve(false);
        };

        socket.onclose = () => {
          console.log('[WebSocket] Connection closed');
          resolve(false);
        };
      } catch (error) {
        console.error('Error opening WebSocket:', error);
        resolve(false);
      }
    });
  }

  private registerWebSocket(socket: WebSocket, callback: (success: boolean) => void): void {
    const registrationMessage = {
      "type": "register",
      "id": "command0",
      "payload": {
        "forcePairing": false,
        "manifest": {
          "appVersion": "1.1",
          "manifestVersion": 1,
          "permissions": ["CONTROL_POWER", "CONTROL_INPUT_TV", "CONTROL_AUDIO", "CONTROL_DISPLAY"],
          "signatures": [{
            "signature": "eyJhbGdvcml0aG0iOiJSU0EtU0hBMjU2Iiwia2V5SWQiOiJ0ZXN0LXNpZ25pbmctY2VydCIsInNpZ25hdHVyZVZlcnNpb24iOjF9.hrVRgjCwXVvE2OOSpDZ58hR+59aFNwYDyjQgKk3auukd7pcegmE2CzPCa0bJ0ZsRAcKkCTJrWo5iDzNhMBWRyaMOv5zWSrthlf7G128qvIlpMT0YNY+n/FaOHE73uLrS/g7swl3/qH/BGFG2Hu4RlL48eb3lLKqTt2xKHdCs6Cd4RMfJPYnzgvI4BNrFUKsjkcu+WD4OO2A27Pq1n50cMchmcaXadJhGrOqH5YmHdOCj5NSHzJYrsW0HPlpuAx/ECMeIZYDh6RMqaFM2DXzdKX9NmmyqzJ3o/0lkk/N97gfVRLW5hA29yeAwaCViZNCP8iC9aO0q9fQojoa7NQnAtw==",
            "signatureVersion": 1
          }],
          "signed": {
            "appId": "com.lge.test",
            "created": "20140509",
            "localizedAppNames": { "": "LG Remote App" },
            "localizedVendorNames": { "": "LG Electronics" },
            "permissions": ["CONTROL_POWER", "CONTROL_INPUT_TV", "CONTROL_AUDIO", "CONTROL_DISPLAY"],
            "serial": "2f930e2d2cfe083771f68e4fe7bb07",
            "vendorId": "com.lge"
          }
        },
        "pairingType": "PROMPT"
      }
    };

    if (this.clientKey) {
      registrationMessage.payload['client-key'] = this.clientKey;
    }

    socket.send(JSON.stringify(registrationMessage));
    
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.payload && data.payload['client-key']) {
          this.clientKey = data.payload['client-key'];
          console.log('Received client key:', this.clientKey);
          callback(true);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };
  }

  public async completePairing(pairingCode: string): Promise<boolean> {
    console.log(`Completing pairing with code: ${pairingCode}`);
    try {
      const data = `<?xml version="1.0" encoding="utf-8"?><auth><type>AuthReq</type><value>${pairingCode}</value></auth>`;
      const response = await this.httpPost('/roap/api/auth', data);

      if (response) {
        this.clientKey = pairingCode; // For ROAP, the pairing code acts as the client key
        this.needsPairing = false;
        this.isConnected = true;
        
        // Persist the pairing code for this TV
        await this.savePairingCode(pairingCode);
        
        console.log('Pairing completed successfully');
        return true;
      } else {
        console.log('Pairing failed - invalid code');
        return false;
      }
    } catch (error) {
      console.error('Pairing completion failed:', error);
      return false;
    }
  }

  private async savePairingCode(pairingCode: string): Promise<void> {
    try {
      if (this.tvIP) {
        const pairingData = {
          tvIP: this.tvIP,
          pairingCode: pairingCode,
          timestamp: new Date().toISOString()
        };
        await StorageService.setItem(`pairing_${this.tvIP}`, JSON.stringify(pairingData));
        console.log(`[TVController] Saved pairing code for TV: ${this.tvIP}`);
      }
    } catch (error) {
      console.error('[TVController] Error saving pairing code:', error);
    }
  }

  private async loadPairingCode(): Promise<string | null> {
    try {
      if (this.tvIP) {
        const pairingData = await StorageService.getItem(`pairing_${this.tvIP}`);
        if (pairingData) {
          const parsed = JSON.parse(pairingData);
          console.log(`[TVController] Loaded pairing code for TV: ${this.tvIP}`);
          return parsed.pairingCode;
        }
      }
      return null;
    } catch (error) {
      console.error('[TVController] Error loading pairing code:', error);
      return null;
    }
  }

  needsPairingCode(): boolean {
    return this.needsPairing;
  }

  async sendCommand(command: string): Promise<void> {
    // Validate TV IP before attempting any operations
    if (!this.tvIP || this.tvIP.trim() === '') {
      console.error('[TVController] Cannot send command: No TV IP address set');
      await this.queueCommandForOffline(command);
      return;
    }

    if (this.isOfflineMode) {
      console.log(`[TVController] Offline mode: Command ${command} queued for later execution`);
      await this.queueCommandForOffline(command);
      return;
    }

    if (!this.isConnected) {
      console.log('[TVController] Not connected, attempting to reconnect...');
      const reconnected = await this.connectWithRetry();
      if (!reconnected) {
        console.log('[TVController] Reconnection failed, queuing command for offline mode');
        await this.queueCommandForOffline(command);
        return;
      }
    }

    try {
      console.log(`[TVController] Sending command: ${command} to TV ${this.tvIP}`);

      // Always use ROAP for commands since that's what we're connected with
      await this.sendROAPCommand(command);
    } catch (error) {
      console.error('[TVController] Failed to send command:', error);
      // Try to reconnect and retry once
      this.isConnected = false;
      const reconnected = await this.connectWithRetry();
      if (reconnected) {
        try {
          await this.sendROAPCommand(command);
        } catch (retryError) {
          console.error('[TVController] Retry failed, queuing command for offline mode');
          await this.queueCommandForOffline(command);
        }
      } else {
        await this.queueCommandForOffline(command);
      }
    }
  }

  private async queueCommandForOffline(command: string): Promise<void> {
    try {
      const queuedCommands = await this.getQueuedCommands();
      queuedCommands.push({
        command,
        timestamp: new Date().toISOString(),
        retryCount: 0
      });
      await StorageService.setItem('queuedCommands', JSON.stringify(queuedCommands));
      console.log(`Command ${command} queued for offline execution`);
    } catch (error) {
      console.error('Failed to queue command:', error);
    }
  }

  private async getQueuedCommands(): Promise<QueuedCommand[]> {
    try {
      const commands = await StorageService.getItem('queuedCommands');
      return commands ? JSON.parse(commands) : [];
    } catch (error) {
      console.error('Failed to get queued commands:', error);
      return [];
    }
  }

  async processQueuedCommands(): Promise<void> {
    if (this.isOfflineMode || !this.isConnected) {
      return;
    }

    try {
      const queuedCommands = await this.getQueuedCommands();
      if (queuedCommands.length === 0) {
        return;
      }

      console.log(`Processing ${queuedCommands.length} queued commands`);
      const processedCommands: QueuedCommand[] = [];
      const failedCommands: QueuedCommand[] = [];

      for (const queuedCommand of queuedCommands) {
        try {
          await this.sendROAPCommand(queuedCommand.command);
          console.log(`Successfully processed queued command: ${queuedCommand.command}`);
        } catch (error) {
          queuedCommand.retryCount++;
          if (queuedCommand.retryCount < 3) {
            failedCommands.push(queuedCommand);
          } else {
            console.log(`Command ${queuedCommand.command} failed after 3 retries, discarding`);
          }
        }
      }

      // Save remaining failed commands
      await StorageService.setItem('queuedCommands', JSON.stringify(failedCommands));
    } catch (error) {
      console.error('Failed to process queued commands:', error);
    }
  }

  private async sendROAPCommand(command: string): Promise<void> {
    const commandMap: { [key: string]: number } = {
      'POWER': 1,
      'VOLUMEUP': 24,
      'VOLUMEDOWN': 25,
      'MUTE': 26,
      'CHANNELUP': 27,
      'CHANNELDOWN': 28,
      'INPUT': 47, // Added INPUT command
      'UP': 12,
      'DOWN': 13,
      'LEFT': 14,
      'RIGHT': 15,
      'OK': 20,
      'BACK': 23,
      'HOME': 21,
      'MENU': 22,
      'EXIT': 412,
    };

    // Handle number commands
    if (command.startsWith('NUMBER_')) {
      const number = command.replace('NUMBER_', '');
      const numValue = parseInt(number);
      if (isNaN(numValue)) {
        throw new Error(`Invalid number command: ${command}`);
      }
      // For ROAP, sending numbers is typically done via HandleKeyInput for each digit
      // This is a simplified approach, a more robust implementation would send digits sequentially
      await this.httpPost('/roap/api/command',
        `<?xml version="1.0" encoding="utf-8"?><command><name>HandleKeyInput</name><value>${numValue}</value></command>`);
      return;
    }

    const commandNum = commandMap[command];
    if (commandNum === undefined) {
      throw new Error(`Unknown command: ${command}`);
    }

    await this.httpPost('/roap/api/command',
      `<?xml version="1.0" encoding="utf-8"?><command><name>HandleKeyInput</name><value>${commandNum}</value></command>`);
  }

  private async sendWebSocketCommand(command: string): Promise<void> {
    // WebSocket command implementation would go here
    console.log('WebSocket command not implemented yet');
  }

  private async httpPost(endpoint: string, data: string): Promise<boolean> {
    try {
      // Validate TV IP before making request
      if (!this.tvIP || this.tvIP.trim() === '') {
        console.error('[TVController] Cannot make HTTP request: No TV IP address set');
        return false;
      }

      const url = `http://${this.tvIP}:${ROAP_PORT}${endpoint}`;
      console.log(`[TVController] POST ${url}`);
      console.log(`[TVController] Data: ${data}`);

      // Using XMLHttpRequest instead of fetch for better React Native compatibility
      return new Promise((resolve) => {
        const xhr = new XMLHttpRequest();

        xhr.onreadystatechange = () => {
          if (xhr.readyState === 4) {
            console.log(`[TVController] XHR Response status: ${xhr.status}`);
            console.log(`[TVController] XHR Response text: ${xhr.responseText}`);

            if (xhr.status >= 200 && xhr.status < 300) {
              console.log(`[TVController] XHR Success`);
              resolve(true);
            } else {
              console.error(`[TVController] XHR Error: ${xhr.status} - ${xhr.responseText}`);
              resolve(false);
            }
          }
        };

        xhr.onerror = () => {
          console.error('[TVController] XHR Network error');
          resolve(false);
        };

        xhr.ontimeout = () => {
          console.error('[TVController] XHR Timeout');
          resolve(false);
        };

        xhr.open('POST', url, true);
        xhr.setRequestHeader('Content-Type', 'application/atom+xml');
        xhr.timeout = 10000; // 10 second timeout
        xhr.send(data);
      });
    } catch (error) {
      console.error('[TVController] HTTP POST error:', error);
      console.error('[TVController] Error details:', JSON.stringify(error));
      return false;
    }
  }

  // Enhanced storage methods
  async getSavedTVIP(): Promise<string | null> {
    try {
      return await StorageService.getItem('tvIp');
    } catch (error) {
      console.error('Failed to get saved TV IP:', error);
      return null;
    }
  }

  async saveTVIP(ip: string): Promise<void> {
    try {
      await StorageService.setItem('tvIp', ip);
      console.log(`Saved TV IP: ${ip}`);
    } catch (error) {
      console.error('Failed to save TV IP:', error);
    }
  }

  async saveClientKey(key: string): Promise<void> {
    try {
      await StorageService.setItem('clientKey', key);
      console.log(`Saved Client Key: ${key}`);
    } catch (error) {
      console.error('Failed to save client key:', error);
    }
  }

  async getSavedClientKey(): Promise<string | null> {
    try {
      return await StorageService.getItem('clientKey');
    } catch (error) {
      console.error('Failed to get saved client key:', error);
      return null;
    }
  }

  async clearSavedData(): Promise<void> {
    try {
      await StorageService.removeItem('tvIp');
      await StorageService.removeItem('clientKey');
      console.log('Cleared saved TV data');
    } catch (error) {
      console.error('Failed to clear saved data:', error);
    }
  }

  // Auto-connect functionality
  async tryAutoConnect(): Promise<boolean> {
    try {
      const savedIP = await this.getSavedTVIP();
      const savedKey = await this.getSavedClientKey();

      if (!savedIP) {
        console.log('No saved TV IP found');
        return false;
      }

      console.log(`Attempting auto-connect to saved TV: ${savedIP}`);
      this.tvIP = savedIP;

      if (savedKey) {
        this.clientKey = savedKey;
        console.log('Using saved client key for auto-connect');
      }

      // Try to connect with saved credentials
      const connected = await this.connectToTV(savedIP);
      
      if (connected && !this.needsPairingCode()) {
        console.log('Auto-connect successful');
        return true;
      } else if (connected && this.needsPairingCode()) {
        console.log('Auto-connect successful but needs re-pairing');
        return true; // Still connected, just needs pairing
      } else {
        console.log('Auto-connect failed');
        return false;
      }
    } catch (error) {
      console.error('Auto-connect failed:', error);
      return false;
    }
  }

  // Connection status methods
  isTVConnected(): boolean {
    return this.isConnected;
  }

  getConnectionType(): 'ROAP' | 'WebSocket' | null {
    if (!this.isConnected) return null;
    return this.udap ? 'WebSocket' : 'ROAP';
  }

  getTVIP(): string {
    return this.tvIP;
  }

  public disconnect(): void {
    this.isConnected = false;
    this.needsPairing = false;
    this.isOfflineMode = false;
    this.retryCount = 0;
    this.stopHeartbeat();
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }
    console.log('Disconnected from TV');
  }

  // Offline mode methods
  public isInOfflineMode(): boolean {
    return this.isOfflineMode;
  }

  public async enterOfflineMode(): Promise<void> {
    this.isOfflineMode = true;
    this.isConnected = false;
    this.stopHeartbeat();
    console.log('Entered offline mode');
  }

  public async exitOfflineMode(): Promise<boolean> {
    this.isOfflineMode = false;
    const connected = await this.connectWithRetry();
    if (connected) {
      await this.processQueuedCommands();
    }
    return connected;
  }

  public async getQueuedCommandsCount(): Promise<number> {
    const commands = await this.getQueuedCommands();
    return commands.length;
  }

  public async clearQueuedCommands(): Promise<void> {
    try {
      await StorageService.removeItem('queuedCommands');
      console.log('Cleared all queued commands');
    } catch (error) {
      console.error('Failed to clear queued commands:', error);
    }
  }
}