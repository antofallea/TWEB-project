import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { NavBar } from './NavBar';

const LoadingScreen: React.FC = () => (
  <div className="loading-screen" role="status">
    <p>Caricamento in corso...</p>
  </div>
);

export const MainLayout: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-layout">
      <NavBar />
      <main className="main-content">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <p className="footer-title">OraPerOra – Banca del tempo digitale</p>
          <p className="footer-meta">Progetto di Tecnologie Web (TWEB)</p>
        </div>
      </footer>
    </div>
  );
};
