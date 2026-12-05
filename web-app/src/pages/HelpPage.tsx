import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useAppSettings } from '../context/AppSettingsContext';
import { t } from '../utils/i18n';

const FAST = ['face', 'arms', 'speech', 'time'] as const;
const STOP_KEYS = [1, 2, 3, 4];
const ARM_KEYS = [1, 2, 3, 4];

function Bullet({ tone = 'ink' }: { tone?: 'ink' | 'red' }) {
  return (
    <span
      className={`mt-2 w-2 h-2 rounded-full flex-shrink-0 ${tone === 'red' ? 'bg-accent-500' : 'bg-primary-500'}`}
      aria-hidden
    />
  );
}

export function HelpPage() {
  const { settings } = useAppSettings();
  const lang = settings.language;
  const tr = (key: string) => t(lang, `help.${key}`);
  return (
    <div className="min-h-screen bg-warm-50 text-warm-950">
      <header className="px-5 sm:px-8">
        <nav className="flex items-center justify-between max-w-5xl mx-auto py-5" aria-label="Main">
          <Link to="/" aria-label="NeuroRecover home">
            <BrandMark />
          </Link>
          <Link to="/app" className="btn-secondary !px-5 !py-2.5 text-[0.95rem]">{t(lang, 'landing.open')}</Link>
        </nav>
      </header>

      <main className="px-5 sm:px-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-display font-medium text-[2.4rem] sm:text-5xl text-primary-900 tracking-[-0.015em] leading-[1.08] mt-4 mb-3">
            {tr('title')}
          </h1>
          <p className="text-lg text-warm-600 max-w-2xl mb-10">
            {tr('intro')}
          </p>

          {/* Emergency */}
          <section aria-labelledby="fast" className="rounded-[28px] bg-accent-600 text-white p-7 sm:p-10 mb-6">
            <h2 id="fast" className="font-display font-medium text-3xl sm:text-4xl leading-tight mb-2">
              {tr('fastTitle')}
            </h2>
            <p className="text-accent-100 text-lg mb-7 max-w-2xl">
              {tr('fastIntro')}
            </p>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
              {FAST.map((k) => (
                <li key={k} className="rounded-2xl bg-white/10 p-5">
                  <p className="flex items-baseline gap-2 mb-1">
                    {lang === 'en' && (
                      <span className="font-display text-4xl font-semibold leading-none" aria-hidden>{k.charAt(0).toUpperCase()}</span>
                    )}
                    <span className="font-bold text-lg">{tr(`fast.${k}`)}</span>
                  </p>
                  <p className="text-white/90 leading-snug">{tr(`fast.${k}Desc`)}</p>
                </li>
              ))}
            </ul>
            <a
              href="tel:999"
              className="tap-target inline-flex items-center gap-2 rounded-full bg-white text-accent-700 font-bold text-lg px-7 py-3 hover:bg-accent-50 transition-colors"
            >
              <svg viewBox="0 0 20 20" className="w-5 h-5" fill="currentColor" aria-hidden>
                <path d="M6.6 2.6a1.5 1.5 0 0 0-2 .1L3.2 4.1c-.9.9-1.1 2.3-.5 3.4a19 19 0 0 0 9.8 9.8c1.1.6 2.5.4 3.4-.5l1.4-1.4a1.5 1.5 0 0 0 .1-2l-2-2.5a1.5 1.5 0 0 0-1.9-.4l-1.8.9a11.5 11.5 0 0 1-4.6-4.6l.9-1.8a1.5 1.5 0 0 0-.4-1.9L6.6 2.6Z" />
              </svg>
              {tr('call999')}
            </a>
          </section>

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            {/* Stop the session */}
            <section aria-labelledby="stop" className="rounded-[28px] bg-white border border-warm-200 p-7 sm:p-9">
              <h2 id="stop" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-2">
                {tr('stopTitle')}
              </h2>
              <p className="text-warm-600 mb-5">
                {tr('stopIntro')}
              </p>
              <ul className="space-y-3">
                {STOP_KEYS.map((n) => (
                  <li key={n} className="flex gap-3 text-warm-800"><Bullet tone="red" />{tr(`stop.${n}`)}</li>
                ))}
              </ul>
            </section>

            {/* Arm care */}
            <section aria-labelledby="arm" className="rounded-[28px] bg-white border border-warm-200 p-7 sm:p-9">
              <h2 id="arm" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-2">
                {tr('armTitle')}
              </h2>
              <p className="text-warm-600 mb-5">
                {tr('armIntro')}
              </p>
              <ul className="space-y-3">
                {ARM_KEYS.map((n) => (
                  <li key={n} className="flex gap-3 text-warm-800"><Bullet />{tr(`arm.${n}`)}</li>
                ))}
              </ul>
            </section>
          </div>

          <Link
            to="/carers"
            className="group flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-white border border-warm-200 px-7 py-6 sm:px-9 mb-6 hover:border-primary-300 transition-colors"
          >
            <span>
              <span className="block font-display font-medium text-2xl text-primary-900">{tr('carerTitle')}</span>
              <span className="block text-warm-600">{tr('carerDesc')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-primary-900">
              {t(lang, 'nav.carers')}
              <svg viewBox="0 0 20 20" className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 10h11M11 5l5 5-5 5" />
              </svg>
            </span>
          </Link>

          {/* Support */}
          <section aria-labelledby="support" className="rounded-[28px] bg-primary-900 text-white p-7 sm:p-10">
            <h2 id="support" className="font-display font-medium text-3xl sm:text-4xl leading-tight mb-2">
              {tr('supportTitle')}
            </h2>
            <p className="text-primary-200 text-lg mb-8 max-w-2xl">
              {tr('supportIntro')}
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-primary-800/60 p-6">
                <p className="font-bold text-lg mb-1">{tr('saHelpline')}</p>
                <p className="text-primary-200 mb-4">{tr('saHelplineDesc')}</p>
                <a href="tel:03033033100" className="block font-display text-2xl text-signal-400 hover:underline mb-1">0303 3033 100</a>
                <a href="mailto:helpline@stroke.org.uk" className="text-primary-100 underline underline-offset-2">helpline@stroke.org.uk</a>
              </div>
              <div className="rounded-2xl bg-primary-800/60 p-6">
                <p className="font-bold text-lg mb-1">{tr('saSite')}</p>
                <p className="text-primary-200 mb-4">{tr('saSiteDesc')}</p>
                <a href="https://www.stroke.org.uk" target="_blank" rel="noopener noreferrer" className="font-semibold text-signal-400 hover:underline">
                  stroke.org.uk
                </a>
              </div>
              <div className="rounded-2xl bg-primary-800/60 p-6">
                <p className="font-bold text-lg mb-1">NHS 111</p>
                <p className="text-primary-200 mb-4">{tr('nhs111Desc')}</p>
                <a href="tel:111" className="block font-display text-2xl text-signal-400 hover:underline">111</a>
              </div>
            </div>
            <p className="text-primary-300 text-sm mt-6">
              {tr('ukOnly')}
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-warm-200 px-5 sm:px-8 py-7">
        <p className="max-w-5xl mx-auto text-sm text-warm-600">
          {t(lang, 'common.notMedical')}
        </p>
      </footer>
    </div>
  );
}
