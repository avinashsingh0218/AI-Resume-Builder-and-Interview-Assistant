import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ResumeBuilder from './pages/ResumeBuilder';
import InterviewMocker from './pages/InterviewMocker';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import CoverLetter from './pages/CoverLetter';
import Reports from './pages/Reports';
import CodingRound from './pages/CodingRound';
import Leaderboard from './pages/Leaderboard';
import VerifyEmail from './pages/VerifyEmail';
import VerifyOtp from './pages/VerifyOtp';
import MockLeaderboard from './pages/MockLeaderboard';
import DashboardLayout from './layouts/DashboardLayout';
import ChatWidget from './components/ChatWidget';
import './index.css';

// Protected route wrapper
function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ width: '40px', height: '40px', borderWidth: '3px', margin: '0 auto 16px', borderColor: 'var(--accent) transparent transparent transparent' }} />
          <div style={{ color: '#64748b', fontSize: '14px', fontWeight: '600' }}>Loading your experience...</div>
        </div>
      </div>
    );
  }
  return token ? children : <Navigate to="/login" replace />;
}

// Admin only route wrapper
function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null; 
  return user && user.is_admin ? children : <Navigate to="/dashboard" replace />;
}

// Layout with sidebar for authenticated pages
function AppLayout({ children }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}

function AppRoutes() {
  const { token } = useAuth();
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={token ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={token ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />

      {/* Protected routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout><Dashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/resume" element={
        <ProtectedRoute>
          <AppLayout><ResumeBuilder /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/interview" element={
        <ProtectedRoute>
          <AppLayout><InterviewMocker /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin" element={
        <ProtectedRoute>
          <AdminRoute>
            <AppLayout><AdminDashboard /></AppLayout>
          </AdminRoute>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <AppLayout><Profile /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/cover-letter" element={
        <ProtectedRoute>
          <AppLayout><CoverLetter /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/reports" element={
        <ProtectedRoute>
          <AppLayout><Reports /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/coding" element={
        <ProtectedRoute>
          <AppLayout><CodingRound /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/leaderboard" element={
        <ProtectedRoute>
          <AppLayout><Leaderboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/mock-leaderboard" element={
        <ProtectedRoute>
          <AppLayout><MockLeaderboard /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        {/* Floating chatbot — visible on every page */}
        <ChatWidget />
      </AuthProvider>
    </BrowserRouter>
  );
}
