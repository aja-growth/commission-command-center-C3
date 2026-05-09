/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AgentPortal from './pages/AgentPortal';
import BrokerageAdminPortal from './pages/BrokerageAdminPortal';
import SuperAdminPortal from './pages/SuperAdminPortal';
import DirectorPortal from './pages/DirectorPortal';
import ManagerPortal from './pages/ManagerPortal';
import Clients from './pages/Clients';
import Staffs from './pages/Staffs';
import Settings from './pages/Settings';
import Topology from './pages/Topology';
import ApprovalPipeline from './pages/ApprovalPipeline';
import Reports from './pages/Reports';
import RulesEngine from './pages/RulesEngine';
import UpgradePlan from './pages/UpgradePlan';
import { Layout } from './components/Layout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="h-screen w-screen flex items-center justify-center font-bold text-blue-600">Initializing Command Center...</div>;

  if (!user) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
}

function Home() {
  const { userProfile, loading } = useAuth();

  if (loading) return <div className="h-screen w-screen flex items-center justify-center">Loading...</div>;

  if (!userProfile) {
    return <div className="h-screen flex flex-col items-center justify-center">
      <div className="text-xl font-black mb-2 italic text-slate-800">AJA SARAH | AUTHENTICATING...</div>
      <div className="text-sm text-gray-500">Zero-Trust Review in Progress. Please wait.</div>
    </div>;
  }

  switch (userProfile.role) {
    case 'super_admin':
      return <SuperAdminPortal />;
    case 'brokerage_admin':
      return <Navigate to="/dashboard" replace />;
    case 'director':
      return <DirectorPortal />;
    case 'manager':
      return <ManagerPortal />;
    case 'agent':
      return <AgentPortal />;
    default:
      return <Navigate to="/login" replace />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* ROOT DASHBOARD REDIRECT */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout>
                <Home />
              </Layout>
            </ProtectedRoute>
          } />

          {/* EXPLICIT DASHBOARD ROUTE FOR BROKERAGE ADMIN */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout>
                <BrokerageAdminPortal />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/clients" element={
            <ProtectedRoute>
              <Layout>
                <Clients />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/staffs" element={
            <ProtectedRoute>
              <Layout>
                <Staffs />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <Layout>
                <Settings />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/topology" element={
            <ProtectedRoute>
              <Layout>
                <Topology />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/approvals" element={
            <ProtectedRoute>
              <Layout>
                <ApprovalPipeline />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute>
              <Layout>
                <Reports />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/rules-engine" element={
            <ProtectedRoute>
              <Layout>
                <RulesEngine />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/upgrade" element={
            <ProtectedRoute>
              <Layout>
                <UpgradePlan />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}