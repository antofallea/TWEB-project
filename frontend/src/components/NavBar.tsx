import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const NavBar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <span className="brand-logo">⏳</span>
          <span className="brand-title">OraPerOra</span>
          <span className="brand-subtitle">Banca del Tempo</span>
        </div>

        <nav className="navbar-menu">
          {user.ruolo === 'MEMBRO' && (
            <>
              <NavLink to="/offerte" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Esplora Offerte
              </NavLink>
              <NavLink to="/richieste" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                I Miei Scambi
              </NavLink>
              <NavLink to="/storico" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Storico Ore
              </NavLink>
              <NavLink to="/profilo" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Profilo
              </NavLink>
            </>
          )}

          {user.ruolo === 'MODERATORE' && (
            <NavLink to="/moderatore" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Pannello Moderazione
            </NavLink>
          )}
        </nav>

        <div className="navbar-user">
          {user.ruolo === 'MEMBRO' && (
            <div className="saldo-badge" title="Il tuo saldo ore attuale">
              <span className="saldo-icon">🪙</span>
              <span className="saldo-label">Saldo:</span>
              <strong className="saldo-val">{user.saldoOre.toFixed(1)}h</strong>
            </div>
          )}
          <div className="user-info">
            <span className="user-name">{user.nomeCompleto}</span>
            <span className={`user-role role-${user.ruolo.toLowerCase()}`}>
              {user.ruolo}
            </span>
          </div>
          <button onClick={handleLogout} className="btn btn-outline btn-sm logout-btn">
            Esci
          </button>
        </div>
      </div>
    </header>
  );
};
