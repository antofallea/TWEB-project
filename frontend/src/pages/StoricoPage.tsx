import React, { useState, useEffect } from 'react';
import type { Transazione } from '../types';
import * as scambiApi from '../api/scambi';
import { GlowCard } from '../components/GlowCard';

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

  const [filtroTipo, setFiltroTipo] = useState<'TUTTE' | 'CREDITO' | 'DEBITO'>('TUTTE');

  const storicoFiltrato = storico.filter((t) => {
    if (filtroTipo === 'CREDITO') return t.tipo === 'CREDITO' || t.tipo === 'BENVENUTO';
    if (filtroTipo === 'DEBITO') return t.tipo === 'DEBITO';
    return true;
  });

  return (
    <div className="page-container">
      <div className="page-hero animate-slide-up">
        <h1 className="page-title">Registro Transazioni</h1>
        <p className="page-lead">
          Registro trasparente di tutti i movimenti di ore sul tuo account.
        </p>
      </div>

      {!loading && storico.length > 0 && (
        <div className="storico-summary animate-slide-up delay-100">
          <GlowCard className="stat-card">
            <span className="stat-icon" aria-hidden="true">📈</span>
            <p className="stat-label">Ore Guadagnate</p>
            <p className="stat-value text-success">+{totaleCrediti.toFixed(1)}h</p>
          </GlowCard>
          <GlowCard className="stat-card">
            <span className="stat-icon" aria-hidden="true">📉</span>
            <p className="stat-label">Ore Spese</p>
            <p className="stat-value text-danger">-{totaleDebiti.toFixed(1)}h</p>
          </GlowCard>
          <GlowCard className="stat-card">
            <span className="stat-icon" aria-hidden="true">🔄</span>
            <p className="stat-label">Movimenti Totali</p>
            <p className="stat-value">{storico.length}</p>
          </GlowCard>
        </div>
      )}

      {!loading && storico.length > 0 && (
        <div className="flex gap-2 mb-4 flex-wrap items-center animate-slide-up">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mr-1">Filtra:</span>
          <button
            type="button"
            className={`btn btn-sm ${filtroTipo === 'TUTTE' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFiltroTipo('TUTTE')}
          >
            Tutte ({storico.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filtroTipo === 'CREDITO' ? 'btn-success' : 'btn-outline'}`}
            onClick={() => setFiltroTipo('CREDITO')}
          >
            Accrediti (+{totaleCrediti.toFixed(1)}h)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filtroTipo === 'DEBITO' ? 'btn-danger' : 'btn-outline'}`}
            onClick={() => setFiltroTipo('DEBITO')}
          >
            Addebiti (-{totaleDebiti.toFixed(1)}h)
          </button>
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
                {storicoFiltrato.map((t) => (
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
