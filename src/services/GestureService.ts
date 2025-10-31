import { TVController } from './TVController';

export interface GestureConfig {
  swipeUp: string;
  swipeDown: string;
  swipeLeft: string;
  swipeRight: string;
  doubleTap: string;
  longPress: string;
}

export class GestureService {
  private static instance: GestureService;
  private config: GestureConfig = {
    swipeUp: 'UP',
    swipeDown: 'DOWN',
    swipeLeft: 'LEFT',
    swipeRight: 'RIGHT',
    doubleTap: 'OK',
    longPress: 'MENU',
  };

  private constructor() {}

  public static getInstance(): GestureService {
    if (!GestureService.instance) {
      GestureService.instance = new GestureService();
    }
    return GestureService.instance;
  }

  async loadConfig(): Promise<void> {
    try {
      // Load gesture configuration from storage if needed
      console.log('[GestureService] Gesture config loaded');
    } catch (error) {
      console.error('[GestureService] Error loading config:', error);
    }
  }

  handleSwipeUp(): void {
    console.log('[GestureService] Swipe up detected');
    TVController.getInstance().sendCommand(this.config.swipeUp);
  }

  handleSwipeDown(): void {
    console.log('[GestureService] Swipe down detected');
    TVController.getInstance().sendCommand(this.config.swipeDown);
  }

  handleSwipeLeft(): void {
    console.log('[GestureService] Swipe left detected');
    TVController.getInstance().sendCommand(this.config.swipeLeft);
  }

  handleSwipeRight(): void {
    console.log('[GestureService] Swipe right detected');
    TVController.getInstance().sendCommand(this.config.swipeRight);
  }

  handleDoubleTap(): void {
    console.log('[GestureService] Double tap detected');
    TVController.getInstance().sendCommand(this.config.doubleTap);
  }

  handleLongPress(): void {
    console.log('[GestureService] Long press detected');
    TVController.getInstance().sendCommand(this.config.longPress);
  }

  updateConfig(newConfig: Partial<GestureConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('[GestureService] Config updated:', this.config);
  }

  getConfig(): GestureConfig {
    return { ...this.config };
  }
}

