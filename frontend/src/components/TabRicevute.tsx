import React, { useState } from 'react';
import type { RichiestaScambio } from '../types';
import * as scambiApi from '../api/scambi';
import { GlowCard } from './GlowCard';

interface TabRicevuteProps {
  richieste: RichiestaScambio[];
  loading: boolean;
  onRefresh: () => void;
}

export const TabRicevute: React.FC<TabRicevuteProps> = ({ richieste, loading, onRefresh }) => {
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAccetta = async (id: number) => {
    setActionLoadingId(id);
    setError(null);
    try {
      await scambiApi.accettaRichiesta(id);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || "Impossibile accettare la richiesta.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRifiuta = async (id: number) => {
    setActionLoadingId(id);
    setError(null);
    try {
      await scambiApi.rifiutaRichiesta(id);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || "Impossibile rifiutare la richiesta.");
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return <div className="spinner-center"><div className="spinner"></div></div>;
  }

  if (richieste.length === 0) {
    return (
      <div className="empty-box" role="status" aria-label="Nessuna richiesta ricevuta">
        <span className="empty-icon" aria-hidden="true">📥</span>
        <h4>Nessuna richiesta in ingresso</h4>
        <p>Non hai ancora ricevuto richieste per i tuoi servizi. Rendi le tue offerte più accattivanti!</p>
      </div>
    );
  }

  return (
    <div className="richieste-tab-content">
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="richieste-list">
        {richieste.map((r) => (
          <GlowCard key={r.id} className="richiesta-card">
            <div className="richiesta-header">
              <div>
                <h4 className="richiesta-titolo">{r.offertaTitolo}</h4>
                <p className="richiesta-mittente">
                  Richiesto da: <strong>{r.richiedenteNome}</strong> per{' '}
                  <span className="ore-highlight">⏱️ {r.oreRichieste} ore</span>
                </p>
              </div>
              <span className={`stato-badge stato-${r.stato.toLowerCase()}`}>
                {r.stato.replace('_', ' ')}
              </span>
            </div>

            <div className="richiesta-body">
              <span className="data-text">
                Ricevuta il {new Date(r.createdAt).toLocaleDateString('it-IT')}
              </span>

              {/* Visual Exchange Workflow Timeline */}
              {r.stato !== 'RIFIUTATA' && r.stato !== 'RITIRATA' && (
                <div className="scambio-timeline" aria-label="Progresso scambio">
                  <div className={`timeline-step ${r.stato === 'IN_ATTESA' ? 'step-active' : 'step-done'}`}>
                    <span className="step-dot" />
                    <span>Richiesta Ricevuta</span>
                  </div>
                  <div className={`timeline-line ${r.stato === 'ACCETTATA' || r.stato === 'COMPLETATA' ? 'line-done' : ''}`} />
                  <div className={`timeline-step ${r.stato === 'ACCETTATA' ? 'step-active' : r.stato === 'COMPLETATA' ? 'step-done' : ''}`}>
                    <span className="step-dot" />
                    <span>Accettata</span>
                  </div>
                  <div className={`timeline-line ${r.stato === 'COMPLETATA' ? 'line-done' : ''}`} />
                  <div className={`timeline-step ${r.stato === 'COMPLETATA' ? 'step-done' : ''}`}>
                    <span className="step-dot" />
                    <span>Completata</span>
                  </div>
                </div>
              )}
            </div>

            <div className="richiesta-footer">
              {r.stato === 'IN_ATTESA' && (
                <div className="btn-group">
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    disabled={actionLoadingId === r.id}
                    onClick={() => handleAccetta(r.id)}
                  >
                    ✓ Accetta
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={actionLoadingId === r.id}
                    onClick={() => handleRifiuta(r.id)}
                  >
                    ✗ Rifiuta
                  </button>
                </div>
              )}

              {r.stato === 'ACCETTATA' && (
                <div className="help-text">
                  ⏳ Servizio concordato. In attesa che <strong>{r.richiedenteNome}</strong> confermi
                  lo svolgimento per accreditarti le ore.
                </div>
              )}

              {r.stato === 'COMPLETATA' && (
                <div className="success-text">
                  🎉 Servizio completato. Ricevute {r.oreRichieste} ore sul tuo saldo!
                </div>
              )}
            </div>
          </GlowCard>
        ))}
      </div>
    </div>
  );
};
