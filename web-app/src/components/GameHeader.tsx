import { Link } from 'react-router-dom';
import { GameIcon } from './GameIcon';
import type { GameType } from '../types/session';
import { EXERCISE_THEME } from '../config/exerciseTheme';

interface GameHeaderProps {
  game: GameType;
  title: string;
  backLabel: string;
}

/** Shared game-page header: back link + brand icon tile + title. */
export function GameHeader({ game, title, backLabel }: GameHeaderProps) {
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
          <p className="text-warm-600">{EXERCISE_THEME[game].trains}</p>
        </div>
      </div>
    </div>
  );
}
