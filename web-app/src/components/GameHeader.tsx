import { t } from '../utils/i18n';
import { Link } from 'react-router-dom';
import { GameIcon } from './GameIcon';
import type { GameType } from '../types/session';
import { EXERCISE_THEME } from '../config/exerciseTheme';
import { useAppSettings } from '../context/AppSettingsContext';
import { handInstruction } from '../utils/affectedHand';
import { EasyReadSteps } from './EasyRead';

interface GameHeaderProps {
  game: GameType;
  title: string;
  backLabel: string;
}

/** Shared game-page header: back link + brand icon tile + title. */
export function GameHeader({ game, title, backLabel }: GameHeaderProps) {
  const { settings } = useAppSettings();
  const oneHand = settings.trackOneHand && (settings.affectedHand === 'left' || settings.affectedHand === 'right');
  const instruction = handInstruction(settings.affectedHand, game, oneHand, settings.language);
  return (
    <div className="mb-6">
      <Link to="/app" className="inline-flex items-center gap-1.5 text-warm-600 font-semibold hover:text-primary-900 transition-colors mb-3">
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M16 10H5M9 5l-5 5 5 5" />
        </svg>
        {backLabel}
      </Link>
      <div className="flex items-center gap-3">
        <span className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${EXERCISE_THEME[game].chip} ${EXERCISE_THEME[game].ink}`}>
          <GameIcon game={game} className="w-6 h-6" strokeWidth={2} />
        </span>
        <div>
          <h1 className="section-title">{title}</h1>
          <p className="text-warm-600">{t(settings.language, `trains.${game}`)}</p>
        </div>
      </div>
      {instruction && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white border border-warm-200 px-4 py-2 text-primary-900 font-semibold">
          <svg viewBox="0 0 20 20" className="w-5 h-5 text-primary-600 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M7 10V4.5a1.25 1.25 0 0 1 2.5 0V9M9.5 8.5V3.25a1.25 1.25 0 0 1 2.5 0V9M12 8.75V4.5a1.25 1.25 0 0 1 2.5 0v6.25c0 3.3-2 6-5.25 6-2.3 0-3.4-1.2-4.6-3.2L3.4 11.2a1.2 1.2 0 0 1 2-1.3L7 12" />
          </svg>
          {instruction}
        </p>
      )}
      {settings.easyRead && <EasyReadSteps game={game} />}
    </div>
  );
}
