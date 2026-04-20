// src/App.jsx
// Application root — wires together:
//   • Context providers (Auth, Problems)
//   • React Router with protected routes
//   • React.lazy + Suspense for route-based code splitting
//   • ErrorBoundary for graceful crash handling
//   • react-hot-toast for global notifications

import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider }     from './context/AuthContext';
import { ProblemsProvider } from './context/ProblemsContext';
import ProtectedRoute       from './components/ProtectedRoute';
import AppLayout            from './components/AppLayout';
import { ErrorBoundary }    from './components/ErrorBoundary';
import { PageSkeleton }     from './components/Skeletons';

// ── Route-based code splitting ─────────────────────────────────────────────
// Each page is a separate JS chunk — downloaded only when that route is visited.
// This keeps the initial bundle small and improves Time-To-Interactive.
const LoginPage     = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LogPage       = lazy(() => import('./pages/LogPage'));
const ProblemsPage  = lazy(() => import('./pages/ProblemsPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const RevisionPage  = lazy(() => import('./pages/RevisionPage'));

// ── Suspense fallback ──────────────────────────────────────────────────────
// Shown while any lazy chunk is being fetched.
function PageLoader() {
  return (
    <div className="flex min-h-screen bg-surface-900">
      <div className="flex-1 px-8 py-8">
        <PageSkeleton />
      </div>
    </div>
  );
}

// ── Authenticated page shell ───────────────────────────────────────────────
// Combines ProtectedRoute + AppLayout so each private route stays concise.
function PrivatePage({ children }) {
  return (
    <ProtectedRoute>
      <ProblemsProvider>
        <AppLayout>{children}</AppLayout>
      </ProblemsProvider>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Toast portal — positioned top-right, dark themed */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#161b22',
              color:      '#e6edf3',
              border:     '1px solid #30363d',
              fontFamily: "'DM Sans', sans-serif",
              borderRadius: '12px',
              fontSize: '13px',
            },
          }}
        />

        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public */}
              <Route path="/login" element={<LoginPage />} />

              {/* Protected */}
              <Route path="/dashboard"  element={<PrivatePage><DashboardPage /></PrivatePage>} />
              <Route path="/log"        element={<PrivatePage><LogPage /></PrivatePage>} />
              <Route path="/problems"   element={<PrivatePage><ProblemsPage /></PrivatePage>} />
              <Route path="/analytics"  element={<PrivatePage><AnalyticsPage /></PrivatePage>} />
              <Route path="/revision"   element={<PrivatePage><RevisionPage /></PrivatePage>} />

              {/* Default redirect */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
