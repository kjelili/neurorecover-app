import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useAppSettings } from '../context/AppSettingsContext';
import { t } from '../utils/i18n';

const FOUR = [1, 2, 3, 4];
const THREE = [1, 2, 3];

export function CarerGuide() {
  const { settings } = useAppSettings();
  const lang = settings.language;
  const tr = (key: string) => t(lang, `carer.${key}`);
  return (
    <div className="min-h-screen bg-warm-50 text-warm-950">
      <header className="px-5 sm:px-8">
        <nav className="flex items-center justify-between max-w-5xl mx-auto py-5" aria-label="Main">
          <Link to="/" aria-label="NeuroRecover home">
            <BrandMark />
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/help" className="hidden sm:inline font-semibold text-primary-800 hover:text-primary-600">{t(lang, 'footer.help')}</Link>
            <Link to="/app" className="btn-secondary !px-5 !py-2.5 text-[0.95rem]">{t(lang, 'landing.open')}</Link>
          </div>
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

          {/* Set-up: a real sequence before the session */}
          <section aria-labelledby="setup" className="rounded-[28px] bg-white border border-warm-200 p-7 sm:p-9 mb-6">
            <h2 id="setup" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-6">
              {tr('setupTitle')}
            </h2>
            <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FOUR.map((n) => (
                <li key={n}>
                  <span className="w-9 h-9 rounded-full border-2 border-primary-900 text-primary-900 font-bold flex items-center justify-center mb-3" aria-hidden>
                    {n}
                  </span>
                  <p className="font-bold text-primary-900 text-lg mb-1">{tr(`setup.${n}.t`)}</p>
                  <p className="text-warm-600 leading-relaxed">{tr(`setup.${n}.d`)}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="during" className="rounded-[28px] bg-primary-900 text-white p-7 sm:p-9 mb-6">
            <h2 id="during" className="font-display font-medium text-3xl leading-tight mb-6">
              {tr('duringTitle')}
            </h2>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
              {FOUR.map((n) => (
                <li key={n} className="border-l-2 border-signal-400 pl-4">
                  <p className="font-bold text-lg">{tr(`during.${n}.t`)}</p>
                  <p className="text-primary-200 leading-relaxed mt-0.5">
                    {tr(`during.${n}.d`)}
                    {n === 4 && (
                      <>
                        {' '}
                        <Link to="/help" className="text-signal-400 underline underline-offset-2">{tr('during.4.link')}</Link>
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <section aria-labelledby="talking" className="rounded-[28px] bg-white border border-warm-200 p-7 sm:p-9">
              <h2 id="talking" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-2">
                {tr('talkTitle')}
              </h2>
              <p className="text-warm-600 mb-5">
                {tr('talkIntro')}
              </p>
              <ul className="space-y-3">
                {FOUR.map((n) => (
                  <li key={n} className="flex gap-3 text-warm-800">
                    <span className="mt-2 w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" aria-hidden />
                    {tr(`talk.${n}`)}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="arm" className="rounded-[28px] bg-white border border-warm-200 p-7 sm:p-9">
              <h2 id="arm" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-2">
                {tr('armTitle')}
              </h2>
              <p className="text-warm-600 mb-5">
                {tr('armIntro')}
              </p>
              <ul className="space-y-3">
                {THREE.map((n) => (
                  <li key={n} className="flex gap-3 text-warm-800">
                    <span className="mt-2 w-2 h-2 rounded-full bg-accent-500 flex-shrink-0" aria-hidden />
                    {tr(`arm.${n}`)}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section aria-labelledby="you" className="rounded-[28px] bg-[#e4efe9] p-7 sm:p-9">
            <h2 id="you" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-2">
              {tr('youTitle')}
            </h2>
            <p className="text-warm-700 text-lg mb-6 max-w-2xl">
              {tr('youIntro')}
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white p-6">
                <p className="font-bold text-lg text-primary-900 mb-1">{tr('carersUk')}</p>
                <p className="text-warm-600 mb-3">{tr('carersUkDesc')}</p>
                <a href="tel:08088087777" className="font-display text-2xl text-primary-800 hover:underline">0808 808 7777</a>
              </div>
              <div className="rounded-2xl bg-white p-6">
                <p className="font-bold text-lg text-primary-900 mb-1">{t(lang, 'help.saHelpline')}</p>
                <p className="text-warm-600 mb-3">{tr('saDesc')}</p>
                <a href="tel:03033033100" className="font-display text-2xl text-primary-800 hover:underline">0303 3033 100</a>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-warm-200 px-5 sm:px-8 py-7">
        <p className="max-w-5xl mx-auto text-sm text-warm-600">
          {tr('footer')}
        </p>
      </footer>
    </div>
  );
}
