import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const DEMO_ACCOUNTS = [
  { username: 'alice', password: 'alice123', name: 'Alice Rossi', role: 'Membro' },
  { username: 'bob', password: 'bob123', name: 'Bob Verdi', role: 'Membro' },
  { username: 'carol', password: 'carol123', name: 'Carol Bianchi', role: 'Membro' },
  { username: 'mod', password: 'mod123', name: 'Mario Moderatore', role: 'Moderatore' },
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
    doLogin(username, password, 'Credenziali errate. Riprova.');
  };

  const handleQuickLogin = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    doLogin(u, p, 'Accesso non riuscito.');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>OraPerOra</h1>
          <p className="login-subtitle">Banca del Tempo di Quartiere</p>
        </div>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Nome utente</label>
            <input
              id="username"
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Inserisci username"
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label htmlFor="password">Password</label>
              <button
                type="button"
                className="btn-link"
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? 'Nascondi' : 'Mostra'}
              </button>
            </div>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Inserisci password"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Accesso in corso...' : 'Accedi'}
          </button>
        </form>

        <div className="quick-login-section">
          <p className="quick-login-title">Account di prova per la demo:</p>
          <div className="quick-buttons-grid">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.username}
                type="button"
                className="btn btn-outline btn-sm quick-user-btn"
                onClick={() => handleQuickLogin(a.username, a.password)}
                disabled={loading}
              >
                <strong>{a.name}</strong> ({a.role})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
