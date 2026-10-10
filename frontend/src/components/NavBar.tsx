import React, { useEffect, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const NavBar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const homePath = user.ruolo === 'MODERATORE' ? '/moderatore' : '/offerte';

  return (
    <header className={`navbar${scrolled ? ' navbar-scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to={homePath} className="navbar-brand" title="Vai alla pagina iniziale">
          <span className="brand-logo">⏳</span>
          <span className="brand-title">OraPerOra</span>
          <span className="brand-subtitle">Banca del Tempo</span>
        </Link>

        <nav className="navbar-menu">
          {user.ruolo === 'MEMBRO' && (
            <>
              <NavLink to="/offerte" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Esplora
              </NavLink>
              <NavLink to="/richieste" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                I Miei Scambi
              </NavLink>
              <NavLink to="/storico" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Storico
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
              <span className="saldo-label">Saldo</span>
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
