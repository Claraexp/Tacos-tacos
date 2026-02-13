import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './pages/LoginPage';
import { GraphPage } from './pages/GraphPage';
import { SetupPage } from './pages/SetupPage';
import { Header } from './components/layout/Header';
import { isSupabaseConfigured } from './lib/supabase';

// Protected Route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-cyan-500 animate-pulse text-center">
          <div className="text-6xl mb-4">◉</div>
          <div className="text-sm uppercase tracking-wider">Initializing...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  // // Show setup page if Supabase is not configured
  // if (!isSupabaseConfigured) {
  //   return <SetupPage />;
  // }

  return (
    <BrowserRouter>
      {/* Scan line effect overlay */}
      <div className="scanlines fixed inset-0 pointer-events-none z-50" />

      <Routes>
        {/* Login Route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="h-screen flex flex-col">
                <Header />
                <div className="flex-1 overflow-hidden">
                  <Routes>
                    <Route path="/" element={<GraphPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
