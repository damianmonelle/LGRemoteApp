import { TVController } from './TVController';
import { VolumeInfo, InputSource } from '../types';

export class VolumeService {
  private static instance: VolumeService;
  private tvController: TVController;
  private currentVolume: VolumeInfo = {
    current: 50,
    max: 100,
    muted: false
  };
  private inputSources: InputSource[] = [
    { id: 'hdmi1', name: 'HDMI 1', type: 'hdmi', isActive: false },
    { id: 'hdmi2', name: 'HDMI 2', type: 'hdmi', isActive: false },
    { id: 'hdmi3', name: 'HDMI 3', type: 'hdmi', isActive: false },
    { id: 'usb', name: 'USB', type: 'usb', isActive: false },
    { id: 'component', name: 'Component', type: 'component', isActive: false },
    { id: 'av', name: 'AV', type: 'av', isActive: false },
    { id: 'tv', name: 'TV', type: 'tv', isActive: true }
  ];

  private constructor(tvController: TVController) {
    this.tvController = tvController;
  }

  public static getInstance(tvController?: TVController): VolumeService {
    if (!VolumeService.instance && tvController) {
      VolumeService.instance = new VolumeService(tvController);
    }
    return VolumeService.instance;
  }

  async setVolume(volume: number): Promise<void> {
    if (volume < 0 || volume > this.currentVolume.max) {
      throw new Error(`Volume must be between 0 and ${this.currentVolume.max}`);
    }

    const currentVol = this.currentVolume.current;
    const difference = volume - currentVol;
    
    if (difference > 0) {
      // Volume up
      for (let i = 0; i < difference; i++) {
        await this.tvController.sendCommand('VOLUMEUP');
        await this.delay(100); // Small delay between commands
      }
    } else if (difference < 0) {
      // Volume down
      for (let i = 0; i < Math.abs(difference); i++) {
        await this.tvController.sendCommand('VOLUMEDOWN');
        await this.delay(100); // Small delay between commands
      }
    }

    this.currentVolume.current = volume;
    console.log(`Volume set to ${volume}`);
  }

  async volumeUp(): Promise<void> {
    if (this.currentVolume.current < this.currentVolume.max) {
      await this.tvController.sendCommand('VOLUMEUP');
      this.currentVolume.current++;
      console.log(`Volume increased to ${this.currentVolume.current}`);
    }
  }

  async volumeDown(): Promise<void> {
    if (this.currentVolume.current > 0) {
      await this.tvController.sendCommand('VOLUMEDOWN');
      this.currentVolume.current--;
      console.log(`Volume decreased to ${this.currentVolume.current}`);
    }
  }

  async toggleMute(): Promise<void> {
    await this.tvController.sendCommand('MUTE');
    this.currentVolume.muted = !this.currentVolume.muted;
    console.log(`Mute ${this.currentVolume.muted ? 'enabled' : 'disabled'}`);
  }

  getCurrentVolume(): VolumeInfo {
    return { ...this.currentVolume };
  }

  async setInputSource(sourceId: string): Promise<void> {
    const source = this.inputSources.find(s => s.id === sourceId);
    if (!source) {
      throw new Error(`Input source ${sourceId} not found`);
    }

    // Deactivate current source
    this.inputSources.forEach(s => s.isActive = false);
    
    // Activate new source
    source.isActive = true;
    
    // Send input command to TV
    await this.tvController.sendCommand('INPUT');
    
    console.log(`Input source changed to ${source.name}`);
  }

  getInputSources(): InputSource[] {
    return [...this.inputSources];
  }

  getCurrentInputSource(): InputSource | null {
    return this.inputSources.find(s => s.isActive) || null;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
