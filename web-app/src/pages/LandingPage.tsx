import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppSettings } from '../context/AppSettingsContext';
import { t } from '../utils/i18n';
import { GameIcon } from '../components/GameIcon';
import { BrandMark } from '../components/BrandMark';
import { EXERCISE_THEME } from '../config/exerciseTheme';
import type { GameType } from '../types/session';

/* ------------------------------------------------------------------ */
/* Hand model: 21 landmarks, interpolated between a fist and open palm */
/* ------------------------------------------------------------------ */

type Pt = [number, number];

// Open palm (wrist, then four joints per digit), in a 300x300 box.
const OPEN: Pt[][] = [
  [[150, 282], [112, 236], [86, 206], [66, 180], [52, 158]], // thumb
  [[150, 282], [134, 208], [128, 152], [125, 108], [123, 72]], // index
  [[150, 282], [153, 202], [154, 142], [154, 98], [154, 62]], // middle
  [[150, 282], [172, 208], [180, 152], [185, 110], [188, 78]], // ring
  [[150, 282], [192, 220], [206, 178], [217, 142], [226, 112]], // pinky
];

// Closed fist: fingers fold back over the knuckles, thumb wraps across.
const FIST: Pt[][] = OPEN.map((chain, i) => {
  if (i === 0) return [[150, 282], [116, 238], [104, 216], [118, 202], [138, 206]];
  const mcp = chain[1];
  const scale = [0, 1, 0.5, 0.16, -0.14];
  return chain.map((p, k) => {
    if (k < 2) return p;
    const x = mcp[0] + (p[0] - mcp[0]) * scale[k];
    const y = mcp[1] + (p[1] - mcp[1]) * scale[k];
    return [x + (150 - x) * (k === 4 ? 0.18 : 0.06), y] as Pt;
  });
});

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function pose(t: number): Pt[][] {
  return OPEN.map((chain, i) => chain.map((p, k) => [lerp(FIST[i][k][0], p[0], t), lerp(FIST[i][k][1], p[1], t)] as Pt));
}

