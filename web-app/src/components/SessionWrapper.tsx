import { Link } from 'react-router-dom';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Face } from './EasyRead';
import { FATIGUE_CHOICES, PAIN_CHOICES } from '../config/easyRead';
import type { EnergyLevel, GameType, SessionMetrics, SessionSummary } from '../types/session';
import { saveSession } from '../utils/sessionStorage';
import { computeQualityScore } from '../utils/recoveryInsights';
import { useSession } from '../context/SessionContext';
import { SESSION_DURATION_PRESETS, type DurationPreset } from '../config/appConfig';
import { logAuditEvent } from '../utils/governance';
import { useAppSettings } from '../context/AppSettingsContext';
import { t } from '../utils/i18n';

interface SessionWrapperProps {
  game: GameType;
  children: React.ReactNode;
  getCurrentMetrics: () => SessionMetrics;
}

const ENERGY_OPTIONS: Array<{ value: EnergyLevel; label: string }> = [
  { value: 'good', label: 'Good' },
  { value: 'okay', label: 'Okay' },
  { value: 'low', label: 'Low' },
];

export function SessionWrapper({ game, children, getCurrentMetrics }: SessionWrapperProps) {
  const { settings } = useAppSettings();
  const {
    sessionActive, game: ctxGame, durationSeconds, elapsedSeconds,
    startSession, endSession, setOnSessionComplete, setGetCurrentMetrics, setGetCurrentAnnotations,
    isPaused, pauseRemainingSeconds, startPause,
  } = useSession();

  const [preset, setPreset] = useState<DurationPreset>('standard');
  const [painLevel, setPainLevel] = useState(0);
  const [fatigueLevel, setFatigueLevel] = useState(0);
  const [notes, setNotes] = useState('');
  const [energy, setEnergy] = useState<EnergyLevel | null>(null);
  const restTakenRef = useRef(false);

  const handleComplete = useCallback((summary: SessionSummary | null | undefined) => {
    if (summary != null && typeof summary.endedAt === 'number') {
      saveSession(summary);
      logAuditEvent('session.save', `Session completed: ${summary.game}.`);
    }
  }, []);

  useEffect(() => {
    setOnSessionComplete(handleComplete);
    return () => setOnSessionComplete(null);
  }, [setOnSessionComplete, handleComplete]);

  useEffect(() => {
    if (sessionActive && ctxGame === game) setGetCurrentMetrics(getCurrentMetrics);
    return () => setGetCurrentMetrics(null);
  }, [sessionActive, ctxGame, game, setGetCurrentMetrics, getCurrentMetrics]);

  useEffect(() => {
    if (sessionActive && ctxGame === game) {
      setGetCurrentAnnotations(() => ({
        painLevel,
        fatigueLevel,
        notes: notes.trim() || undefined,
        affectedHand: settings.affectedHand,
        energyBefore: energy ?? undefined,
      }));
    }
    return () => setGetCurrentAnnotations(null);
  }, [sessionActive, ctxGame, game, setGetCurrentAnnotations, painLevel, fatigueLevel, notes, settings.affectedHand, energy]);

  const handleStart = useCallback(() => {
    setPainLevel(0);
    setFatigueLevel(0);
    setNotes('');
    restTakenRef.current = false;
    startSession(game, SESSION_DURATION_PRESETS[preset] * 60);
  }, [game, preset, startSession]);

  const handleEnd = useCallback(() => {
    endSession({
      metrics: getCurrentMetrics(),
      annotations: {
        painLevel,
        fatigueLevel,
        notes: notes.trim() || undefined,
        affectedHand: settings.affectedHand,
        energyBefore: energy ?? undefined,
      },
    });
  }, [endSession, getCurrentMetrics, painLevel, fatigueLevel, notes, settings.affectedHand, energy]);

  // Low energy: take one planned 30-second rest halfway through ("little and often")
  useEffect(() => {
    if (!sessionActive || ctxGame !== game || energy !== 'low' || isPaused || restTakenRef.current) return;
    if (durationSeconds > 0 && elapsedSeconds >= Math.floor(durationSeconds / 2)) {
      restTakenRef.current = true;
      startPause(30);
    }
  }, [sessionActive, ctxGame, game, energy, isPaused, elapsedSeconds, durationSeconds, startPause]);

  useEffect(() => {
    const onStart = () => {
      if (!sessionActive || ctxGame !== game) handleStart();
    };
    const onEnd = () => {
      if (sessionActive && ctxGame === game) handleEnd();
    };
    const onPause = () => {
      if (sessionActive && ctxGame === game && !isPaused) startPause(60);
    };
    window.addEventListener('voice:start-session', onStart as EventListener);
    window.addEventListener('voice:end-session', onEnd as EventListener);
    window.addEventListener('voice:pause-session', onPause as EventListener);
    return () => {
      window.removeEventListener('voice:start-session', onStart as EventListener);
      window.removeEventListener('voice:end-session', onEnd as EventListener);
      window.removeEventListener('voice:pause-session', onPause as EventListener);
    };
  }, [sessionActive, ctxGame, game, isPaused, handleStart, handleEnd, startPause]);

  if (!sessionActive || ctxGame !== game) {
    return (
      <>
        <div className="mb-6">
          <fieldset className="mb-6">
            <legend className="text-warm-700 font-semibold mb-3">{t(settings.language, 'energy.question')}</legend>
            <div className="flex flex-wrap gap-2">
              {ENERGY_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={energy === o.value}
                  onClick={() => {
                    setEnergy(o.value);
                    if (o.value === 'low') setPreset('short');
                  }}
                  className={`tap-target rounded-full px-5 py-2.5 font-semibold transition-colors ${
                    energy === o.value
                      ? 'bg-primary-900 text-white'
                      : 'bg-white border border-warm-200 text-warm-700 hover:border-warm-300'
                  }`}
                >
                  {t(settings.language, `energy.${o.value}`)}
                </button>
              ))}
            </div>
            {energy === 'low' && (
              <p className="mt-3 text-primary-900 bg-signal-100 border border-signal-300 rounded-2xl px-4 py-3 max-w-xl">
                {t(settings.language, 'energy.lowNote')}
              </p>
            )}
          </fieldset>
          <p className="text-warm-700 font-semibold mb-3">{t(settings.language, 'session.length')}</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {(['short', 'standard', 'longer'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPreset(p)}
                className={`tap-target rounded-full px-5 py-2.5 font-semibold transition-colors ${
                  preset === p
                    ? 'bg-primary-900 text-white'
                    : 'bg-white border border-warm-200 text-warm-700 hover:border-warm-300'
                }`}
              >
                {p === 'short' ? '2 min' : p === 'standard' ? '3 min' : '5 min'}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleStart} className="btn-primary w-full sm:w-auto">
            {t(settings.language, 'session.startMinutes', { minutes: SESSION_DURATION_PRESETS[preset] })}
          </button>
        </div>
        {children}
      </>
    );
  }

  const remaining = Math.max(0, durationSeconds - elapsedSeconds);
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const progress = Math.min(100, (elapsedSeconds / durationSeconds) * 100);

  return (
    <>
      <div className="mb-6">
        {/* Progress bar */}
        <div className="w-full h-2 bg-warm-200 rounded-full mb-4 overflow-hidden">
          <div
            className="h-full bg-signal-400 rounded-full transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white rounded-xl border border-warm-200 px-4 py-2 shadow-soft">
            <div className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-400 animate-pulse-soft' : 'bg-putty-green'}`} />
            <span className="font-display tabular-nums text-primary-900 font-bold text-xl">
              {mins}:{secs.toString().padStart(2, '0')}
            </span>
          </div>
          {!isPaused && (
            <button type="button" onClick={() => startPause(60)} className="btn-ghost text-sm">
              {t(settings.language, 'session.pause1')}
            </button>
          )}
          {isPaused && (
            <div className="badge bg-amber-100 text-amber-800 text-sm" role="status">
              {energy === 'low' ? t(settings.language, 'energy.rest') : t(settings.language, 'session.rest')}: {pauseRemainingSeconds}s
            </div>
          )}
          <button type="button" onClick={handleEnd} className="btn-ghost text-sm text-warm-500">
            {t(settings.language, 'session.end')}
          </button>
        </div>
      </div>
      {children}
      <div className="card p-4 mt-6">
        <p className="text-sm font-semibold text-warm-700 mb-3">{t(settings.language, 'session.checkin')}</p>
        {settings.easyRead ? (
          <div className="grid sm:grid-cols-2 gap-6 mb-3">
            {([
              [t(settings.language, 'easy.painQ'), PAIN_CHOICES, painLevel, setPainLevel, 'pain'],
              [t(settings.language, 'easy.tiredQ'), FATIGUE_CHOICES, fatigueLevel, setFatigueLevel, 'tired'],
            ] as const).map(([question, choices, value, setValue, kind]) => (
              <fieldset key={question}>
                <legend className="text-lg font-bold text-primary-900 mb-2">{question}</legend>
                <div className="grid grid-cols-3 gap-2">
                  {choices.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      aria-pressed={value === c.value}
                      onClick={() => setValue(c.value)}
                      className={`tap-target flex flex-col items-center gap-1.5 rounded-2xl border-2 px-2 py-3 font-semibold transition-colors ${
                        value === c.value
                          ? 'border-primary-900 bg-primary-900 text-white'
                          : 'border-warm-200 bg-white text-primary-900 hover:border-warm-300'
                      }`}
                    >
                      <Face kind={c.face} />
                      <span className="text-center leading-tight">{t(settings.language, `easy.${kind}.${c.value}`)}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        ) : (
        <div className="grid sm:grid-cols-2 gap-4 mb-3">
            <label className="text-sm text-warm-500">
              {t(settings.language, 'session.painLevel')}: <span className="font-semibold text-warm-700">{painLevel}/10</span>
              <input
                type="range"
                min={0}
                max={10}
                value={painLevel}
                onChange={(e) => setPainLevel(Number(e.target.value))}
                className="w-full mt-1"
              />
            </label>
            <label className="text-sm text-warm-500">
              {t(settings.language, 'session.fatigueLevel')}: <span className="font-semibold text-warm-700">{fatigueLevel}/10</span>
              <input
                type="range"
                min={0}
                max={10}
                value={fatigueLevel}
                onChange={(e) => setFatigueLevel(Number(e.target.value))}
                className="w-full mt-1"
              />
            </label>
          </div>
        )}
        <label className="text-sm text-warm-500">
          {t(settings.language, 'session.notesTherapist')}
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, 300))}
            placeholder={t(settings.language, 'session.notePlaceholder')}
            className="input-field mt-1 min-h-[88px]"
          />
        </label>
        {(painLevel >= 7 || fatigueLevel >= 8) && (
          <div className="mt-3 border border-red-200 bg-red-50 rounded-xl px-3 py-2">
            <p className="text-sm text-red-700">
              {t(settings.language, 'session.safetyHigh')}{' '}
              <Link to="/help" className="font-semibold underline">{t(settings.language, 'session.helpLink')}</Link>
            </p>
          </div>
        )}
      </div>
    </>
  );
}

