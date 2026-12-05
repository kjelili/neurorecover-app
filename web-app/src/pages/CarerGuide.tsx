import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';

const SETUP: Array<[string, string]> = [
  ['Light from the front', 'Sit facing a window or lamp. Light behind the person makes the hand hard to see.'],
  ['Camera at chest height', 'Prop the phone or laptop about an arm’s length away so the whole hand fits on screen.'],
  ['A steady seat', 'A chair with arms, or a table to rest the elbow on, helps the person focus on the hand.'],
  ['Clear the space', 'Move cups and clutter out of reach so a big movement can’t knock anything over.'],
];

const DURING: Array<[string, string]> = [
  ['Let them do the moving', 'Only guide their hand if their therapist has shown you how. Effort is what drives recovery.'],
  ['One instruction at a time', 'Use short, plain words. Wait for a response before you say more.'],
  ['Praise the effort', 'Notice the try, not only the score. Slow progress is still progress.'],
  ['Stop when it hurts', 'Pain, dizziness or great tiredness means stop. See Help and safety for what to watch for.'],
];

const TALKING = [
  'Face them and speak a little slower, in short sentences',
  'Ask questions that can be answered yes or no',
  'Use gestures and point to the screen',
  'Give them time, and only finish their sentence if they ask you to',
];

const ARM = [
  'Hold the arm at the wrist and elbow, never by the hand alone',
  'Never pull the affected arm or lift the person under the shoulder',
  'Rest the arm on a table or pillow between turns',
];

export function CarerGuide() {
  return (
    <div className="min-h-screen bg-warm-50 text-warm-950">
      <header className="px-5 sm:px-8">
        <nav className="flex items-center justify-between max-w-5xl mx-auto py-5" aria-label="Main">
          <Link to="/" aria-label="NeuroRecover home">
            <BrandMark />
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/help" className="hidden sm:inline font-semibold text-primary-800 hover:text-primary-600">Help and safety</Link>
            <Link to="/app" className="btn-secondary !px-5 !py-2.5 text-[0.95rem]">Open App</Link>
          </div>
        </nav>
      </header>

      <main className="px-5 sm:px-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-display font-medium text-[2.4rem] sm:text-5xl text-primary-900 tracking-[-0.015em] leading-[1.08] mt-4 mb-3">
            A guide for carers and family
          </h1>
          <p className="text-lg text-warm-600 max-w-2xl mb-10">
            You don’t need to be an expert to help. A good set-up, a calm voice and plenty of
            encouragement make home practice easier for everyone.
          </p>

          {/* Set-up: a real sequence before the session */}
          <section aria-labelledby="setup" className="rounded-[28px] bg-white border border-warm-200 p-7 sm:p-9 mb-6">
            <h2 id="setup" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-6">
              Before you start
            </h2>
            <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {SETUP.map(([title, desc], i) => (
                <li key={title}>
                  <span className="w-9 h-9 rounded-full border-2 border-primary-900 text-primary-900 font-bold flex items-center justify-center mb-3" aria-hidden>
                    {i + 1}
                  </span>
                  <p className="font-bold text-primary-900 text-lg mb-1">{title}</p>
                  <p className="text-warm-600 leading-relaxed">{desc}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="during" className="rounded-[28px] bg-primary-900 text-white p-7 sm:p-9 mb-6">
            <h2 id="during" className="font-display font-medium text-3xl leading-tight mb-6">
              During the session
            </h2>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
              {DURING.map(([title, desc]) => (
                <li key={title} className="border-l-2 border-signal-400 pl-4">
                  <p className="font-bold text-lg">{title}</p>
                  <p className="text-primary-200 leading-relaxed mt-0.5">
                    {title === 'Stop when it hurts' ? (
                      <>
                        Pain, dizziness or great tiredness means stop.{' '}
                        <Link to="/help" className="text-signal-400 underline underline-offset-2">See Help and safety</Link> for what to watch for.
                      </>
                    ) : desc}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <section aria-labelledby="talking" className="rounded-[28px] bg-white border border-warm-200 p-7 sm:p-9">
              <h2 id="talking" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-2">
                If talking is hard for them
              </h2>
              <p className="text-warm-600 mb-5">
                Many people have trouble with words after a stroke. Their understanding is often
                better than their speech. Turning on <strong className="text-primary-900">Easy read</strong> in
                Settings adds pictures and spoken instructions.
              </p>
              <ul className="space-y-3">
                {TALKING.map((item) => (
                  <li key={item} className="flex gap-3 text-warm-800">
                    <span className="mt-2 w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="arm" className="rounded-[28px] bg-white border border-warm-200 p-7 sm:p-9">
              <h2 id="arm" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-2">
                Supporting the arm
              </h2>
              <p className="text-warm-600 mb-5">
                A weak shoulder is easy to injure. Ask their therapist to show you safe ways to help.
              </p>
              <ul className="space-y-3">
                {ARM.map((item) => (
                  <li key={item} className="flex gap-3 text-warm-800">
                    <span className="mt-2 w-2 h-2 rounded-full bg-accent-500 flex-shrink-0" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section aria-labelledby="you" className="rounded-[28px] bg-[#e4efe9] p-7 sm:p-9">
            <h2 id="you" className="font-display font-medium text-3xl text-primary-900 leading-tight mb-2">
              Look after yourself too
            </h2>
            <p className="text-warm-700 text-lg mb-6 max-w-2xl">
              Caring is hard work. Taking breaks and asking for help keeps you going for the long run.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white p-6">
                <p className="font-bold text-lg text-primary-900 mb-1">Carers UK Helpline</p>
                <p className="text-warm-600 mb-3">Advice for unpaid carers, Monday to Friday.</p>
                <a href="tel:08088087777" className="font-display text-2xl text-primary-800 hover:underline">0808 808 7777</a>
              </div>
              <div className="rounded-2xl bg-white p-6">
                <p className="font-bold text-lg text-primary-900 mb-1">Stroke Association Helpline</p>
                <p className="text-warm-600 mb-3">For stroke survivors, family and carers.</p>
                <a href="tel:03033033100" className="font-display text-2xl text-primary-800 hover:underline">0303 3033 100</a>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-warm-200 px-5 sm:px-8 py-7">
        <p className="max-w-5xl mx-auto text-sm text-warm-600">
          This guide is general advice. Follow any specific instructions from the person’s therapist.
        </p>
      </footer>
    </div>
  );
}
