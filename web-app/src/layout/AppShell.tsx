import { Outlet, Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useSessionOptional } from '../context/SessionContext';
import { SessionCompleteScreen } from '../components/SessionWrapper';
import { useAppSettings } from '../context/AppSettingsContext';
import { getLastSession } from '../utils/sessionStorage';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS, getSpeechLocale, t } from '../utils/i18n';
import { useVoiceActions } from '../hooks/useVoiceActions';
import { getEnabledGames } from '../config/appConfig';
import { GAME_LABELS } from '../types/session';
import { BrandMark, BrandSymbol } from '../components/BrandMark';
import { EXERCISE_THEME } from '../config/exerciseTheme';
import { GameIcon } from '../components/GameIcon';

const BASE_NAV_ITEMS = [
  { to: '/app', labelKey: 'nav.dashboard', end: true },
  { to: '/app/progress', labelKey: 'nav.progress', end: false },
  { to: '/app/settings', labelKey: 'nav.settings', end: false },
  { to: '/app/evidence', labelKey: 'nav.evidence', end: false },
  { to: '/help', labelKey: 'nav.help', end: false },
];

export function AppShell() {
  const navigate = useNavigate();
  const session = useSessionOptional();
  const { settings, updateSettings } = useAppSettings();
  const [nowTs, setNowTs] = useState(() => new Date().getTime());
  const speechLocale = getSpeechLocale(settings.language);
  const [voiceState, startVoice, stopVoice] = useVoiceActions(
    navigate,
    settings.voiceActionsEnabled,
    speechLocale,
  );
  const lastCompleted = session?.lastCompletedSummary;
  const clearLastCompleted = session?.clearLastCompleted;
  const last = getLastSession();
  const overdue = !last || (nowTs - last.endedAt > 1000 * 60 * 60 * 24);
  const currentHour = new Date(nowTs).getHours();
  const showReminder = settings.reminderEnabled && currentHour >= settings.reminderHour && overdue;
  let navItems = [...BASE_NAV_ITEMS];
  if (settings.therapistMode || settings.userRole !== 'patient') {
    navItems = [...navItems, { to: '/app/clinical', labelKey: 'nav.clinical', end: false }];
  }
  if (settings.userRole === 'admin') {
    navItems = [...navItems, { to: '/app/admin', labelKey: 'nav.admin', end: false }];
  }

  const location = useLocation();
  const games = getEnabledGames();
  const onGamePage = games.some((g) => location.pathname.startsWith(g.path));
  const [exercisesOpen, setExercisesOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const toggleExercises = () => {
    setExercisesOpen((open) => {
      if (!open && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setMenuPos({
          top: rect.bottom + 8,
          left: Math.min(rect.left, Math.max(8, window.innerWidth - 328)),
        });
      }
      return !open;
    });
  };

  useEffect(() => {
    if (!exercisesOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setExercisesOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setExercisesOpen(false); };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [exercisesOpen]);

  // Dropdown closes on outside click / Escape; menu links close it on click.

  useEffect(() => {
    const timer = setInterval(() => setNowTs(new Date().getTime()), 60_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-warm-50 text-warm-950 flex flex-col">
      {lastCompleted && clearLastCompleted && typeof lastCompleted.endedAt === 'number' && (
        <SessionCompleteScreen summary={lastCompleted} onClose={clearLastCompleted} />
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 bg-warm-50/85 backdrop-blur-md border-b border-warm-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 sm:h-[4.5rem] gap-4 sm:gap-6">
            {/* Logo → back to landing page */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0" title="NeuroRecover home">
              <BrandSymbol className="w-9 h-9 sm:hidden" />
              <BrandMark className="hidden sm:inline-flex" />
            </Link>

            {/* Nav */}
            <nav className="flex items-center gap-1 flex-1 overflow-x-auto scrollbar-hide" aria-label="Main">
              <NavLink
                to="/app"
                end
                className={({ isActive }) =>
                  `tap-target flex-shrink-0 inline-flex items-center rounded-full px-4 text-[0.95rem] font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-primary-900 text-white'
                      : 'text-warm-600 hover:text-primary-900 hover:bg-warm-100'
                  }`
                }
              >
                {t(settings.language, 'nav.dashboard')}
              </NavLink>

              {/* Exercises dropdown (menu is position:fixed so the nav's
                  horizontal scroll container cannot clip it) */}
              <div className="relative flex-shrink-0" ref={dropdownRef}>
                <button
                  ref={triggerRef}
                  type="button"
                  onClick={toggleExercises}
                  aria-expanded={exercisesOpen}
                  aria-haspopup="menu"
                  className={`tap-target inline-flex items-center gap-1.5 rounded-full px-4 text-[0.95rem] font-semibold whitespace-nowrap transition-colors ${
                    onGamePage
                      ? 'bg-primary-900 text-white'
                      : 'text-warm-600 hover:text-primary-900 hover:bg-warm-100'
                  }`}
                >
                  {t(settings.language, 'dash.exercises')}
                  <svg
                    className={`w-3.5 h-3.5 transition-transform ${exercisesOpen ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {exercisesOpen && menuPos && (
                  <div
                    role="menu"
                    style={{ top: menuPos.top, left: menuPos.left }}
                    className="fixed w-80 rounded-2xl border border-warm-200 bg-white shadow-elevated p-2 z-50 animate-scale-in"
                  >
                    {games.map((game) => (
                      <Link
                        key={game.id}
                        to={game.path}
                        role="menuitem"
                        onClick={() => setExercisesOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-warm-100 transition-colors group"
                      >
                        <span className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${EXERCISE_THEME[game.id].chip} ${EXERCISE_THEME[game.id].ink}`}>
                          <GameIcon game={game.id} className="w-5 h-5" />
                        </span>
                        <span>
                          <span className="block font-bold text-primary-900">
                            {GAME_LABELS[game.id]}
                          </span>
                          <span className="block text-sm text-warm-600 leading-snug">
                            {game.description}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {navItems.slice(1).map(({ to, labelKey, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `tap-target flex-shrink-0 inline-flex items-center rounded-full px-4 text-[0.95rem] font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-primary-900 text-white'
                        : 'text-warm-600 hover:text-primary-900 hover:bg-warm-100'
                    }`
                  }
                >
                  {t(settings.language, labelKey)}
                </NavLink>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              <label className="hidden md:flex items-center gap-2 text-sm text-warm-600">
                {t(settings.language, 'lang.label')}
                <select
                  className="border border-warm-200 rounded-lg px-2 py-1 bg-white text-warm-800"
                  value={settings.language}
                  onChange={(e) => updateSettings({ language: e.target.value })}
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>{opt.label}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className={`btn-ghost text-sm gap-1.5 ${voiceState.listening ? 'bg-accent-100 text-accent-700' : ''} disabled:opacity-40`}
                onClick={() => (voiceState.listening ? stopVoice() : startVoice())}
                title={voiceState.supported ? '' : t(settings.language, 'voice.unsupported')}
                disabled={!voiceState.supported || !settings.voiceActionsEnabled}
              >
                <svg viewBox="0 0 20 20" className={`w-4 h-4 ${voiceState.listening ? 'animate-pulse-soft' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <rect x="7" y="2.5" width="6" height="10" rx="3" />
                  <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" />
                </svg>
                <span className="sr-only sm:not-sr-only">
                  {voiceState.listening ? t(settings.language, 'voice.stop') : t(settings.language, 'voice.listen')}
                </span>
              </button>
              {/* Logo already links back to the landing page */}
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col">
        {showReminder && (
          <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
            <div className="rounded-2xl px-4 py-3 bg-signal-100 border border-signal-300">
              <p className="text-primary-900">
                {t(settings.language, 'reminder.daily')}
              </p>
            </div>
          </div>
        )}
        {voiceState.lastHeard && (
          <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-2">
            <p className="text-xs text-warm-400">
              {t(settings.language, 'voice.heard')}: "{voiceState.lastHeard}"
            </p>
          </div>
        )}
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-warm-200 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-warm-500">
            NeuroRecover supports rehabilitation and is not a medical device.{' '}
            <Link to="/help" className="font-semibold text-primary-700 underline underline-offset-2">Help and safety</Link>
            {' '}or call the Stroke Association Helpline on{' '}
            <a href="tel:03033033100" className="font-semibold text-primary-700 whitespace-nowrap">0303 3033 100</a>.
          </p>
        </div>
      </footer>
    </div>
  );
}
