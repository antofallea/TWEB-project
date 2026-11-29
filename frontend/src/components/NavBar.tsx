import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Avatar } from './Avatar';

const MEMBER_LINKS = [
  { to: '/offerte', label: 'Offerte' },
  { to: '/richieste', label: 'I Miei Scambi' },
  { to: '/storico', label: 'Storico' },
  { to: '/profilo', label: 'Profilo' },
];

const MODERATOR_LINKS = [{ to: '/moderatore', label: 'Pannello Moderazione' }];

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-link active' : 'nav-link');

export const NavBar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const homePath = user.ruolo === 'MODERATORE' ? '/moderatore' : '/offerte';
  const links = user.ruolo === 'MODERATORE' ? MODERATOR_LINKS : MEMBER_LINKS;

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to={homePath} className="navbar-brand">
          <span className="brand-title">OraPerOra</span>
        </Link>

        <nav className="navbar-menu" aria-label="Navigazione principale">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={navClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-user">
          {user.ruolo === 'MEMBRO' && (
            <div className="saldo-badge" title="Saldo ore disponibile">
              <span className="saldo-label">Saldo:</span>
              <strong className="saldo-val">{user.saldoOre.toFixed(1)} ore</strong>
            </div>
          )}

          <div className="user-info">
            <Avatar name={user.nomeCompleto} />
            <span className="user-name">{user.nomeCompleto}</span>
            <span className="user-role">({user.ruolo.toLowerCase()})</span>
          </div>

          <button onClick={handleLogout} className="btn btn-outline btn-sm logout-btn">
            Esci
          </button>
        </div>
      </div>
    </header>
  );
};
