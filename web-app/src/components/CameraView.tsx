import { t } from '../utils/i18n';
import { useAppSettings } from '../context/AppSettingsContext';
import { useEffect, useRef, useState } from 'react';

interface CameraViewProps {
  onVideoReady?: (video: HTMLVideoElement | null) => void;
  className?: string;
  mirrored?: boolean;
  children?: React.ReactNode;
}

/**
 * Visual anchor for people who miss one side of the screen: a bright marker on
 * that edge gives the eyes a target to scan towards.
 */
function AttentionAnchor() {
  const { settings } = useAppSettings();
  if (settings.attentionSide === 'none') return null;
  const left = settings.attentionSide === 'left';
  return (
    <div
      className={`pointer-events-none absolute inset-y-0 ${left ? 'left-0' : 'right-0'} w-4 flex items-center`}
      aria-hidden
    >
      <div className={`h-full w-2.5 ${left ? 'rounded-r-full' : 'rounded-l-full ml-auto'} bg-signal-400 shadow-[0_0_18px_4px_rgba(255,203,71,0.55)] animate-pulse-soft`} />
      <span
        className={`absolute top-3 ${left ? 'left-4' : 'right-4'} rounded-full bg-signal-400 text-primary-900 text-xs font-bold px-2.5 py-1 whitespace-nowrap`}
      >
        {t(settings.language, left ? 'att.lookLeft' : 'att.lookRight')}
      </span>
    </div>
  );
}

export function CameraView({ onVideoReady, className = '', mirrored = true, children }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const cbRef = useRef(onVideoReady);
  cbRef.current = onVideoReady;

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    (async () => {
      try {
        setError(null);
        setLoading(true);
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 480 },
        });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        videoEl.srcObject = stream;
        await videoEl.play();
        if (!cancelled) cbRef.current?.(videoEl);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof Error && e.message.includes('interrupt')) return;
        setError(e instanceof Error ? e.message : 'Camera access failed');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach(t => t.stop());
      videoEl.srcObject = null;
      cbRef.current?.(null);
    };
  }, []);

  if (error) {
    return (
      <div className={`rounded-2xl bg-accent-50 border border-accent-100 p-6 text-center flex flex-col items-center justify-center ${className}`}>
        <span className="w-12 h-12 rounded-2xl bg-white shadow-soft flex items-center justify-center mb-3 text-accent-500">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
            <path d="m16 10.5 5-2.5v8l-5-2.5" />
            <path d="m4 4 16 16" />
          </svg>
        </span>
        <p className="text-warm-700 text-sm font-semibold mb-1">Camera unavailable</p>
        <p className="text-warm-500 text-xs">{error}</p>
        <p className="text-primary-600 text-xs mt-2 font-medium">You can still play — tap, click, or drag.</p>
      </div>
    );
  }

  return (
    <div className={`relative rounded-2xl overflow-hidden bg-warm-900 ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-accent-50">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-2 border-accent-200 border-t-accent-500 rounded-full animate-spin" />
            <span className="text-warm-500 text-sm">Starting camera…</span>
          </div>
        </div>
      )}
      <video
        ref={videoRef}
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover ${mirrored ? 'scale-x-[-1]' : ''} ${loading ? 'invisible' : ''}`}
      />
      {children && <div className="absolute inset-0">{children}</div>}
      <AttentionAnchor />
    </div>
  );
}
