import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Avatar } from './Avatar';
import { CountUp } from './CountUp';

const MEMBER_LINKS = [
  { to: '/offerte', label: 'Esplora', icon: '🧭' },
  { to: '/richieste', label: 'I Miei Scambi', icon: '🔄' },
  { to: '/storico', label: 'Storico', icon: '📒' },
  { to: '/profilo', label: 'Profilo', icon: '👤' },
];

const MODERATOR_LINKS = [{ to: '/moderatore', label: 'Pannello Moderazione', icon: '🛡️' }];

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-link active' : 'nav-link');

export const NavBar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [saldoBump, setSaldoBump] = useState(false);
  const prevSaldo = useRef(user?.saldoOre);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Visual feedback when the balance changes (e.g. after confirming an exchange)
  useEffect(() => {
    if (prevSaldo.current !== undefined && user && prevSaldo.current !== user.saldoOre) {
      setSaldoBump(true);
    }
    prevSaldo.current = user?.saldoOre;
  }, [user?.saldoOre, user]);

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const homePath = user.ruolo === 'MODERATORE' ? '/moderatore' : '/offerte';
  const links = user.ruolo === 'MODERATORE' ? MODERATOR_LINKS : MEMBER_LINKS;

  const renderLinks = () =>
    links.map((l) => (
      <NavLink key={l.to} to={l.to} className={navClass} onClick={() => setMenuOpen(false)}>
        <span className="nav-icon" aria-hidden="true">{l.icon}</span>
        {l.label}
      </NavLink>
    ));

  const userInfo = (
    <div className="user-info">
      <span className="user-name">{user.nomeCompleto}</span>
      <span className={`user-role role-${user.ruolo.toLowerCase()}`}>{user.ruolo}</span>
    </div>
  );

  return (
    <header className={`navbar${scrolled ? ' navbar-scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to={homePath} className="navbar-brand" title="Vai alla pagina iniziale" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark brand-logo" aria-hidden="true">⏳</span>
          <span className="brand-text">
            <span className="brand-title">OraPerOra</span>
            <span className="brand-subtitle">Banca del Tempo</span>
          </span>
        </Link>

        <nav className="navbar-menu" aria-label="Navigazione principale">
          {renderLinks()}
        </nav>

        <div className="navbar-user">
          {user.ruolo === 'MEMBRO' && (
            <div
              className={`saldo-badge${saldoBump ? ' saldo-bump' : ''}`}
              title="Il tuo saldo ore attuale"
              onAnimationEnd={() => setSaldoBump(false)}
            >
              <span className="saldo-icon" aria-hidden="true">🪙</span>
              <span className="saldo-label">Saldo</span>
              <strong className="saldo-val" aria-live="polite">
                <CountUp value={user.saldoOre} />h
              </strong>
            </div>
          )}

          <div className="user-chip">
            <Avatar name={user.nomeCompleto} className="user-avatar" />
            {userInfo}
          </div>

          <button onClick={handleLogout} className="btn btn-ghost btn-sm logout-btn" title="Esci dall'account">
            <span aria-hidden="true">↪</span> Esci
          </button>

          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Chiudi menu' : 'Apri menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-drawer"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      <div
        className={`mobile-drawer-backdrop${menuOpen ? ' is-open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <div id="mobile-drawer" className={`mobile-drawer${menuOpen ? ' is-open' : ''}`} aria-hidden={!menuOpen}>
        <div className="drawer-user">
          <Avatar name={user.nomeCompleto} className="user-avatar" />
          {userInfo}
        </div>
        <nav className="drawer-nav" aria-label="Navigazione mobile">
          {renderLinks()}
        </nav>
        <div className="drawer-footer">
          <button onClick={handleLogout} className="btn btn-outline btn-block">
            <span aria-hidden="true">↪</span> Esci dall'account
          </button>
        </div>
      </div>
    </header>
  );
};