function chainPath(chain: Pt[]) {
  return chain.map((p, j) => `${j === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
}

function HandSkeleton({ openness }: { openness: number }) {
  const chains = pose(openness);
  const palm = [chains[1][1], chains[2][1], chains[3][1], chains[4][1]];
  return (
    <svg viewBox="34 46 232 244" className="w-full h-full" role="img" aria-label={`Hand skeleton, ${Math.round(openness * 100)} percent open`}>
      {/* target: full extension */}
      <g stroke="#82b4c5" strokeWidth="1.5" strokeDasharray="3 5" fill="none" opacity="0.45">
        {OPEN.map((c, i) => <path key={i} d={chainPath(c)} />)}
      </g>
      {/* live skeleton */}
      <g stroke="#d9e9ee" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {chains.map((c, i) => <path key={i} d={chainPath(c)} />)}
        <path d={chainPath(palm)} />
      </g>
      {chains.map((c, i) =>
        c.map((p, j) => {
          if (i > 0 && j === 0) return null; // wrist drawn once
          const tip = j === c.length - 1;
          return (
            <circle
              key={`${i}-${j}`}
              cx={p[0]}
              cy={p[1]}
              r={tip ? 6.5 : j === 0 ? 6 : 4}
              fill={tip ? '#ffcb47' : '#0e2433'}
              stroke={tip ? '#ffcb47' : '#d9e9ee'}
              strokeWidth="2.5"
            />
          );
        }),
      )}
    </svg>
  );
}

function usePrefersReducedMotion() {
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  return reduced || (typeof document !== 'undefined' && document.body.classList.contains('a11y-reduced-motion'));
}

function TrackingViewport() {
  const reduced = usePrefersReducedMotion();
  const [openness, setOpenness] = useState(reduced ? 0.82 : 0);
  const touched = useRef(false);

  // The one orchestrated moment on the page: the hand opens from a fist.
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const delay = 500;
    const duration = 2400;
    const start = performance.now();
    const tick = (now: number) => {
      if (touched.current) return;
      const x = Math.min(1, Math.max(0, (now - start - delay) / duration));
      const eased = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      setOpenness(eased * 0.82);
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const extension = Math.round(lerp(18, 80, openness));
  const pct = Math.round(openness * 100);

  return (
    <div className="relative rounded-[28px] bg-primary-900 text-white shadow-elevated overflow-hidden">
      {/* status bar */}
      <div className="flex items-center justify-between px-5 pt-4 text-sm">
        <span className="inline-flex items-center gap-2 text-primary-100">
          <span className="w-2 h-2 rounded-full bg-putty-green" aria-hidden />
          Tracking right hand
        </span>
        <span className="text-primary-300 tabular-nums">21 points</span>
      </div>

      {/* camera field */}
      <div className="relative mx-5 mt-3 aspect-[5/4] rounded-2xl bg-[radial-gradient(circle_at_50%_40%,#174b5e_0%,#0e2433_70%)] overflow-hidden">
        {!reduced && (
          <div className="nr-scanline pointer-events-none absolute inset-x-0 h-1/3 bg-gradient-to-b from-transparent via-primary-300/10 to-transparent" aria-hidden />
        )}
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden>
          <g stroke="#82b4c5" strokeWidth="0.8" strokeLinecap="round" fill="none" opacity="0.7">
            <path d="M6 16V8a2 2 0 0 1 2-2h8M84 6h8a2 2 0 0 1 2 2v8M94 84v8a2 2 0 0 1-2 2h-8M16 94H8a2 2 0 0 1-2-2v-8" />
          </g>
        </svg>
        <div className="absolute inset-y-[5%] inset-x-[16%]">
          <HandSkeleton openness={openness} />
        </div>
      </div>

      {/* readouts */}
      <dl className="grid grid-cols-2 gap-px bg-primary-800 mt-4 border-t border-primary-800">
        <div className="bg-primary-900 px-5 py-3">
          <dt className="text-sm text-primary-300">Finger extension</dt>
          <dd className="font-sans font-bold text-3xl tabular-nums mt-0.5">{extension}°</dd>
        </div>
        <div className="bg-primary-900 px-5 py-3">
          <dt className="text-sm text-primary-300">Hand openness</dt>
          <dd className="font-sans font-bold text-3xl tabular-nums mt-0.5 text-signal-400">{pct}%</dd>
        </div>
      </dl>

      {/* user control */}
      <label className="block px-5 pb-4 pt-1">
        <span className="flex justify-between text-sm text-primary-200 mb-2">
          <span>Drag to open and close the hand</span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={pct}
          onChange={(e) => {
            touched.current = true;
            setOpenness(Number(e.target.value) / 100);
          }}
          className="nr-range w-full"
          aria-label="Hand openness"
        />
      </label>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const EXERCISES: Array<{ game: GameType; title: string; path: string; desc: string }> = [
  {
    game: 'piano',
    title: 'Virtual Piano',
    path: '/app/piano',
    desc: 'Each finger plays its own key. Guided tunes ask for one finger at a time and time how quickly you respond.',
  },
  {
    game: 'bubbles',
    title: 'Bubble Pop',
    path: '/app/bubbles',
    desc: 'Reach out and pinch to pop. Bubbles slow down or speed up to match how you are moving today.',
  },
  {
    game: 'grab-cup',
    title: 'Cup Grasp',
    path: '/app/grab-cup',
    desc: 'Close your hand and hold to lift the cup. Trains the grip you use for a mug, a rail or a door handle.',
  },
  {
    game: 'pour',
    title: 'Pour & Steady',
    path: '/app/pour',
    desc: 'Turn your forearm to tip a teapot and fill each cup without spilling. Measures rotation in degrees.',
  },
  {
    game: 'mirror',
    title: 'Mirror Match',
    path: '/app/mirror',
    desc: 'Move your stronger hand and watch its reflection, your recovering hand, reach each target.',
  },
];

const STEPS: Array<[string, string]> = [
  ['Allow your camera', 'Hold your hand up in good light. The video is analysed on your device and never recorded or uploaded.'],
  ['Play for two to five minutes', 'The game eases off when a movement is hard and steps up as it gets easier, so every session is the right challenge.'],
  ['See what changed', 'Each session adds to your charts, so you can see gains in movement that are hard to notice day to day.'],
];

const METRICS: Array<[string, string]> = [
  ['Range of motion', 'How far each finger straightens, measured frame by frame.'],
  ['Smoothness', 'How fluid a movement is, from analysis of jerk in the motion path.'],
  ['Tremor', 'Small, rapid oscillations picked up at the wrist.'],
  ['Reaction time', 'The gap between a cue on screen and your finger moving.'],
  ['Forearm rotation', 'Turning palm-up and palm-down, in degrees.'],
];

// Example data for the chart: finger extension over eight weeks.
const EXAMPLE_ROM = [34, 37, 36, 42, 47, 46, 53, 58, 57, 63, 66, 71];

function ExampleChart() {
  const w = 520;
  const h = 220;
  const pad = { l: 36, r: 12, t: 12, b: 28 };
  const min = 20;
  const max = 80;
  const x = (i: number) => pad.l + (i / (EXAMPLE_ROM.length - 1)) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (h - pad.t - pad.b);
  const line = EXAMPLE_ROM.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
  const area = `${line} L${x(EXAMPLE_ROM.length - 1)} ${h - pad.b} L${x(0)} ${h - pad.b} Z`;
  return (
    <figure>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" role="img" aria-label="Example chart: finger extension rises from 34 to 71 degrees over twelve sessions">
        <defs>
          <linearGradient id="romFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffcb47" stopOpacity="0.35" />
            <stop offset="1" stopColor="#ffcb47" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[20, 40, 60, 80].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="#174b5e" strokeWidth="1" />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="#82b4c5">{v}°</text>
          </g>
        ))}
        <text x={pad.l} y={h - 6} fontSize="12" fill="#82b4c5">Session 1</text>
        <text x={w - pad.r} y={h - 6} fontSize="12" fill="#82b4c5" textAnchor="end">Session 12</text>
        <path d={area} fill="url(#romFill)" />
        <path d={line} fill="none" stroke="#ffcb47" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(EXAMPLE_ROM.length - 1)} cy={y(EXAMPLE_ROM[EXAMPLE_ROM.length - 1])} r="6" fill="#ffcb47" stroke="#0e2433" strokeWidth="3" />
      </svg>
      <figcaption className="text-sm text-primary-300 mt-3">
        Example data. Finger extension across twelve sessions, as it appears on your Progress page.
      </figcaption>
    </figure>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="w-5 h-5 flex-shrink-0 text-putty-green" aria-hidden>
      <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.18" />
      <path d="m6 10.2 2.6 2.6L14 7.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function LandingPage() {
  const { settings } = useAppSettings();
  const lang = settings.language;

  return (
    <div className="min-h-screen bg-warm-50 text-warm-950 overflow-x-hidden">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn-primary">
        Skip to content
      </a>

      {/* Header */}
      <header className="px-5 sm:px-8">
        <nav className="flex items-center justify-between max-w-6xl mx-auto py-5" aria-label="Main">
          <Link to="/" aria-label="NeuroRecover home">
            <BrandMark />
          </Link>
          <div className="flex items-center gap-1 sm:gap-6">
            <a href="#exercises" className="hidden sm:inline font-semibold text-primary-800 hover:text-primary-600">Exercises</a>
            <a href="#how-it-works" className="hidden sm:inline font-semibold text-primary-800 hover:text-primary-600">How it works</a>
            <a href="#therapists" className="hidden lg:inline font-semibold text-primary-800 hover:text-primary-600">For therapists</a>
            <Link to="/help" className="hidden md:inline font-semibold text-primary-800 hover:text-primary-600">Help</Link>
            <Link to="/app" className="btn-primary !px-5 !py-2.5 text-[0.95rem]">
              {t(lang, 'landing.open')}
            </Link>
          </div>
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="px-5 sm:px-8 pt-4 pb-12 sm:pt-8 lg:pb-14">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-20 items-center">
            <div>
              <h1 className="font-display font-medium text-primary-900 tracking-[-0.02em] leading-[1.04] text-[2.9rem] sm:text-6xl lg:text-[4.4rem] mb-6">
                Watch your hand <br className="hidden sm:block" />
                come back.
              </h1>
              <p className="text-lg sm:text-[1.2rem] text-warm-700 leading-relaxed max-w-[31rem] mb-9">
                NeuroRecover turns hand therapy after a stroke into five short games. Your camera
                tracks 21 points on your hand and measures the progress you can't always feel.
              </p>
              <div className="flex flex-wrap gap-3 mb-9">
                <Link to="/app" className="btn-primary !px-7 !py-3.5">
                  {t(lang, 'landing.cta1')}
                </Link>
                <a href="#exercises" className="btn-secondary !px-7 !py-3.5">
                  See the exercises
                </a>
              </div>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] text-warm-600">
                <li className="flex items-center gap-2"><Check />No wearables</li>
                <li className="flex items-center gap-2"><Check />No account</li>
                <li className="flex items-center gap-2"><Check />Data stays on your device</li>
              </ul>
              <dl className="mt-10 pt-8 border-t border-warm-200 grid grid-cols-3 gap-4 max-w-[31rem]">
                {[
                  ['5', 'exercises'],
                  ['21', 'points tracked per hand'],
                  ['2 to 5', 'minutes a session'],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="sr-only">{label}</dt>
                    <dd className="font-display font-medium text-3xl sm:text-4xl text-primary-900 leading-none">{value}</dd>
                    <dd className="text-sm text-warm-600 mt-2 leading-snug">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="w-full max-w-[26rem] mx-auto lg:max-w-none">
              <TrackingViewport />
            </div>
          </div>
        </section>

        {/* Who it's for */}
        <section aria-labelledby="who" className="px-5 sm:px-8 pb-16 sm:pb-20">
          <div className="max-w-6xl mx-auto border-t border-warm-200 pt-12 sm:pt-14 grid lg:grid-cols-[1fr_1.5fr] gap-10 lg:gap-16">
            <div>
              <h2 id="who" className="font-display font-medium text-[2.1rem] sm:text-[2.6rem] text-primary-900 tracking-[-0.015em] leading-[1.1] mb-4">
                Made for hands that are still recovering
              </h2>
              <p className="text-lg text-warm-700 leading-relaxed">
                Recovery is usually fastest in the first few months after a stroke, but many people
                keep improving for months or years. Practising between therapy sessions helps.
              </p>
              <p className="text-sm text-warm-500 mt-3">
                Source:{' '}
                <a href="https://www.stroke.org.uk/stroke/effects/physical" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary-800">
                  Stroke Association
                </a>
              </p>
            </div>
            <div>
              <ul className="grid sm:grid-cols-3 gap-6 mb-8">
                {[
                  ['Weak hand or arm', "Fingers or wrist don't move as far, or as strongly, as before."],
                  ['Stiff or tight fingers', 'Muscles that pull the hand closed and make it hard to open.'],
                  ['Clumsy or shaky movement', 'Trouble with fine control, coordination or a tremor.'],
                ].map(([title, desc]) => (
                  <li key={title} className="border-t-2 border-primary-900 pt-4">
                    <p className="font-bold text-primary-900 text-lg mb-1">{title}</p>
                    <p className="text-warm-600 leading-relaxed">{desc}</p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl bg-signal-100 border border-signal-300 px-5 py-4">
                <svg viewBox="0 0 24 24" className="w-7 h-7 flex-shrink-0 text-signal-600" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 3 2.5 19.5h19L12 3Z" />
                  <path d="M12 10v4.5M12 17.2v.1" />
                </svg>
                <p className="text-primary-900 flex-1">
                  <strong>Before you start,</strong> check with your therapist that these exercises suit
                  you. Stop if it hurts, and never pull your affected arm.
                </p>
                <Link to="/help" className="font-bold text-primary-900 underline underline-offset-4 whitespace-nowrap">
                  Help and safety
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Exercises */}
        <section id="exercises" className="px-5 sm:px-8 py-16 sm:py-20 bg-white scroll-mt-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 lg:gap-16 items-end mb-10">
              <h2 className="font-display font-medium text-[2.1rem] sm:text-[2.75rem] text-primary-900 tracking-[-0.015em] leading-[1.1]">
                Five exercises, each built around a movement you use every day.
              </h2>
              <p className="text-lg text-warm-600 lg:pb-1">
                Pick any game from your dashboard. Each has its own colour, so you can find your
                favourite at a glance.
              </p>
            </div>

            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {EXERCISES.map((ex) => {
                const theme = EXERCISE_THEME[ex.game];
                return (
                  <li key={ex.game}>
                    <Link
                      to={ex.path}
                      className="group h-full flex flex-col rounded-[22px] border border-warm-200 bg-warm-50/60 p-6 hover:border-primary-300 hover:bg-white hover:shadow-card transition-[box-shadow,border-color,background-color]"
                    >
                      <div className="flex items-center gap-4 mb-4">
                        <span className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${theme.chip} ${theme.ink}`}>
                          <GameIcon game={ex.game} className="w-6 h-6" strokeWidth={2} />
                        </span>
                        <span>
                          <span className="block font-sans font-bold text-lg text-primary-900 leading-tight">{ex.title}</span>
                          <span className="block text-[0.95rem] text-warm-500">{theme.trains}</span>
                        </span>
                      </div>
                      <span className="text-warm-600 leading-relaxed text-[0.98rem] flex-1">{ex.desc}</span>
                      <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-primary-800 group-hover:text-primary-900">
                        Play {ex.title}
                        <svg viewBox="0 0 20 20" className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M4 10h11M11 5l5 5-5 5" />
                        </svg>
                      </span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <div className="h-full flex flex-col rounded-[22px] bg-primary-900 text-white p-6">
                  <p className="font-sans font-bold text-lg mb-1">Every game feeds one progress view</p>
                  <p className="text-primary-200 leading-relaxed text-[0.98rem] mb-5">
                    Range of motion, smoothness, tremor and scores, tracked session by session.
                  </p>
                  <svg viewBox="0 0 200 56" className="w-full h-14 mt-auto" aria-hidden>
                    <path d="M0 48 L25 44 L50 46 L75 36 L100 30 L125 32 L150 20 L175 16 L200 8" fill="none" stroke="#ffcb47" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* How a session works */}
        <section id="how-it-works" className="px-5 sm:px-8 py-16 sm:py-20 scroll-mt-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="font-display font-medium text-[2.1rem] sm:text-[2.75rem] text-primary-900 tracking-[-0.015em] leading-[1.1] mb-10 max-w-2xl">
              A session takes about as long as boiling a kettle.
            </h2>
            <ol className="grid md:grid-cols-3 gap-10 md:gap-10">
              {STEPS.map(([title, desc], i) => (
                <li key={title} className="relative">
                  <div className="flex items-center gap-4 mb-5" aria-hidden>
                    <span className="w-10 h-10 rounded-full border-2 border-primary-900 text-primary-900 font-bold flex items-center justify-center tabular-nums flex-shrink-0">
                      {i + 1}
                    </span>
                    {i < STEPS.length - 1 && <span className="hidden md:block h-px flex-1 bg-warm-300" />}
                  </div>
                  <h3 className="font-sans font-bold text-xl text-primary-900 mb-2">
                    <span className="sr-only">Step {i + 1}: </span>{title}
                  </h3>
                  <p className="text-warm-600 leading-relaxed max-w-sm">{desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What the camera measures */}
        <section className="px-5 sm:px-8 py-16 sm:py-20 bg-primary-900 text-white">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <h2 className="font-display font-medium text-[2.1rem] sm:text-[2.75rem] tracking-[-0.015em] leading-[1.1] mb-5">
                Progress you can see, in numbers your therapist can use.
              </h2>
              <p className="text-lg text-primary-200 mb-8 max-w-lg">
                From the 21 points on your hand, NeuroRecover works out five measures of movement
                quality during every session.
              </p>
              <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
                {METRICS.map(([title, desc]) => (
                  <div key={title} className="border-l-2 border-signal-400 pl-4">
                    <dt className="font-bold text-white">{title}</dt>
                    <dd className="text-primary-200 text-[0.95rem] leading-relaxed mt-0.5">{desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-[28px] bg-primary-950/60 border border-primary-800 p-6 sm:p-8">
              <ExampleChart />
            </div>
          </div>
        </section>

        {/* Therapists + privacy */}
        <section id="therapists" className="px-5 sm:px-8 py-16 sm:py-20 scroll-mt-4">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.25fr_1fr] gap-6">
            <div className="rounded-[28px] bg-white border border-warm-200 p-8 sm:p-10">
              <h2 className="font-display font-medium text-3xl sm:text-[2.25rem] text-primary-900 tracking-[-0.01em] leading-[1.15] mb-4">
                Built to sit alongside your care team
              </h2>
              <p className="text-warm-600 text-lg mb-8 max-w-lg">
                Switch on therapist mode to set up programmes and review progress between clinic visits.
              </p>
              <ul className="space-y-4">
                {[
                  'Protocol templates for setting exercise plans',
                  'Standard clinical assessments recorded alongside game data',
                  'PDF progress reports ready to share or file',
                  'Separate profiles for each patient on a shared device',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-warm-800">
                    <Check />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[28px] bg-[#e4efe9] p-8 sm:p-10 flex flex-col">
              <svg viewBox="0 0 48 48" className="w-10 h-10 mb-5 text-primary-900" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="10" y="21" width="28" height="20" rx="5" />
                <path d="M16 21v-5a8 8 0 0 1 16 0v5" />
                <circle cx="24" cy="31" r="2.5" fill="currentColor" />
              </svg>
              <h2 className="font-display font-medium text-3xl text-primary-900 tracking-[-0.01em] leading-[1.15] mb-4">
                Your hand never leaves your device
              </h2>
              <p className="text-warm-700 text-lg leading-relaxed">
                Hand tracking runs inside your browser. No video is recorded, nothing is uploaded,
                and your session history is stored only on this device. There is no account to create.
              </p>
              <ul className="mt-6 pt-6 border-t border-primary-900/10 space-y-3">
                {['Tracking runs in your browser', 'History saved on this device only', 'Clear your data any time in Settings'].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-warm-800">
                    <Check />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="px-5 sm:px-8 pb-14 sm:pb-16">
          <div className="max-w-6xl mx-auto rounded-[32px] bg-primary-900 px-8 py-10 sm:px-12 sm:py-12 grid md:grid-cols-[1fr_auto] gap-8 items-center">
            <div>
              <h2 className="font-display font-medium text-4xl sm:text-5xl text-white tracking-[-0.015em] leading-[1.08] mb-3">
                Two minutes is enough to start.
              </h2>
              <p className="text-primary-200 text-lg max-w-lg">
                Free to use on a phone, tablet or computer with a camera.
              </p>
            </div>
            <Link
              to="/app"
              className="btn-primary !px-8 !py-4 text-lg"
            >
              {t(lang, 'landing.cta1')}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-warm-200 px-5 sm:px-8 py-7">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <BrandMark />
          <div className="text-sm text-warm-600 max-w-md md:text-right space-y-1">
            <p>
              NeuroRecover supports rehabilitation and is not a medical device. Follow the advice of
              your therapist or doctor.
            </p>
            <p>
              <Link to="/help" className="font-semibold text-primary-800 underline underline-offset-2">Help and safety</Link>
              <span aria-hidden className="mx-2 text-warm-300">|</span>
              <Link to="/carers" className="font-semibold text-primary-800 underline underline-offset-2">Guide for carers</Link>
              <br />
              Or call the Stroke Association Helpline on{' '}
              <a href="tel:03033033100" className="font-semibold text-primary-800 whitespace-nowrap">0303 3033 100</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
