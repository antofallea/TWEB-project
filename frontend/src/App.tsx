import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './components/LoginPage';
import { MainLayout } from './components/MainLayout';
import { OffertePage } from './pages/OffertePage';
import { ProfiloPage } from './pages/ProfiloPage';
import { RichiestePage } from './pages/RichiestePage';
import { StoricoPage } from './pages/StoricoPage';
import { ModeratorePage } from './pages/ModeratorePage';

const RootRedirect: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  if (user.ruolo === 'MODERATORE') {
    return <Navigate to="/moderatore" replace />;
  }
  return <Navigate to="/offerte" replace />;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<MainLayout />}>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/offerte" element={<OffertePage />} />
            <Route path="/richieste" element={<RichiestePage />} />
            <Route path="/storico" element={<StoricoPage />} />
            <Route path="/profilo" element={<ProfiloPage />} />
            <Route path="/moderatore" element={<ModeratorePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
