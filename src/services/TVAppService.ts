import { TVController } from './TVController';

export interface TVApp {
  id: string;
  name: string;
  packageName: string;
  icon?: string;
  category: string;
}

export class TVAppService {
  private static instance: TVAppService;
  private installedApps: TVApp[] = [];

  private constructor() {}

  public static getInstance(): TVAppService {
    if (!TVAppService.instance) {
      TVAppService.instance = new TVAppService();
    }
    return TVAppService.instance;
  }

  async loadInstalledApps(): Promise<void> {
    try {
      // Common webOS apps that can be launched
      this.installedApps = [
        { id: 'netflix', name: 'Netflix', packageName: 'netflix', category: 'Entertainment' },
        { id: 'youtube', name: 'YouTube', packageName: 'youtube', category: 'Entertainment' },
        { id: 'amazon', name: 'Amazon Prime Video', packageName: 'amazon', category: 'Entertainment' },
        { id: 'disney', name: 'Disney+', packageName: 'disney', category: 'Entertainment' },
        { id: 'hulu', name: 'Hulu', packageName: 'hulu', category: 'Entertainment' },
        { id: 'spotify', name: 'Spotify', packageName: 'spotify', category: 'Music' },
        { id: 'pandora', name: 'Pandora', packageName: 'pandora', category: 'Music' },
        { id: 'webos', name: 'webOS Store', packageName: 'webosstore', category: 'System' },
        { id: 'settings', name: 'Settings', packageName: 'settings', category: 'System' },
        { id: 'gallery', name: 'Gallery', packageName: 'gallery', category: 'Media' },
        { id: 'photos', name: 'Photos', packageName: 'photos', category: 'Media' },
        { id: 'browser', name: 'Browser', packageName: 'browser', category: 'Web' },
      ];
      console.log(`[TVAppService] Loaded ${this.installedApps.length} TV apps`);
    } catch (error) {
      console.error('[TVAppService] Error loading apps:', error);
    }
  }

  async launchApp(appId: string): Promise<boolean> {
    try {
      const app = this.installedApps.find(a => a.id === appId);
      if (!app) {
        console.error('[TVAppService] App not found:', appId);
        return false;
      }

      // Send launch command to TV
      const success = await TVController.getInstance().sendCommand(`LAUNCH_${app.packageName.toUpperCase()}`);
      if (success) {
        console.log(`[TVAppService] Launched app: ${app.name}`);
      }
      return success;
    } catch (error) {
      console.error('[TVAppService] Error launching app:', error);
      return false;
    }
  }

  getInstalledApps(): TVApp[] {
    return [...this.installedApps];
  }

  getAppsByCategory(category: string): TVApp[] {
    return this.installedApps.filter(app => app.category === category);
  }

  getCategories(): string[] {
    const categories = [...new Set(this.installedApps.map(app => app.category))];
    return categories.sort();
  }

  searchApps(query: string): TVApp[] {
    const lowercaseQuery = query.toLowerCase();
    return this.installedApps.filter(app => 
      app.name.toLowerCase().includes(lowercaseQuery) ||
      app.packageName.toLowerCase().includes(lowercaseQuery)
    );
  }
}

