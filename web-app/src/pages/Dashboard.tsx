import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getLastSession, getRecentSessions, getSessionsThisWeek, getCurrentStreak, getTotalMinutes } from '../utils/sessionStorage';
import { getEnabledGames } from '../config/appConfig';
import type { StoredSession } from '../types/session';
import { GAME_LABELS } from '../types/session';
import { computeQualityScore, getRecoveryRecommendations, getRiskAlerts } from '../utils/recoveryInsights';
import { useAppSettings } from '../context/AppSettingsContext';
import { getActiveProfile } from '../utils/patientProfiles';
import { t } from '../utils/i18n';
import { GameIcon } from '../components/GameIcon';
import { EXERCISE_THEME } from '../config/exerciseTheme';

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function Dashboard() {
  const { settings } = useAppSettings();
  const activeProfile = getActiveProfile();
  const [nowTs, setNowTs] = useState(() => new Date().getTime());
  const games = getEnabledGames();
  const sessionsThisWeek = getSessionsThisWeek();
  const streak = getCurrentStreak();
  const totalMinutes = getTotalMinutes();
  const weeklyGoal = settings.weeklyGoalSessions;

  useEffect(() => {
    const timer = setInterval(() => setNowTs(new Date().getTime()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const lastSession: StoredSession | null = getLastSession();
  const recentSessions: StoredSession[] = getRecentSessions(10);
  const totalSessions = getRecentSessions(200).length;
  const averageQuality = recentSessions.length
    ? Math.round(recentSessions.reduce((sum, s) => sum + (s.metrics.qualityScore ?? computeQualityScore(s.metrics)), 0) / recentSessions.length)
    : 0;
  const recommendations = getRecoveryRecommendations(recentSessions);
  const riskAlerts = getRiskAlerts(recentSessions, weeklyGoal, sessionsThisWeek.length);
  const lastSessionDaysAgo = lastSession
    ? Math.floor((nowTs - lastSession.endedAt) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display font-medium text-4xl sm:text-5xl text-primary-900 tracking-[-0.015em] leading-[1.05] mb-2">
            {new Date().getHours() < 12
              ? t(settings.language, 'dash.greetingMorning')
              : new Date().getHours() < 18
                ? t(settings.language, 'dash.greetingAfternoon')
                : t(settings.language, 'dash.greetingEvening')}
            {settings.displayName ? `, ${settings.displayName}` : ''}
          </h1>
          <p className="text-lg text-warm-600">
            {totalSessions === 0
              ? t(settings.language, 'dash.startFirst')
              : t(settings.language, 'dash.completed', { count: totalSessions })}
          </p>
          <p className="text-sm text-warm-500 mt-1">
            {t(settings.language, 'common.activeProfile')}: <span className="font-semibold text-primary-700">{activeProfile.name}</span>
            <span className="mx-2 text-warm-300" aria-hidden>|</span>
            {t(settings.language, 'hand.label')}:{' '}
            <Link to="/app/settings" className="font-semibold text-primary-700 underline decoration-primary-200 underline-offset-2 hover:decoration-primary-700">
              {settings.affectedHand === 'unsure' ? t(settings.language, 'hand.setIt') : t(settings.language, `hand.opt.${settings.affectedHand}`)}
            </Link>
          </p>
        </div>

        <p className="-mt-5 mb-8 text-warm-600">
          {t(settings.language, 'dash.carerPrompt')}{' '}
          <Link to="/carers" className="font-semibold text-primary-700 underline underline-offset-2">{t(settings.language, 'dash.carerLink')}</Link>
        </p>

        {lastSessionDaysAgo != null && lastSessionDaysAgo >= 2 && (
          <div className="rounded-2xl px-5 py-4 mb-6 bg-signal-100 border border-signal-300">
            <p className="text-primary-900">
              It has been {lastSessionDaysAgo} days since your last session. A short 2-minute session today helps keep your progress going.
            </p>
          </div>
        )}

        {/* Stats panel */}
        <section aria-label="Your week" className="rounded-[24px] bg-primary-900 text-white mb-10 overflow-hidden">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-primary-800">
            <div className="bg-primary-900 p-5 sm:p-6">
              <p className="text-primary-300 text-sm mb-1">{t(settings.language, 'dash.thisWeek')}</p>
              <p className="flex items-baseline gap-1.5">
                <span className={`font-sans font-bold text-4xl tabular-nums ${sessionsThisWeek.length >= weeklyGoal ? 'text-putty-green' : 'text-white'}`}>
                  {sessionsThisWeek.length}
                </span>
                <span className="text-primary-300">of {weeklyGoal}</span>
              </p>
              <div className="mt-3 h-2 rounded-full bg-primary-800 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={weeklyGoal} aria-valuenow={sessionsThisWeek.length} aria-label="Weekly goal">
                <div className="h-full rounded-full bg-signal-400 transition-[width] duration-500" style={{ width: `${Math.min(100, (sessionsThisWeek.length / Math.max(1, weeklyGoal)) * 100)}%` }} />
              </div>
              {sessionsThisWeek.length >= weeklyGoal && (
                <p className="text-putty-green text-sm font-semibold mt-2">{t(settings.language, 'dash.weeklyReached')}</p>
              )}
            </div>
            <div className="bg-primary-900 p-5 sm:p-6">
              <p className="text-primary-300 text-sm mb-1">{t(settings.language, 'dash.streak')}</p>
              <p className="flex items-baseline gap-1.5">
                <span className="font-sans font-bold text-4xl tabular-nums">{streak}</span>
                <span className="text-primary-300">day{streak !== 1 ? 's' : ''}</span>
              </p>
            </div>
            <div className="bg-primary-900 p-5 sm:p-6">
              <p className="text-primary-300 text-sm mb-1">{t(settings.language, 'dash.totalTime')}</p>
              <p className="flex items-baseline gap-1.5">
                <span className="font-sans font-bold text-4xl tabular-nums">{Math.round(totalMinutes)}</span>
                <span className="text-primary-300">min</span>
              </p>
            </div>
            <div className="bg-primary-900 p-5 sm:p-6">
              <p className="text-primary-300 text-sm mb-1">
                {recentSessions.length > 0 ? t(settings.language, 'dash.recoveryQuality') : t(settings.language, 'dash.sessions')}
              </p>
              {recentSessions.length > 0 ? (
                <>
                  <p className="flex items-baseline gap-1.5">
                    <span className="font-sans font-bold text-4xl tabular-nums text-signal-400">{averageQuality}</span>
                    <span className="text-primary-300">/ 100</span>
                  </p>
                  <p className="text-sm text-primary-200 mt-1">
                    {averageQuality >= 70 ? 'Strong trend' : averageQuality >= 45 ? 'Building' : 'Needs consistency'} · last {recentSessions.length}
                  </p>
                </>
              ) : (
                <span className="font-sans font-bold text-4xl tabular-nums">{totalSessions}</span>
              )}
            </div>
          </div>
        </section>

        {/* Exercises grid */}
        <section className="mb-10">
          <h2 className="font-display font-semibold text-2xl text-primary-900 tracking-tight mb-4">{t(settings.language, 'dash.exercises')}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {games.map((game, i) => {
              const theme = EXERCISE_THEME[game.id];
              return (
                <Link
                  key={game.id}
                  to={game.path}
                  className={`group relative rounded-[22px] p-6 border border-transparent hover:border-primary-900/15 hover:shadow-card transition-[box-shadow,border-color] ${theme.tile} ${i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'} ${games.length % 2 === 1 && i === games.length - 1 ? 'sm:col-span-2' : ''}`}
                >
                  <div className="flex items-start justify-between mb-5">
                    <span className={`w-14 h-14 rounded-[18px] flex items-center justify-center ${theme.chip} ${theme.ink} transition-transform duration-200 group-hover:-rotate-6`}>
                      <GameIcon game={game.id} className="w-7 h-7" strokeWidth={2} />
                    </span>
                    <span className="text-sm font-semibold text-primary-800 bg-white/70 rounded-full px-2.5 py-0.5">{t(settings.language, `trains.${game.id}`)}</span>
                  </div>
                  <h3 className="font-display font-semibold text-xl text-primary-900 mb-1">{game.label}</h3>
                  <p className="text-warm-700 leading-relaxed">{game.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-primary-900">
                    {t(settings.language, 'dash.start')}
                    <svg viewBox="0 0 20 20" className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M4 10h11M11 5l5 5-5 5" />
                    </svg>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Last session */}
        {lastSession && typeof lastSession.endedAt === 'number' && (
          <div className="mb-8">
            <h2 className="font-display font-semibold text-2xl text-primary-900 tracking-tight mb-4">{t(settings.language, 'dash.lastSession')}</h2>
            <div className="card p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${EXERCISE_THEME[lastSession.game].chip} ${EXERCISE_THEME[lastSession.game].ink}`}>
                  <GameIcon game={lastSession.game} className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-warm-800">{GAME_LABELS[lastSession.game]}</p>
                  <p className="text-warm-400 text-sm">
                    {Math.floor(lastSession.durationSeconds / 60)}m {lastSession.durationSeconds % 60}s
                    {lastSession.metrics.score != null && ` · Score: ${lastSession.metrics.score}`}
                  </p>
                </div>
              </div>
              <span className="text-warm-400 text-xs">{formatDate(lastSession.endedAt)}</span>
            </div>
          </div>
        )}

        {/* Recent sessions */}
        {recentSessions.length > 1 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-2xl text-primary-900 tracking-tight">{t(settings.language, 'dash.recentActivity')}</h2>
              <Link to="/app/progress" className="text-sm text-primary-600 font-medium hover:text-primary-700">
                {t(settings.language, 'dash.viewAll')}
              </Link>
            </div>
            <div className="card overflow-hidden">
              {recentSessions.filter(s => s != null && typeof s.endedAt === 'number').slice(0, 5).map((s, i) => (
                <div key={s.id} className={`flex items-center justify-between px-5 py-3 ${i > 0 ? 'border-t border-warm-100' : ''}`}>
                  <div className="flex items-center gap-3">
                    <span className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${EXERCISE_THEME[s.game].chip} ${EXERCISE_THEME[s.game].ink}`}>
                      <GameIcon game={s.game} className="w-4 h-4" />
                    </span>
                    <span className="text-warm-800 font-semibold">{GAME_LABELS[s.game]}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-warm-500 text-sm">
                      {s.metrics.score != null ? `${s.metrics.score} pts` : `${Math.floor(s.durationSeconds / 60)}m`}
                    </span>
                    <span className="text-warm-400 text-xs">{formatDate(s.endedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tip */}
        <div className="rounded-2xl p-5 bg-white border border-warm-200 mb-8">
          <div className="flex gap-3">
            <svg viewBox="0 0 24 24" className="w-6 h-6 flex-shrink-0 text-signal-600" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z" />
            </svg>
            <p className="text-warm-800">
              <strong>Tip:</strong> For best results, position your hand in view of the camera with good lighting. 
              You can also tap or click to play if the camera is unavailable.
            </p>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-display font-semibold text-xl text-primary-900 tracking-tight mb-3">{t(settings.language, 'dash.recommendedNext')}</h2>
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div key={rec.title} className="border border-warm-200 rounded-xl p-3 bg-white">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-semibold text-warm-800">{rec.title}</p>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    rec.priority === 'high'
                      ? 'bg-red-100 text-red-700'
                      : rec.priority === 'medium'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-green-100 text-green-700'
                  }`}
                  >
                    {rec.priority.charAt(0).toUpperCase() + rec.priority.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-warm-500">{rec.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 mt-8">
          <h2 className="font-display font-semibold text-xl text-primary-900 tracking-tight mb-3">{t(settings.language, 'dash.riskAlerts')}</h2>
          <div className="space-y-3">
            {riskAlerts.map((alert) => (
              <div key={alert.id} className="border border-warm-200 rounded-xl p-3 bg-white">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-semibold text-warm-800">{alert.title}</p>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    alert.severity === 'high'
                      ? 'bg-red-100 text-red-700'
                      : alert.severity === 'medium'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-green-100 text-green-700'
                  }`}
                  >
                    {alert.severity.charAt(0).toUpperCase() + alert.severity.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-warm-500">{alert.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
