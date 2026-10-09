import React, { useEffect, useRef } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { NavBar } from './NavBar';

export const MainLayout: React.FC = () => {
  const { user, loading } = useAuth();
  const mainRef = useRef<HTMLElement>(null);
  const location = useLocation();

  // Page transition: animate content only on route changes
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.classList.remove('page-enter');
      void mainRef.current.offsetWidth; // reflow
      mainRef.current.classList.add('page-enter');
    }
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-logo-wrapper">
          <span className="loading-logo-icon">⏳</span>
          <span className="loading-logo-text">OraPerOra</span>
          <span className="loading-logo-sub">Banca del Tempo</span>
        </div>
        <div className="loading-bar-wrap">
          <div className="loading-bar-fill" />
        </div>
        <div className="loading-dots">
          <span /><span /><span />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <NavBar />
      <main className="main-content" ref={mainRef}>
        <Outlet />
      </main>
      <footer className="footer">
        <p>OraPerOra – Progetto TWEB – Banca del tempo digitale</p>
      </footer>
    </div>
  );
};
