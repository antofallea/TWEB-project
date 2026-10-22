import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GlowCard } from './GlowCard';
import { Avatar } from './Avatar';

const DEMO_ACCOUNTS = [
  { username: 'alice', password: 'alice123', name: 'Alice', role: 'Membro · 5h' },
  { username: 'bob', password: 'bob123', name: 'Bob', role: 'Membro · 5h' },
  { username: 'carol', password: 'carol123', name: 'Carol', role: 'Membro · 5h' },
  { username: 'mod', password: 'mod123', name: 'Mario', role: '🛡️ Moderatore', moderator: true },
];

const SHOWCASE_POINTS = [
  { icon: '⚖️', title: '1 ora = 1 ora', text: 'Ogni attività ha lo stesso valore.' },
  { icon: '🤝', title: 'Vicini che si aiutano', text: 'Competenze di quartiere, senza denaro.' },
  { icon: '🛡️', title: 'Comunità sicura', text: 'Moderatori e segnalazioni sempre attivi.' },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const doLogin = async (u: string, p: string, fallbackError: string) => {
    setError(null);
    setLoading(true);
    try {
      const logged = await login({ username: u, password: p });
      navigate(logged.ruolo === 'MODERATORE' ? '/moderatore' : '/offerte');
    } catch (err: any) {
      setError(err?.message || fallbackError);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    doLogin(username, password, 'Accesso non riuscito. Controlla le credenziali.');
  };

  const handleQuickLogin = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    doLogin(u, p, 'Accesso non riuscito.');
  };

  return (
    <div className="login-container">
      <div className="login-particles" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className={`particle particle-${i + 1}`} />
        ))}
      </div>

      <div className="login-shell">
        <aside className="login-showcase" aria-hidden="true">
          <span className="brand-mark brand-mark--lg">⏳</span>
          <h2>
            Il tempo è la moneta <br />del <span>tuo quartiere</span>.
          </h2>
          <p>
            Offri ciò che sai fare, ricevi ciò che ti serve. Su OraPerOra un'ora di aiuto vale
            sempre un'ora, chiunque tu sia.
          </p>
          <ul className="showcase-points">
            {SHOWCASE_POINTS.map((p) => (
              <li key={p.title}>
                <span className="point-icon">{p.icon}</span>
                <div>
                  <strong>{p.title}</strong>
                  <small>{p.text}</small>
                </div>
              </li>
            ))}
          </ul>
          <span className="showcase-float showcase-float--1">🪙 +2.0h accreditate</span>
        </aside>

        <GlowCard className="login-card">
          <div className="login-header">
            <span className="brand-mark brand-mark--lg login-icon" aria-hidden="true">⏳</span>
            <h1>OraPerOra</h1>
            <p className="login-tagline">Banca del tempo digitale di quartiere. Accedi per continuare.</p>
          </div>

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="username">Nome utente</label>
              <div className="input-affix">
                <span className="input-icon" aria-hidden="true">👤</span>
                <input
                  id="username"
                  type="text"
                  className="form-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Es. alice"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-affix has-action">
                <span className="input-icon" aria-hidden="true">🔒</span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Nascondi password' : 'Mostra password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading} aria-busy={loading}>
              {loading ? 'Accesso in corso...' : 'Accedi'}
            </button>
          </form>

          <div className="quick-login-section">
            <p className="quick-login-title">Account demo predefiniti</p>
            <div className="quick-buttons-grid">
              {DEMO_ACCOUNTS.map((a) => (
                <button
                  key={a.username}
                  type="button"
                  className={`quick-user${a.moderator ? ' quick-user--mod' : ''}`}
                  onClick={() => handleQuickLogin(a.username, a.password)}
                  disabled={loading}
                >
                  <Avatar name={a.name} />
                  <span>
                    <span className="quick-name">{a.name}</span>
                    <span className="quick-role">{a.role}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </GlowCard>
      </div>
    </div>
  );
};
