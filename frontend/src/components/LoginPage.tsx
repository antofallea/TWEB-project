import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GlowCard } from './GlowCard';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const logged = await login({ username, password });
      if (logged.ruolo === 'MODERATORE') {
        navigate('/moderatore');
      } else {
        navigate('/offerte');
      }
    } catch (err: any) {
      setError(err?.message || 'Accesso non riuscito. Controlla le credenziali.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError(null);
    setLoading(true);
    try {
      const logged = await login({ username: u, password: p });
      if (logged.ruolo === 'MODERATORE') {
        navigate('/moderatore');
      } else {
        navigate('/offerte');
      }
    } catch (err: any) {
      setError(err?.message || 'Accesso non riuscito.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Decorative animated particles with 3 depth planes */}
      <div className="login-particles" aria-hidden="true">
        <span className="particle particle-1" />
        <span className="particle particle-2" />
        <span className="particle particle-3" />
        <span className="particle particle-4" />
        <span className="particle particle-5" />
        <span className="particle particle-6" />
        <span className="particle particle-7" />
        <span className="particle particle-8" />
      </div>
      <GlowCard className="login-card">
        <div className="login-header">
          <span className="login-icon">⏳</span>
          <h1>OraPerOra</h1>
          <p className="login-tagline">Banca del tempo digitale di quartiere</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Nome utente</label>
            <input
              id="username"
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Es. alice"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Accesso in corso...' : 'Accedi'}
          </button>
        </form>

        <div className="quick-login-section">
          <p className="quick-login-title">Account demo predefiniti:</p>
          <div className="quick-buttons-grid">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => handleQuickLogin('alice', 'alice123')}
            >
              👤 Alice (Membro, 5h)
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => handleQuickLogin('bob', 'bob123')}
            >
              👤 Bob (Membro, 5h)
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => handleQuickLogin('carol', 'carol123')}
            >
              👤 Carol (Membro, 5h)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleQuickLogin('mod', 'mod123')}
            >
              🛡️ Mario (Moderatore)
            </button>
          </div>
        </div>
      </GlowCard>
    </div>
  );
};
