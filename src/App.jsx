import React, { useEffect } from 'react';
import { Toaster as Sonner } from "sonner";
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import Login from './pages/Login';

// Simple Dashboard placeholder
const Dashboard = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Dashboard</h1>
    <p>Dashboard content coming soon</p>
  </div>
);

const AppRoutes = () => {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const location = useLocation();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={isAuthenticated ? <Dashboard /> : <Login />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  );
};

function App() {
  useEffect(() => {
    document.title = 'ChavanGroup DRM';
  }, []);

  return (
    <Router>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <AppRoutes />
          <Sonner richColors position="top-right" />
        </QueryClientProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;