import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout';
import { JobProvider } from './contexts';
import {
  LandingPage,
  DashboardPage,
  JobsPage,
  AnalyzePage,
  ResumePage,
  ApplicationsPage,
  SettingsPage,
  TestPage,
} from './pages';

function App() {
  return (
    <JobProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/analyze" element={<AnalyzePage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/applications" element={<ApplicationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/test" element={<TestPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </JobProvider>
  );
}

export default App;
