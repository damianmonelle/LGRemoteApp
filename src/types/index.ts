export interface TVCommand {
  command: string;
  description: string;
}

export interface TVConnection {
  ip: string;
  isConnected: boolean;
  lastConnected?: Date;
}

export interface RemoteButton {
  id: string;
  command: string;
  label: string;
  icon?: string;
}

export interface AppSettings {
  tvIP: string;
  autoConnect: boolean;
  theme: 'light' | 'dark';
}

export interface TVDevice {
  id: string;
  name: string;
  ip: string;
  pairingCode?: string;
  isConnected: boolean;
  lastConnected: Date;
}

export interface VoiceCommand {
  command: string;
  description: string;
  keywords: string[];
}

export interface QueuedCommand {
  command: string;
  timestamp: string;
  retryCount: number;
}

export interface VolumeInfo {
  current: number;
  max: number;
  muted: boolean;
}

export interface InputSource {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
}