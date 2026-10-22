import React, { useEffect, useRef } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { NavBar } from './NavBar';

const LoadingScreen: React.FC = () => (
  <div className="loading-screen" role="status" aria-label="Caricamento in corso">
    <div className="loading-logo-wrapper">
      <span className="loading-logo-icon" aria-hidden="true">⏳</span>
      <span className="loading-logo-text">OraPerOra</span>
      <span className="loading-logo-sub">Banca del Tempo</span>
    </div>
    <div className="loading-bar-wrap">
      <div className="loading-bar-fill" />
    </div>
    <div className="loading-dots" aria-hidden="true">
      <span /><span /><span />
    </div>
  </div>
);

export const MainLayout: React.FC = () => {
  const { user, loading } = useAuth();
  const mainRef = useRef<HTMLElement>(null);
  const location = useLocation();

  // Page transition: replay the enter animation and reset scroll on route change
  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (mainRef.current) {
      mainRef.current.classList.remove('page-enter');
      void mainRef.current.offsetWidth;
      mainRef.current.classList.add('page-enter');
    }
  }, [location.pathname]);

  if (loading) return <LoadingScreen />;

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-layout">
      <NavBar />
      <main className="main-content" ref={mainRef}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="brand-mark" aria-hidden="true">⏳</span>
            OraPerOra
          </div>
          <p className="footer-motto">Un'ora vale un'ora, qualunque sia l'attività.</p>
          <p className="footer-meta">Progetto TWEB · Banca del tempo digitale</p>
        </div>
      </footer>
    </div>
  );
};
