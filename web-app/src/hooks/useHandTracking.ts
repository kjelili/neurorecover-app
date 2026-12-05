import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppSettings } from '../context/AppSettingsContext';

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface HandResult {
  handedness: string;
  landmarks: Landmark[];
}

export interface UseHandTrackingOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  numHands?: number;
  onResults?: (results: HandResult[]) => void;
  /**
   * Which hand to keep when the 'track one hand' setting is on:
   * 'affected' (default) for most games, 'stronger' for mirror therapy.
   */
  trainHand?: 'affected' | 'stronger';
  enabled?: boolean;
}

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm';
const MODEL_PATH = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

type HLInstance = {
  detectForVideo: (video: HTMLVideoElement, timestamp: number) => {
    landmarks: Landmark[][];
    handedness?: Array<{ categoryName?: string }>;
  };
};

/**
 * MediaPipe labels handedness as if the image were mirrored (selfie view).
 * We pass the raw camera frame, so its "Left" is the person's right hand.
 * `swap` covers cameras or browsers that already mirror the frame.
 */
export function personSide(label: string, swap: boolean): 'left' | 'right' | null {
  const l = label.toLowerCase();
  if (l !== 'left' && l !== 'right') return null;
  const side = l === 'left' ? 'right' : 'left';
  return swap ? (side === 'left' ? 'right' : 'left') : side;
}

function pickTargetSide(
  enabled: boolean,
  affected: 'left' | 'right' | 'both' | 'unsure',
  trainHand: 'affected' | 'stronger',
): 'left' | 'right' | null {
  if (!enabled || (affected !== 'left' && affected !== 'right')) return null;
  if (trainHand === 'affected') return affected;
  return affected === 'left' ? 'right' : 'left';
}

export function useHandTracking({ videoRef, numHands: requestedHands = 1, onResults, enabled = true, trainHand = 'affected' }: UseHandTrackingOptions) {
  const { settings } = useAppSettings();
  const targetSide = pickTargetSide(settings.trackOneHand, settings.affectedHand, trainHand);
  // To choose one hand we need to see both.
  const numHands = targetSide ? Math.max(2, requestedHands) : requestedHands;
  const filterRef = useRef<{ side: 'left' | 'right' | null; swap: boolean; limit: number }>({ side: null, swap: false, limit: 1 });
  filterRef.current = { side: targetSide, swap: settings.swapHandedness, limit: requestedHands };
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef(-1);
  const hlRef = useRef<HLInstance | null>(null);
  const cbRef = useRef(onResults);
  cbRef.current = onResults;

  const init = useCallback(async () => {
    if (!enabled) return;
    try {
      setError(null);
      const vision = await import('@mediapipe/tasks-vision');
      const wasm = await vision.FilesetResolver.forVisionTasks(WASM_URL);
      const hl = await vision.HandLandmarker.createFromOptions(wasm, {
        baseOptions: { modelAssetPath: MODEL_PATH },
        numHands,
        runningMode: 'VIDEO',
      });
      hlRef.current = hl as HLInstance;
      setReady(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load hand tracking');
      setReady(false);
    }
  }, [numHands, enabled]);

  useEffect(() => {
    init();
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [init]);

  const detect = useCallback(() => {
    const video = videoRef.current;
    const hl = hlRef.current;
    if (!video || !hl || !ready || video.readyState < 2) return;
    if (video.currentTime === lastTimeRef.current) return;
    lastTimeRef.current = video.currentTime;
    try {
      const r = hl.detectForVideo(video, performance.now());
      if (!r?.landmarks?.length) return;
      let hands: HandResult[] = r.landmarks.map((lm, i) => ({
        handedness: r.handedness?.[i]?.categoryName ?? 'Unknown',
        landmarks: lm,
      }));
      const { side, swap, limit } = filterRef.current;
      if (side) {
        hands = hands.filter((h) => personSide(h.handedness, swap) === side).slice(0, limit);
        if (!hands.length) return;
      }
      cbRef.current?.(hands);
    } catch { /* ignore frame errors */ }
  }, [videoRef, ready]);

  useEffect(() => {
    if (!ready || !enabled) return;
    const loop = () => { detect(); rafRef.current = requestAnimationFrame(loop); };
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [ready, enabled, detect]);

  return { ready, error };
}
