import React, { useEffect, useRef, useState } from 'react';
import { AsciiSettings } from '../types';
import { FaceData } from '../hooks/useFaceDetection';

interface AsciiCanvasProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  settings: AsciiSettings;
  isActive: boolean;
  faces: FaceData[];
  amplitude: number;
  onCaptureRef?: (captureFn: () => string) => void;
}

const CHARS_DENSE = "Ñ@#W$9876543210?!abc;:+=-,._ ";
const CHARS_MINIMAL = "@#*+-. ";
const CHARS_STANDARD = " .:-=+*#%@";

export const AsciiCanvas: React.FC<AsciiCanvasProps> = ({ 
  videoRef, 
  settings, 
  isActive, 
  faces, 
  amplitude, 
  onCaptureRef 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(0);
  const offscreenCanvasRef = useRef<HTMLCanvasElement>(document.createElement('canvas'));
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const [fps, setFps] = useState(0);
  const lastTime = useRef(performance.now());

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        mousePos.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    if (onCaptureRef) {
      onCaptureRef(() => {
        if (canvasRef.current) {
          return canvasRef.current.toDataURL('image/png');
        }
        return '';
      });
    }
  }, [onCaptureRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const video = videoRef.current;
    const offscreenCanvas = offscreenCanvasRef.current;

    if (!canvas || !container || !video) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    const offCtx = offscreenCanvas.getContext('2d', { willReadFrequently: true });
    
    if (!ctx || !offCtx) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const renderFrame = (time: number) => {
      const deltaTime = time - lastTime.current;
      lastTime.current = time;
      if (deltaTime > 0) setFps(Math.round(1000 / deltaTime));

      if (!isActive || video.readyState !== video.HAVE_ENOUGH_DATA) {
        requestRef.current = requestAnimationFrame(renderFrame);
        return;
      }

      const { 
        mode, resolution: baseRes, brightness: bOffset, contrast, 
        color, effects, mirror, audioReactive, motionEffects, adaptiveResolution 
      } = settings;
      
      // Audio boost
      const audioBoost = audioReactive ? amplitude * 20 : 0;
      const effectiveRes = Math.max(4, baseRes - (audioReactive ? amplitude * 4 : 0));

      const cols = Math.floor(canvas.width / effectiveRes);
      const rows = Math.floor(canvas.height / effectiveRes);

      if (cols <= 0 || rows <= 0) {
        requestRef.current = requestAnimationFrame(renderFrame);
        return;
      }

      offscreenCanvas.width = cols;
      offscreenCanvas.height = rows;
      
      offCtx.save();
      if (mirror) {
        offCtx.translate(cols, 0);
        offCtx.scale(-1, 1);
      }
      
      const videoAspect = video.videoWidth / video.videoHeight;
      const canvasAspect = cols / rows;
      let drawWidth = cols;
      let drawHeight = rows;
      let offsetX = 0;
      let offsetY = 0;

      if (videoAspect > canvasAspect) {
        drawWidth = rows * videoAspect;
        offsetX = (cols - drawWidth) / 2;
      } else {
        drawHeight = cols / videoAspect;
        offsetY = (rows - drawHeight) / 2;
      }

      offCtx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
      offCtx.restore();

      const imageData = offCtx.getImageData(0, 0, cols, rows);
      const data = imageData.data;

      // Motion detection
      let motionMap: boolean[] = [];
      if (motionEffects && prevFrameRef.current) {
        for (let i = 0; i < data.length; i += 4) {
          const diff = Math.abs(data[i] - prevFrameRef.current[i]) +
                       Math.abs(data[i+1] - prevFrameRef.current[i+1]) +
                       Math.abs(data[i+2] - prevFrameRef.current[i+2]);
          motionMap.push(diff > 50);
        }
      }
      prevFrameRef.current = new Uint8ClampedArray(data);

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
      let charSet = CHARS_STANDARD;
      if (mode === 'dense') charSet = CHARS_DENSE;
      if (mode === 'minimal') charSet = CHARS_MINIMAL;

      // Glitch parameters
      const isGlitching = mode === 'glitch' && Math.random() > 0.95;
      const glitchOffset = isGlitching ? Math.random() * 50 : 0;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const pixelIdx = y * cols + x;
          const offset = pixelIdx * 4;
          
          let r = data[offset];
          let g = data[offset + 1];
          let b = data[offset + 2];

          r = factor * (r - 128) + 128 + bOffset;
          g = factor * (g - 128) + 128 + bOffset;
          b = factor * (b - 128) + 128 + bOffset;

          const brightness = (0.299 * r + 0.587 * g + 0.114 * b);
          
          // Adaptive resolution logic
          if (adaptiveResolution && faces.length > 0) {
            const face = faces[0];
            const fx = (face.box.x / video.videoWidth) * cols;
            const fy = (face.box.y / video.videoHeight) * rows;
            const fw = (face.box.width / video.videoWidth) * cols;
            const fh = (face.box.height / video.videoHeight) * rows;
            
            const inFace = x >= fx && x <= fx + fw && y >= fy && y <= fy + fh;
            if (!inFace && (x % 2 !== 0 || y % 2 !== 0)) continue;
          }

          let char = '';
          let drawColor = color;
          let drawX = x * effectiveRes;
          let drawY = y * effectiveRes;

          // Mouse distortion
          const dx = drawX - mousePos.current.x;
          const dy = drawY - mousePos.current.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 100) {
            const force = (100 - dist) / 100;
            drawX += dx * force * 0.5;
            drawY += dy * force * 0.5;
          }

          // Wave distortion
          if (mode === 'wave') {
            drawX += Math.sin(y * 0.2 + time * 0.005) * 10;
          }

          // Spiral mode
          if (mode === 'spiral') {
            const angle = (pixelIdx / (cols * rows)) * Math.PI * 20 + time * 0.001;
            const radius = (pixelIdx / (cols * rows)) * Math.min(canvas.width, canvas.height) * 0.5;
            drawX = canvas.width / 2 + Math.cos(angle) * radius;
            drawY = canvas.height / 2 + Math.sin(angle) * radius;
          }

          if (mode === 'binary') {
            char = Math.random() > 0.5 ? '1' : '0';
            if (brightness < 50) continue;
            drawColor = brightness > 150 ? '#00ffcc' : '#39ff14';
          } else if (mode === 'heatmap') {
            const h = (brightness / 255) * 240; // 0 (red) to 240 (blue)
            drawColor = `hsl(${240 - h}, 100%, 50%)`;
            char = charSet[Math.floor((brightness / 255) * (charSet.length - 1))];
          } else if (mode === 'glitch') {
            char = charSet[Math.floor(Math.random() * charSet.length)];
            drawColor = Math.random() > 0.5 ? '#ff00ff' : '#00ffcc';
            if (isGlitching) drawX += glitchOffset;
          } else if (mode === 'depth') {
            const scale = 0.5 + (brightness / 255) * 1.5;
            ctx.font = `bold ${effectiveRes * scale}px "Courier New", Courier, monospace`;
            char = charSet[Math.floor((brightness / 255) * (charSet.length - 1))];
          } else {
            const charIndex = Math.floor((brightness / 255) * (charSet.length - 1));
            char = charSet[charIndex];
            if (char === ' ' && mode !== 'dense') continue;

            if (mode === 'cyberpunk') {
              const emotion = faces[0]?.emotion;
              if (emotion === 'happy') drawColor = '#39ff14';
              else if (emotion === 'angry') drawColor = '#ff0000';
              else if (brightness < 85) drawColor = '#ff00ff';
              else if (brightness < 170) drawColor = '#39ff14';
              else drawColor = '#00ffcc';
            } else if (mode === 'hacker') {
              drawColor = '#39ff14';
            }
          }

          // Motion distortion
          if (motionEffects && motionMap[pixelIdx]) {
            drawX += (Math.random() - 0.5) * 10;
            drawY += (Math.random() - 0.5) * 10;
          }

          ctx.fillStyle = drawColor;
          if (effects) {
            ctx.shadowBlur = 4 + audioBoost;
            ctx.shadowColor = drawColor;
          }
          
          if (mode !== 'depth') {
            ctx.font = `bold ${effectiveRes}px "Courier New", Courier, monospace`;
          }
          
          ctx.fillText(char, drawX, drawY);
        }
      }

      requestRef.current = requestAnimationFrame(renderFrame);
    };

    requestRef.current = requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(requestRef.current);
    };
  }, [isActive, settings, videoRef, faces, amplitude]);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-black">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      />
      <div className="absolute top-4 left-4 font-mono text-[10px] text-accent-cyan/50 pointer-events-none">
        FPS: {fps} | AMP: {amplitude.toFixed(2)}
      </div>
      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-10">
          <div className="text-center">
            <div className="text-accent-cyan font-mono text-[20px] mb-[16px] text-glow animate-pulse tracking-[2px]">
              SYSTEM OFFLINE
            </div>
            <div className="text-text-dim font-mono text-[12px] tracking-[1px]">
              Awaiting camera initialization...
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

