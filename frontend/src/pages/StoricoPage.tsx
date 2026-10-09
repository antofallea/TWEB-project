import React, { useState, useEffect } from 'react';
import type { Transazione } from '../types';
import * as scambiApi from '../api/scambi';

export const StoricoPage: React.FC = () => {
  const [storico, setStorico] = useState<Transazione[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    scambiApi
      .getStorico()
      .then(setStorico)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totaleCrediti = storico
    .filter((t) => t.tipo === 'CREDITO' || t.tipo === 'BENVENUTO')
    .reduce((acc, t) => acc + t.ore, 0);

  const totaleDebiti = storico
    .filter((t) => t.tipo === 'DEBITO')
    .reduce((acc, t) => acc + t.ore, 0);

  return (
    <div className="page-container">
      <div className="page-hero animate-slide-up">
        <h1 className="page-title">Registro Transazioni</h1>
        <p className="page-lead">
          Registro trasparente di tutti i movimenti di ore sul tuo account.
        </p>
      </div>

      {!loading && storico.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem',
          }}
          className="animate-slide-up delay-100"
        >
          <div className="card" style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', fontWeight: 700 }}>
              Ore Guadagnate
            </p>
            <p style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--success)', marginTop: '0.25rem' }}>
              +{totaleCrediti.toFixed(1)}h
            </p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', fontWeight: 700 }}>
              Ore Spese
            </p>
            <p style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--danger)', marginTop: '0.25rem' }}>
              -{totaleDebiti.toFixed(1)}h
            </p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', fontWeight: 700 }}>
              Movimenti Totali
            </p>
            <p style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--gray-700)', marginTop: '0.25rem' }}>
              {storico.length}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="spinner-center">
          <div className="spinner" />
        </div>
      ) : storico.length === 0 ? (
        <div className="empty-box">
          <span className="empty-icon">📋</span>
          <p>Non ci sono ancora movimenti registrati.</p>
        </div>
      ) : (
        <div className="table-storico animate-slide-up delay-200">
          <div className="table-responsive-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Data e Ora</th>
                  <th>Descrizione</th>
                  <th>Tipo</th>
                  <th className="text-right">Variazione Ore</th>
                </tr>
              </thead>
              <tbody>
                {storico.map((t) => (
                  <tr key={t.id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', whiteSpace: 'nowrap' }}>
                      {new Date(t.timestamp).toLocaleString('it-IT')}
                    </td>
                    <td>{t.descrizione}</td>
                    <td>
                      <span className={`transazione-badge badge-${t.tipo.toLowerCase()}`}>
                        {t.tipo}
                      </span>
                    </td>
                    <td
                      className={`text-right ore-col ${
                        t.tipo === 'CREDITO' || t.tipo === 'BENVENUTO'
                          ? 'text-success'
                          : 'text-danger'
                      }`}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {t.tipo === 'CREDITO' || t.tipo === 'BENVENUTO'
                        ? `+${t.ore.toFixed(1)}h`
                        : `-${t.ore.toFixed(1)}h`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
