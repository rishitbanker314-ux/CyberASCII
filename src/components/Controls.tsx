import React from 'react';
import { AsciiSettings, VisualMode } from '../types';
import { Mic, MicOff, User, UserX, Move, Zap, Video, VideoOff } from 'lucide-react';

interface ControlsProps {
  settings: AsciiSettings;
  setSettings: React.Dispatch<React.SetStateAction<AsciiSettings>>;
  isActive: boolean;
  onToggleCamera: () => void;
  onCapture: () => void;
  devices: MediaDeviceInfo[];
  currentDeviceId: string | null;
  onSwitchCamera: (deviceId: string) => void;
  isAudioActive: boolean;
  onToggleAudio: () => void;
  isRecording: boolean;
  onToggleRecording: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  settings,
  setSettings,
  isActive,
  onToggleCamera,
  onCapture,
  devices,
  currentDeviceId,
  onSwitchCamera,
  isAudioActive,
  onToggleAudio,
  isRecording,
  onToggleRecording
}) => {
  const modes: { value: VisualMode; label: string }[] = [
    { value: 'cyberpunk', label: 'CYBERPUNK NEON' },
    { value: 'hacker', label: 'HACKER GREEN' },
    { value: 'binary', label: 'BINARY STREAM' },
    { value: 'gradient', label: 'HOLO GRADIENT' },
    { value: 'outline', label: 'EDG_DETECTION' },
    { value: 'wave', label: 'WAVE DISTORT' },
    { value: 'heatmap', label: 'HEATMAP' },
    { value: 'glitch', label: 'GLITCH_OS' },
    { value: 'depth', label: 'DEPTH_SIM' },
    { value: 'spiral', label: 'DNA_SPIRAL' },
    { value: 'dense', label: 'DENSE ASCII' },
    { value: 'minimal', label: 'MINIMAL' },
  ];

  const updateSetting = <K extends keyof AsciiSettings>(key: K, value: AsciiSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-bg-panel border border-white/10 rounded-[12px] backdrop-blur-[10px] p-[24px] flex flex-col gap-[24px] h-full overflow-y-auto custom-scrollbar">
      
      <div className="flex flex-col gap-[8px]">
        <h3 className="text-[10px] uppercase text-accent-cyan tracking-[2px] mb-[12px] border-l-[3px] border-accent-cyan pl-[8px] font-sans font-bold">SYSTEM TOOLS</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onToggleCamera}
            className="bg-white/5 border border-white/10 text-white p-[10px] rounded-[6px] font-mono text-[10px] cursor-pointer text-left hover:bg-white/10 transition-colors"
          >
            {isActive ? '■ STOP_CAM' : '▶ START_CAM'}
          </button>
          <button
            onClick={onToggleRecording}
            disabled={!isActive}
            className={`border p-[10px] rounded-[6px] font-mono text-[10px] cursor-pointer text-left transition-colors disabled:opacity-50 ${
              isRecording ? 'bg-accent-magenta/20 border-accent-magenta text-accent-magenta animate-pulse' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
            }`}
          >
            {isRecording ? <VideoOff size={12} className="inline mr-1" /> : <Video size={12} className="inline mr-1" />}
            {isRecording ? 'STOP_REC' : 'START_REC'}
          </button>
        </div>
        <button
          onClick={onCapture}
          disabled={!isActive}
          className="w-full bg-white/5 border border-white/10 text-white p-[10px] rounded-[6px] font-mono text-[12px] cursor-pointer text-left disabled:opacity-50 hover:bg-white/10 transition-colors"
        >
          ▣ SCREEN_SHOT
        </button>
      </div>

      <div className="flex flex-col gap-[8px]">
        <h3 className="text-[10px] uppercase text-accent-cyan tracking-[2px] mb-[12px] border-l-[3px] border-accent-cyan pl-[8px] font-sans font-bold">INTELLIGENCE</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => updateSetting('faceDetection', !settings.faceDetection)}
            className={`flex items-center gap-2 p-[10px] rounded-[6px] font-mono text-[10px] border transition-colors ${
              settings.faceDetection ? 'bg-accent-cyan/10 border-accent-cyan text-accent-cyan' : 'bg-white/5 border-white/10 text-white'
            }`}
          >
            {settings.faceDetection ? <User size={12} /> : <UserX size={12} />}
            FACE_DET
          </button>
          <button
            onClick={() => updateSetting('adaptiveResolution', !settings.adaptiveResolution)}
            className={`flex items-center gap-2 p-[10px] rounded-[6px] font-mono text-[10px] border transition-colors ${
              settings.adaptiveResolution ? 'bg-accent-cyan/10 border-accent-cyan text-accent-cyan' : 'bg-white/5 border-white/10 text-white'
            }`}
          >
            <Zap size={12} />
            ADAPT_RES
          </button>
          <button
            onClick={() => updateSetting('motionEffects', !settings.motionEffects)}
            className={`flex items-center gap-2 p-[10px] rounded-[6px] font-mono text-[10px] border transition-colors ${
              settings.motionEffects ? 'bg-accent-cyan/10 border-accent-cyan text-accent-cyan' : 'bg-white/5 border-white/10 text-white'
            }`}
          >
            <Move size={12} />
            MOTION
          </button>
          <button
            onClick={onToggleAudio}
            className={`flex items-center gap-2 p-[10px] rounded-[6px] font-mono text-[10px] border transition-colors ${
              isAudioActive ? 'bg-accent-cyan/10 border-accent-cyan text-accent-cyan' : 'bg-white/5 border-white/10 text-white'
            }`}
          >
            {isAudioActive ? <Mic size={12} /> : <MicOff size={12} />}
            AUDIO_REAC
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-[8px]">
        <h3 className="text-[10px] uppercase text-accent-cyan tracking-[2px] mb-[12px] border-l-[3px] border-accent-cyan pl-[8px] font-sans font-bold">VISUAL PARAMETERS</h3>
        
        <div className="mb-[8px]">
          <div className="flex justify-between mb-[8px] text-[12px] text-text-dim font-sans">
            <span>OUTPUT_MODE</span>
          </div>
          <select
            value={settings.mode}
            onChange={(e) => updateSetting('mode', e.target.value as VisualMode)}
            className="w-full bg-white/5 border border-white/10 text-white p-[10px] rounded-[6px] font-mono text-[12px] cursor-pointer outline-none focus:border-accent-cyan"
          >
            {modes.map(mode => (
              <option key={mode.value} value={mode.value} className="bg-bg-deep">
                {mode.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-[8px]">
          <div className="flex justify-between mb-[8px] text-[12px] text-text-dim font-sans">
            <span>RESOLUTION</span>
            <span className="font-mono text-accent-cyan">{settings.resolution}px</span>
          </div>
          <input
            type="range"
            min="4"
            max="32"
            step="2"
            value={settings.resolution}
            onChange={(e) => updateSetting('resolution', parseInt(e.target.value))}
            className="w-full h-[4px] bg-[#2a2a3a] rounded-[2px] appearance-none cursor-pointer accent-accent-cyan"
          />
        </div>

        <div className="mb-[8px]">
          <div className="flex justify-between mb-[8px] text-[12px] text-text-dim font-sans">
            <span>BRIGHTNESS</span>
            <span className="font-mono text-accent-cyan">{settings.brightness > 0 ? '+' : ''}{settings.brightness}</span>
          </div>
          <input
            type="range"
            min="-100"
            max="100"
            value={settings.brightness}
            onChange={(e) => updateSetting('brightness', parseInt(e.target.value))}
            className="w-full h-[4px] bg-[#2a2a3a] rounded-[2px] appearance-none cursor-pointer accent-accent-cyan"
          />
        </div>
      </div>

      <div className="flex flex-col gap-[8px] mt-auto">
        <h3 className="text-[10px] uppercase text-accent-cyan tracking-[2px] mb-[12px] border-l-[3px] border-accent-cyan pl-[8px] font-sans font-bold">IMAGE PROCESSING</h3>
        
        <div className="mb-[8px]">
          <div className="flex justify-between mb-[8px] text-[12px] text-text-dim font-sans">
            <span>MIRROR_DISPLAY</span>
          </div>
          <div className="grid grid-cols-2 gap-[8px]">
            <button
              onClick={() => updateSetting('mirror', true)}
              className={`p-[10px] rounded-[6px] font-mono text-[12px] cursor-pointer border ${settings.mirror ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan' : 'bg-white/5 border-white/10 text-white'}`}
            >
              ON
            </button>
            <button
              onClick={() => updateSetting('mirror', false)}
              className={`p-[10px] rounded-[6px] font-mono text-[12px] cursor-pointer border ${!settings.mirror ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan' : 'bg-white/5 border-white/10 text-white'}`}
            >
              OFF
            </button>
          </div>
        </div>

        <div className="mb-[8px]">
          <div className="flex justify-between mb-[8px] text-[12px] text-text-dim font-sans">
            <span>POST_PROCESSING</span>
          </div>
          <div className="grid grid-cols-2 gap-[8px]">
            <button
              onClick={() => updateSetting('effects', true)}
              className={`p-[10px] rounded-[6px] font-mono text-[12px] cursor-pointer border ${settings.effects ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan' : 'bg-white/5 border-white/10 text-white'}`}
            >
              ACTIVE
            </button>
            <button
              onClick={() => updateSetting('effects', false)}
              className={`p-[10px] rounded-[6px] font-mono text-[12px] cursor-pointer border ${!settings.effects ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan' : 'bg-white/5 border-white/10 text-white'}`}
            >
              DISABLED
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

