import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MarketingLayout } from './components/MarketingLayout';
import Home from './pages/Home';

const AiTutorPage = lazy(() => import('./pages/marketing/AiTutorPage'));
const VoiceAiTutorPage = lazy(() => import('./pages/marketing/VoiceAiTutorPage'));
const SatTutorPage = lazy(() => import('./pages/marketing/SatTutorPage'));
const ActTutorPage = lazy(() => import('./pages/marketing/ActTutorPage'));
const MathTutorPage = lazy(() => import('./pages/marketing/MathTutorPage'));
const CustomTutorPage = lazy(() => import('./pages/marketing/CustomTutorPage'));
const SubjectsPage = lazy(() => import('./pages/marketing/SubjectsPage'));
const PricingPage = lazy(() => import('./pages/marketing/PricingPage'));
const ResearchPage = lazy(() => import('./pages/marketing/ResearchPage'));
const SafetyPage = lazy(() => import('./pages/marketing/SafetyPage'));
const AboutPage = lazy(() => import('./pages/marketing/AboutPage'));
const NotFoundPage = lazy(() => import('./pages/marketing/NotFoundPage'));
const LocalSignIn = lazy(() => import('./pages/LocalSignIn'));

const AppShell = lazy(() => import('./pages/app/AppShell'));
const Dashboard = lazy(() => import('./pages/app/Dashboard'));
const TutorPage = lazy(() => import('./pages/app/TutorPage'));
const HistoryPage = lazy(() => import('./pages/app/HistoryPage'));
const ReviewPage = lazy(() => import('./pages/app/ReviewPage'));
const ProgressPage = lazy(() => import('./pages/app/ProgressPage'));
const SettingsPage = lazy(() => import('./pages/app/SettingsPage'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function RouteFallback() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>Loading Parley…</span>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<MarketingLayout />}>
            <Route index element={<Home />} />
            <Route path="/ai-tutor" element={<AiTutorPage />} />
            <Route path="/voice-ai-tutor" element={<VoiceAiTutorPage />} />
            <Route path="/sat-tutor" element={<SatTutorPage />} />
            <Route path="/act-tutor" element={<ActTutorPage />} />
            <Route path="/math-tutor" element={<MathTutorPage />} />
            <Route path="/custom-tutor" element={<CustomTutorPage />} />
            <Route path="/subjects" element={<SubjectsPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/sign-in" element={<LocalSignIn />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/app" element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="tutor" element={<TutorPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="session/:id" element={<ReviewPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