interface SessionCompleteScreenProps {
  summary: SessionSummary;
  onClose: () => void;
}

export function SessionCompleteScreen({ summary, onClose }: SessionCompleteScreenProps) {
  const { settings } = useAppSettings();
  const { game, durationSeconds, metrics } = summary;
  const quality = metrics.qualityScore ?? computeQualityScore(metrics);

  useEffect(() => {
    import('../utils/gameSounds').then(({ playSuccess }) => playSuccess());
  }, []);

  const handleExportPdf = () => {
    import('../utils/exportPdf').then(({ exportSessionPdf }) => exportSessionPdf(summary));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-warm-950/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-elevated p-8 animate-scale-in">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="font-display font-medium text-3xl text-primary-900 mb-1">{t(settings.language, 'session.completeTitle')}</h2>
          <p className="text-primary-600 font-medium">{t(settings.language, 'session.completeSub')}</p>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between py-2 border-b border-warm-100">
            <span className="text-warm-500">{t(settings.language, 'session.exercise')}</span>
            <span className="font-semibold text-warm-800 capitalize">{game.replace(/-/g, ' ')}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-warm-100">
            <span className="text-warm-500">{t(settings.language, 'session.duration')}</span>
            <span className="font-semibold text-warm-800">{Math.floor(durationSeconds / 60)}m {durationSeconds % 60}s</span>
          </div>
          {metrics.score != null && (
            <div className="flex justify-between py-2 border-b border-warm-100">
              <span className="text-warm-500">{t(settings.language, 'session.score')}</span>
              <span className="font-bold text-primary-700 text-lg">{metrics.score}</span>
            </div>
          )}
          {metrics.reactionTimeMs != null && (
            <div className="flex justify-between py-2 border-b border-warm-100">
              <span className="text-warm-500">{t(settings.language, 'session.reaction')}</span>
              <span className="font-semibold text-warm-800">{metrics.reactionTimeMs} ms</span>
            </div>
          )}
          <div className="flex justify-between py-2 border-b border-warm-100">
            <span className="text-warm-500">{t(settings.language, 'session.quality')}</span>
            <span className="font-semibold text-warm-800">{quality}/100</span>
          </div>
          {summary.annotations?.notes && (
            <div className="pt-2">
              <p className="text-sm text-warm-500 mb-1">{t(settings.language, 'session.note')}</p>
              <p className="text-sm text-warm-700 bg-warm-50 border border-warm-200 rounded-lg px-3 py-2">
                {summary.annotations.notes}
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={handleExportPdf} className="btn-secondary flex-1 text-sm">
            Export PDF
          </button>
          <button type="button" onClick={onClose} className="btn-primary flex-1">
            {t(settings.language, 'session.done')}
          </button>
        </div>
      </div>
    </div>
  );
}
