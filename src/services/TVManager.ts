import { StorageService } from './StorageService';

export interface TVDevice {
  id: string;
  name: string;
  ip: string;
  pairingCode?: string;
  isConnected: boolean;
  lastConnected: Date;
}

export class TVManager {
  private static instance: TVManager;
  private currentTV: TVDevice | null = null;
  private savedTVs: TVDevice[] = [];

  private constructor() {}

  public static getInstance(): TVManager {
    if (!TVManager.instance) {
      TVManager.instance = new TVManager();
    }
    return TVManager.instance;
  }

  async loadSavedTVs(): Promise<void> {
    try {
      const savedData = await StorageService.getItem('savedTVs');
      if (savedData) {
        const parsedTVs = JSON.parse(savedData);
        // Convert date strings back to Date objects
        this.savedTVs = parsedTVs.map((tv: any) => ({
          ...tv,
          lastConnected: new Date(tv.lastConnected)
        }));
        console.log(`[TVManager] Loaded ${this.savedTVs.length} saved TVs`);
      } else {
        console.log('[TVManager] No saved TVs found');
      }
    } catch (error) {
      console.error('[TVManager] Error loading saved TVs:', error);
      // Initialize with empty array on error
      this.savedTVs = [];
    }
  }

  async saveTVs(): Promise<void> {
    try {
      await StorageService.setItem('savedTVs', JSON.stringify(this.savedTVs));
      console.log('[TVManager] Saved TVs to storage');
    } catch (error) {
      console.error('[TVManager] Error saving TVs:', error);
    }
  }

  async addTV(name: string, ip: string, pairingCode?: string): Promise<TVDevice> {
    const tv: TVDevice = {
      id: Date.now().toString(),
      name,
      ip,
      pairingCode,
      isConnected: false,
      lastConnected: new Date(),
    };

    this.savedTVs.push(tv);
    await this.saveTVs();
    console.log(`[TVManager] Added TV: ${name} (${ip})`);
    return tv;
  }

  async removeTV(tvId: string): Promise<void> {
    this.savedTVs = this.savedTVs.filter(tv => tv.id !== tvId);
    if (this.currentTV?.id === tvId) {
      this.currentTV = null;
    }
    await this.saveTVs();
    console.log(`[TVManager] Removed TV: ${tvId}`);
  }

  async updateTV(tvId: string, updates: Partial<TVDevice>): Promise<void> {
    const tvIndex = this.savedTVs.findIndex(tv => tv.id === tvId);
    if (tvIndex !== -1) {
      this.savedTVs[tvIndex] = { ...this.savedTVs[tvIndex], ...updates };
      if (this.currentTV?.id === tvId) {
        this.currentTV = this.savedTVs[tvIndex];
      }
      await this.saveTVs();
      console.log(`[TVManager] Updated TV: ${tvId}`);
    }
  }

  getSavedTVs(): TVDevice[] {
    return [...this.savedTVs];
  }

  getCurrentTV(): TVDevice | null {
    return this.currentTV;
  }

  setCurrentTV(tv: TVDevice | null): void {
    this.currentTV = tv;
    console.log(`[TVManager] Current TV set to: ${tv?.name || 'None'}`);
  }

  async connectToTV(tvId: string): Promise<boolean> {
    const tv = this.savedTVs.find(t => t.id === tvId);
    if (!tv) {
      console.error('[TVManager] TV not found:', tvId);
      return false;
    }

    // Update last connected time
    await this.updateTV(tvId, { lastConnected: new Date() });
    this.setCurrentTV(tv);
    
    console.log(`[TVManager] Connected to TV: ${tv.name}`);
    return true;
  }

  async disconnectFromTV(): Promise<void> {
    if (this.currentTV) {
      await this.updateTV(this.currentTV.id, { isConnected: false });
      this.setCurrentTV(null);
      console.log('[TVManager] Disconnected from TV');
    }
  }
}
