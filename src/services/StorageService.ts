// Simple persistent storage using custom Native Module
import { NativeModules } from 'react-native';

const { SimpleStorage } = NativeModules;

interface StorageItem {
  key: string;
  value: string;
  timestamp: number;
}

class PersistentStorage {
  private memoryCache: Map<string, StorageItem> = new Map();
  private isInitialized: boolean = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    console.log('[StorageService] Initializing storage with SimpleStorage module...');
    
    try {
      // Try to load saved data from native module
      const savedData = await SimpleStorage.getString('app_data');
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          Object.keys(parsed).forEach(key => {
            this.memoryCache.set(key, parsed[key]);
          });
          console.log(`[StorageService] Loaded ${Object.keys(parsed).length} items from native storage`);
        } catch (e) {
          console.warn('[StorageService] Failed to parse saved data:', e);
        }
      }
    } catch (error) {
      console.warn('[StorageService] Could not load from native storage:', error);
    }
    
    this.isInitialized = true;
  }

  private async saveToNativeStorage(): Promise<void> {
    try {
      const data: { [key: string]: StorageItem } = {};
      this.memoryCache.forEach((value, key) => {
        data[key] = value;
      });
      await SimpleStorage.setString('app_data', JSON.stringify(data));
      console.log('[StorageService] Saved to native storage');
    } catch (error) {
      console.error('[StorageService] Failed to save to native storage:', error);
    }
  }

  private getStorageKey(key: string): string {
    return `lgremote_${key}`;
  }

  async getItem(key: string): Promise<string | null> {
    try {
      await this.initialize();
      
      const cachedItem = this.memoryCache.get(this.getStorageKey(key));
      if (cachedItem) {
        console.log(`[StorageService] Retrieved: ${key}`);
        return cachedItem.value;
      }
      
      console.log(`[StorageService] Item not found: ${key}`);
      return null;
    } catch (error) {
      console.error(`[StorageService] Error getting item ${key}:`, error);
      return null;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      await this.initialize();
      
      const storageKey = this.getStorageKey(key);
      const item: StorageItem = {
        key: storageKey,
        value,
        timestamp: Date.now()
      };

      // Update memory cache
      this.memoryCache.set(storageKey, item);
      
      // Save to native storage
      await this.saveToNativeStorage();
      
      console.log(`[StorageService] Stored: ${key}`);
    } catch (error) {
      console.error(`[StorageService] Error setting item ${key}:`, error);
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await this.initialize();
      
      const storageKey = this.getStorageKey(key);
      this.memoryCache.delete(storageKey);
      
      // Save to native storage
      await this.saveToNativeStorage();
      
      console.log(`[StorageService] Removed: ${key}`);
    } catch (error) {
      console.error(`[StorageService] Error removing item ${key}:`, error);
    }
  }

  async clear(): Promise<void> {
    try {
      await this.initialize();
      
      this.memoryCache.clear();
      await this.saveToNativeStorage();
      
      console.log('[StorageService] Cleared all storage');
    } catch (error) {
      console.error('[StorageService] Error clearing storage:', error);
    }
  }
}

const persistentStorage = new PersistentStorage();

export class StorageService {
  static async getItem(key: string): Promise<string | null> {
    return await persistentStorage.getItem(key);
  }

  static async setItem(key: string, value: string): Promise<void> {
    return await persistentStorage.setItem(key, value);
  }

  static async removeItem(key: string): Promise<void> {
    return await persistentStorage.removeItem(key);
  }

  static async clear(): Promise<void> {
    return await persistentStorage.clear();
  }
}