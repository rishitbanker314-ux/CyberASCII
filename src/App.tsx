import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useWebcam } from './hooks/useWebcam';
import { AsciiCanvas } from './components/AsciiCanvas';
import { Controls } from './components/Controls';
import { useAudio } from './hooks/useAudio';
import { useFaceDetection } from './hooks/useFaceDetection';
import { DEFAULT_SETTINGS, AsciiSettings, VisualMode } from './types';
import RecordRTC from 'recordrtc';

export default function App() {
  const [settings, setSettings] = useState<AsciiSettings>(DEFAULT_SETTINGS);
  const { 
    videoRef, 
    isActive, 
    devices, 
    currentDeviceId, 
    startCamera, 
    stopCamera, 
    switchCamera 
  } = useWebcam();
  
  const { isAudioActive, amplitude, startAudio, stopAudio } = useAudio();
  const { faces, isEnabled: isFaceEnabled, setIsEnabled: setIsFaceEnabled, detectFaces } = useFaceDetection();
  
  const [isRecording, setIsRecording] = useState(false);
  const recorderRef = useRef<RecordRTC | null>(null);
  const captureRef = useRef<(() => string) | null>(null);

  // Sync face detection toggle
  useEffect(() => {
    setIsFaceEnabled(settings.faceDetection);
  }, [settings.faceDetection, setIsFaceEnabled]);

  // Face detection loop
  useEffect(() => {
    if (isActive && settings.faceDetection && videoRef.current) {
      const interval = setInterval(() => {
        if (videoRef.current) detectFaces(videoRef.current);
      }, 200);
      return () => clearInterval(interval);
    }
  }, [isActive, settings.faceDetection, detectFaces, videoRef]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const modes: VisualMode[] = [
        'cyberpunk', 'hacker', 'binary', 'gradient', 'outline', 
        'wave', 'heatmap', 'glitch', 'depth', 'spiral', 'dense', 'minimal'
      ];
      
      if (e.key === 'm') {
        const currentIndex = modes.indexOf(settings.mode);
        const nextIndex = (currentIndex + 1) % modes.length;
        setSettings(prev => ({ ...prev, mode: modes[nextIndex] }));
      }
      if (e.key === 'c') handleToggleCamera();
      if (e.key === 's') handleCapture();
      if (e.key === 'r') handleToggleRecording();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settings.mode, isActive, isRecording]);

  const handleToggleCamera = () => {
    if (isActive) stopCamera();
    else startCamera();
  };

  const handleToggleAudio = () => {
    if (isAudioActive) stopAudio();
    else startAudio();
  };

  const handleCapture = useCallback(() => {
    if (captureRef.current) {
      const dataUrl = captureRef.current();
      if (dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `cyber-ascii-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    }
  }, []);

  const handleToggleRecording = () => {
    if (isRecording) {
      if (recorderRef.current) {
        recorderRef.current.stopRecording(() => {
          const blob = recorderRef.current?.getBlob();
          if (blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `cyber-ascii-rec-${Date.now()}.webm`;
            link.href = url;
            link.click();
          }
          setIsRecording(false);
          recorderRef.current = null;
        });
      }
    } else {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const recorder = new RecordRTC(canvas, {
          type: 'canvas',
          mimeType: 'video/webm',
          bitsPerSecond: 12800000,
          frameInterval: 33
        });
        recorder.startRecording();
        recorderRef.current = recorder;
        setIsRecording(true);
      }
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-bg-deep text-text-main font-sans overflow-hidden">
      {/* Hidden video element for capturing stream */}
      <video ref={videoRef} className="hidden" playsInline muted />

      {/* Header */}
      <header className="h-[60px] px-[30px] flex items-center justify-between border-b border-accent-cyan/20 bg-gradient-to-r from-[#0a0a0f] to-[#151525] shrink-0">
        <div className="font-mono font-bold text-[20px] tracking-[2px] text-accent-cyan text-glow">
          CYBER_ASCII.OS
        </div>
        <div className="hidden md:flex gap-[20px] text-[11px] uppercase tracking-[1px] font-sans">
          <div className="flex items-center gap-[6px]">
            <div className={`w-[6px] h-[6px] rounded-full ${isActive ? 'bg-accent-green shadow-[0_0_5px_var(--color-accent-green)]' : 'bg-red-500 shadow-[0_0_5px_red]'}`}></div>
            {isActive ? 'CAM_01 ACTIVE' : 'CAM OFFLINE'}
          </div>
          <div className="text-text-main">AMP: {amplitude.toFixed(2)}</div>
          <div className="text-text-main">STATUS: OK</div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[280px_1fr] p-[20px] gap-[20px] overflow-hidden">
        {/* Sidebar Controls */}
        <aside className="h-full overflow-hidden">
          <Controls 
            settings={settings}
            setSettings={setSettings}
            isActive={isActive}
            onToggleCamera={handleToggleCamera}
            onCapture={handleCapture}
            devices={devices}
            currentDeviceId={currentDeviceId}
            onSwitchCamera={switchCamera}
            isAudioActive={isAudioActive}
            onToggleAudio={handleToggleAudio}
            isRecording={isRecording}
            onToggleRecording={handleToggleRecording}
          />
        </aside>

        {/* Viewfinder Area */}
        <section className="relative bg-black border-2 border-accent-cyan/20 rounded-[8px] overflow-hidden flex justify-center items-center">
          <AsciiCanvas 
            videoRef={videoRef}
            settings={settings}
            isActive={isActive}
            faces={faces}
            amplitude={amplitude}
            onCaptureRef={(fn) => { captureRef.current = fn; }}
          />
          
          {/* Overlays */}
          <div className="absolute inset-0 overlay-grid pointer-events-none"></div>
          <div className="absolute inset-0 scanlines pointer-events-none"></div>
          <div className="absolute inset-0 vignette pointer-events-none"></div>
          
          {/* UI Corners */}
          <div className="ui-corner tl"></div>
          <div className="ui-corner tr"></div>
          <div className="ui-corner bl"></div>
          <div className="ui-corner br"></div>
          
          {/* Meta Data Panel */}
          <div className="absolute bottom-[20px] right-[20px] bg-black/60 px-[12px] py-[8px] font-mono text-[10px] border-l-2 border-accent-magenta text-text-main pointer-events-none">
            REC [{isRecording ? '●' : '○'}] {isRecording ? 'RECORDING' : 'IDLE'}<br/>
            RESOLUTION: {settings.resolution}px<br/>
            MODE: {settings.mode.toUpperCase()}<br/>
            EMOTION: {faces.length > 0 ? faces[0].emotion.toUpperCase() : 'NONE'}
          </div>
        </section>
      </div>

      {/* Info Strip Footer */}
      <footer className="bg-[#121222] px-[20px] py-[4px] text-[9px] font-mono flex justify-between text-text-dim shrink-0">
        <div>PROTOCOL: ASC_RENDER_V5.0</div>
        <div>USER_ID: ANON_8832</div>
        <div>ENCRYPTION: AES-256 BIT</div>
      </footer>
    </div>
  );
}

