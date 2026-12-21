import { BrowserRouter, Route, Routes, useLocation, Link } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { Shell } from "./components/Shell.tsx";
import { ProgressProvider } from "./progress.tsx";

const HomePage = lazy(() => import("./pages/Home.tsx").then((m) => ({ default: m.HomePage })));
const PathPage = lazy(() => import("./pages/Path.tsx").then((m) => ({ default: m.PathPage })));
const DayPage = lazy(() => import("./pages/DayPage.tsx").then((m) => ({ default: m.DayPage })));
const SongListPage = lazy(() => import("./pages/Songs.tsx").then((m) => ({ default: m.SongListPage })));
const SongPage = lazy(() => import("./pages/Songs.tsx").then((m) => ({ default: m.SongPage })));
const RagaPage = lazy(() => import("./pages/Ragas.tsx").then((m) => ({ default: m.RagaPage })));
const GymPage = lazy(() => import("./pages/Gym.tsx").then((m) => ({ default: m.GymPage })));
const PracticePage = lazy(() => import("./pages/Practice.tsx").then((m) => ({ default: m.PracticePage })));
const EarPage = lazy(() => import("./pages/Ear.tsx").then((m) => ({ default: m.EarPage })));
const ChordsPage = lazy(() => import("./pages/Chords.tsx").then((m) => ({ default: m.ChordsPage })));
const CoachPage = lazy(() => import("./pages/Coach.tsx").then((m) => ({ default: m.CoachPage })));
const WatchPage = lazy(() => import("./pages/Watch.tsx").then((m) => ({ default: m.WatchPage })));
const TrainPage = lazy(() => import("./pages/Train.tsx").then((m) => ({ default: m.TrainPage })));
const TunePage = lazy(() => import("./pages/Tune.tsx").then((m) => ({ default: m.TunePage })));
const TestsPage = lazy(() => import("./pages/Tests.tsx").then((m) => ({ default: m.TestsPage })));

function ScrollUp() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return null;
}

function Missing() {
  return (
    <div className="lesson">
      <p className="eyebrow">Page not found</p>
      <h1>Nothing at this address.</h1>
      <p className="muted">The link may be old, or it has a typo. Every lesson is still on the path.</p>
      <div className="hero-actions">
        <Link className="btn" to="/path">
          Open the 30-day path
        </Link>
        <Link className="btn ghost" to="/">
          Back to the start
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <BrowserRouter>
        <ScrollUp />
        <Shell>
          <Suspense fallback={<div className="page-loading" role="status">Loading…</div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/path" element={<PathPage />} />
              <Route path="/day/:id" element={<DayPage />} />
              <Route path="/songs" element={<SongListPage />} />
              <Route path="/songs/:id" element={<SongPage />} />
              <Route path="/ragas" element={<RagaPage />} />
              <Route path="/gym" element={<GymPage />} />
              <Route path="/ear" element={<EarPage />} />
              <Route path="/coach" element={<CoachPage />} />
              <Route path="/watch" element={<WatchPage />} />
              <Route path="/train" element={<TrainPage />} />
              <Route path="/tune" element={<TunePage />} />
              <Route path="/chords" element={<ChordsPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/tests" element={<TestsPage />} />
              <Route path="*" element={<Missing />} />
            </Routes>
          </Suspense>
        </Shell>
      </BrowserRouter>
    </ProgressProvider>
  );
}
