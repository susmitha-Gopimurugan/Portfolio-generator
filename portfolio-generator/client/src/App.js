import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { PortfolioProvider } from './context/PortfolioContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import BuilderPage from './pages/BuilderPage';
import PreviewPage from './pages/PreviewPage';
import SharedPortfolio from './pages/SharedPortfolio';
import HelpPage from './pages/HelpPage';
import DashboardPage from './pages/DashboardPage';
import JobMatchPage from './pages/JobMatchPage';
import './styles/global.css';

// Route guard: requires auth or guest token
function ProtectedRoute({ children }) {
  const { isLoggedIn, isGuest, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#f8f9fc', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16 }}>
        <div style={{ width:48, height:48, border:'3px solid rgba(240,90,40,0.2)', borderTopColor:'#f05a28', borderRadius:'50%', animation:'spin 0.7s linear infinite' }}/>
        <p style={{ color:'#6b72a0', fontFamily:'DM Sans, sans-serif' }}>Loading…</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  );
  if (!isLoggedIn && !isGuest) return <Navigate to="/auth" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Auth is the entry point — redirect / to /auth */}
      <Route path="/" element={<Navigate to="/auth" replace />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/job-match" element={<ProtectedRoute><JobMatchPage /></ProtectedRoute>} />
      <Route path="/builder" element={<ProtectedRoute><BuilderPage /></ProtectedRoute>} />
      <Route path="/preview" element={<ProtectedRoute><PreviewPage /></ProtectedRoute>} />
      <Route path="/help" element={<ProtectedRoute><HelpPage /></ProtectedRoute>} />
      <Route path="/p/:token" element={<SharedPortfolio />} />
      <Route path="*" element={<Navigate to="/auth" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PortfolioProvider>
        <Router>
          <div className="app">
            <Toaster
              position="top-right"
              toastOptions={{
                style: { background:'#fff', color:'#1a1f5e', border:'1.5px solid #e0e3f0', borderRadius:'12px', fontSize:'0.88rem', boxShadow:'0 8px 32px rgba(26,31,94,0.12)' },
                duration: 3500,
                success: { iconTheme: { primary:'#10b981', secondary:'#fff' } },
                error:   { iconTheme: { primary:'#ef4444', secondary:'#fff' } },
              }}
            />
            <AppRoutes />
          </div>
        </Router>
      </PortfolioProvider>
    </AuthProvider>
  );
}
