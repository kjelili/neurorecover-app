import { useEffect } from 'react';
import type { GameType } from '../types/session';
import { GameIcon } from './GameIcon';
import { speak } from '../utils/voiceCoach';
import { getSpeechLocale, t } from '../utils/i18n';
import { useAppSettings } from '../context/AppSettingsContext';

function CameraPicture() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="6" y="10" width="36" height="24" rx="4" />
      <circle cx="24" cy="22" r="6" />
      <path d="M18 40h12M24 34v6" />
    </svg>
  );
}

function StarPicture() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="currentColor" aria-hidden>
      <path d="m24 6 5.3 11.6 12.7 1.3-9.5 8.6 2.7 12.5L24 33.6 12.8 40l2.7-12.5L6 18.9l12.7-1.3L24 6Z" />
    </svg>
  );
}

/** Three-step picture guide shown at the top of each game when easy read is on. */
export function EasyReadSteps({ game }: { game: GameType }) {
  const { settings } = useAppSettings();
  const steps = [1, 2, 3].map((n) => t(settings.language, `easy.${game}.${n}`));
  const script = steps.join(' ');
  const locale = getSpeechLocale(settings.language);

  // Read the steps aloud once when the game opens.
  useEffect(() => {
    speak(script, true, locale);
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [script, locale]);

  const pictures = [<CameraPicture key="c" />, <GameIcon key="g" game={game} className="w-10 h-10" strokeWidth={2} />, <StarPicture key="s" />];

  return (
    <section aria-label={t(settings.language, 'easy.howTo')} className="mt-5 rounded-[22px] bg-white border border-warm-200 p-4 sm:p-5">
      <ol className="grid sm:grid-cols-3 gap-3">
        {steps.map((text, i) => (
          <li key={text} className="flex sm:flex-col items-center sm:items-start gap-4 sm:gap-3 rounded-2xl bg-warm-50 p-4">
            <span className="w-16 h-16 rounded-2xl bg-primary-900 text-signal-400 flex items-center justify-center flex-shrink-0">
              {pictures[i]}
            </span>
            <span className="text-xl font-bold text-primary-900 leading-snug">
              <span className="sr-only">{t(settings.language, 'easy.step')} {i + 1}: </span>
              {text}
            </span>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => speak(script, true, locale)}
        className="btn-secondary mt-4 !py-2.5"
      >
        <svg viewBox="0 0 20 20" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 8v4h3l4 3.5v-11L6 8H3ZM13.5 7.5a3.5 3.5 0 0 1 0 5M15.5 5a7 7 0 0 1 0 10" />
        </svg>
        {t(settings.language, 'easy.readAloud')}
      </button>
    </section>
  );
}

/** A face that matches a choice, so the meaning comes across without reading. */
export function Face({ kind }: { kind: 'calm' | 'meh' | 'sad' }) {
  const mouth = kind === 'calm' ? 'M16 28c2.5 3 13.5 3 16 0' : kind === 'meh' ? 'M17 29h14' : 'M16 31c2.5-3.5 13.5-3.5 16 0';
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
      <circle cx="24" cy="24" r="18" />
      <circle cx="18" cy="20" r="1.6" fill="currentColor" />
      <circle cx="30" cy="20" r="1.6" fill="currentColor" />
      <path d={mouth} />
    </svg>
  );
}
