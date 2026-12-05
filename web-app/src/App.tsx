import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { SessionProvider } from './context/SessionContext';
import { AppSettingsProvider } from './context/AppSettingsContext';
import { useAppSettings } from './context/AppSettingsContext';
import { LandingPage } from './pages/LandingPage';
import { AppShell } from './layout/AppShell';
import { Dashboard } from './pages/Dashboard';
import { Settings } from './pages/Settings';
import { ClinicalTools } from './pages/ClinicalTools';
import { Onboarding } from './pages/Onboarding';
import { AdminConsole } from './pages/AdminConsole';
import { ClinicalEvidence } from './pages/ClinicalEvidence';
import { HelpPage } from './pages/HelpPage';
import { CarerGuide } from './pages/CarerGuide';

const Progress = lazy(() => import('./pages/Progress').then(m => ({ default: m.Progress })));
const PianoGame = lazy(() => import('./games/PianoGame').then(m => ({ default: m.PianoGame })));
const BubbleGame = lazy(() => import('./games/BubbleGame').then(m => ({ default: m.BubbleGame })));
const GrabCupGame = lazy(() => import('./games/GrabCupGame').then(m => ({ default: m.GrabCupGame })));
const PourSteadyGame = lazy(() => import('./games/PourSteadyGame').then(m => ({ default: m.PourSteadyGame })));
const MirrorMatchGame = lazy(() => import('./games/MirrorMatchGame').then(m => ({ default: m.MirrorMatchGame })));

function Loading() {
  return (
    <div className="flex-1 flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        <p className="text-warm-400 text-sm">Loading…</p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-warm-50 flex items-center justify-center p-6">
      <div className="text-center">
        <h1 className="font-display font-semibold text-2xl text-warm-800 mb-2">Page not found</h1>
        <Link to="/" className="text-primary-600 hover:underline">Go home</Link>
      </div>
    </div>
  );
}

function App() {
  function GuardedAppShell() {
    const { settings } = useAppSettings();
    if (!settings.onboardingCompleted || !settings.consentAccepted) {
      return <Navigate to="/onboarding" replace />;
    }
    return <AppShell />;
  }

  return (
    <AppSettingsProvider>
      <SessionProvider>
        <BrowserRouter>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/carers" element={<CarerGuide />} />
              <Route path="/app" element={<GuardedAppShell />}>
                <Route index element={<Dashboard />} />
                <Route path="progress" element={<Progress />} />
                <Route path="settings" element={<Settings />} />
                <Route path="clinical" element={<ClinicalTools />} />
                <Route path="admin" element={<AdminConsole />} />
                <Route path="evidence" element={<ClinicalEvidence />} />
                <Route path="piano" element={<PianoGame />} />
                <Route path="bubbles" element={<BubbleGame />} />
                <Route path="grab-cup" element={<GrabCupGame />} />
                <Route path="pour" element={<PourSteadyGame />} />
                <Route path="mirror" element={<MirrorMatchGame />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </SessionProvider>
    </AppSettingsProvider>
  );
}

export default App;
