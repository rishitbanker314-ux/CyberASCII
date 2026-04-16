export type VisualMode = 
  | 'cyberpunk' 
  | 'hacker' 
  | 'binary' 
  | 'gradient' 
  | 'outline' 
  | 'dense' 
  | 'minimal'
  | 'wave'
  | 'heatmap'
  | 'glitch'
  | 'depth'
  | 'spiral';

export interface AsciiSettings {
  mode: VisualMode;
  resolution: number;
  brightness: number;
  contrast: number;
  color: string;
  effects: boolean;
  mirror: boolean;
  faceDetection: boolean;
  audioReactive: boolean;
  motionEffects: boolean;
  adaptiveResolution: boolean;
}

export const DEFAULT_SETTINGS: AsciiSettings = {
  mode: 'cyberpunk',
  resolution: 12,
  brightness: 0,
  contrast: 0,
  color: '#00ffcc',
  effects: true,
  mirror: true,
  faceDetection: false,
  audioReactive: false,
  motionEffects: false,
  adaptiveResolution: false,
};
