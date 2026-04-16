import { useState, useEffect, useCallback, useRef } from 'react';
import * as faceapi from '@vladmandic/face-api';

export interface FaceData {
  box: faceapi.Box;
  expressions: faceapi.FaceExpressions;
  emotion: string;
}

export function useFaceDetection() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [faces, setFaces] = useState<FaceData[]>([]);
  const [isEnabled, setIsEnabled] = useState(false);
  const isProcessing = useRef(false);

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = 'https://cdn.jsdelivr.net/gh/vladmandic/face-api/model/';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        setIsLoaded(true);
      } catch (err) {
        console.error('Error loading face-api models:', err);
      }
    };
    loadModels();
  }, []);

  const detectFaces = useCallback(async (videoElement: HTMLVideoElement) => {
    if (!isLoaded || !isEnabled || isProcessing.current) return;
    
    isProcessing.current = true;
    try {
      const detections = await faceapi.detectAllFaces(
        videoElement,
        new faceapi.TinyFaceDetectorOptions()
      ).withFaceExpressions();

      const formattedFaces: FaceData[] = detections.map(det => {
        // Find dominant emotion
        let maxEmotion = 'neutral';
        let maxVal = 0;
        Object.entries(det.expressions).forEach(([emotion, val]) => {
          if (val > maxVal) {
            maxVal = val;
            maxEmotion = emotion;
          }
        });

        return {
          box: det.detection.box,
          expressions: det.expressions,
          emotion: maxEmotion
        };
      });

      setFaces(formattedFaces);
    } catch (err) {
      console.error('Face detection error:', err);
    } finally {
      isProcessing.current = false;
    }
  }, [isLoaded, isEnabled]);

  return {
    isLoaded,
    faces,
    isEnabled,
    setIsEnabled,
    detectFaces
  };
}
