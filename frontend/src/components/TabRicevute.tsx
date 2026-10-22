import React, { useState } from 'react';
import type { RichiestaScambio } from '../types';
import * as scambiApi from '../api/scambi';
import { GlowCard } from './GlowCard';
import { Avatar } from './Avatar';
import { EmptyState } from './EmptyState';
import { ScambioTimeline } from './ScambioTimeline';
import { formatDate } from '../utils/ui';

interface TabRicevuteProps {
  richieste: RichiestaScambio[];
  loading: boolean;
  onRefresh: () => void;
}

export const TabRicevute: React.FC<TabRicevuteProps> = ({ richieste, loading, onRefresh }) => {
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAction = async (id: number, action: (id: number) => Promise<unknown>, fallbackError: string) => {
    setActionLoadingId(id);
    setError(null);
    try {
      await action(id);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || fallbackError);
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="spinner-center" role="status">
        <div className="spinner" />
        Caricamento richieste...
      </div>
    );
  }

  if (richieste.length === 0) {
    return (
      <EmptyState
        icon="📥"
        title="Nessuna richiesta in ingresso"
        text="Non hai ancora ricevuto richieste per i tuoi servizi. Rendi le tue offerte più accattivanti!"
      />
    );
  }

  return (
    <div className="richieste-tab-content">
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="richieste-list">
        {richieste.map((r) => {
          const busy = actionLoadingId === r.id;
          return (
            <GlowCard key={r.id} className="richiesta-card" data-stato={r.stato}>
              <div className="richiesta-header">
                <div>
                  <h4 className="richiesta-titolo">{r.offertaTitolo}</h4>
                  <p className="richiesta-mittente">
                    <Avatar name={r.richiedenteNome} />
                    Richiesto da <strong>{r.richiedenteNome}</strong> per
                    <span className="ore-highlight">⏱ {r.oreRichieste} ore</span>
                  </p>
                </div>
                <span className={`stato-badge stato-${r.stato.toLowerCase()}`}>
                  {r.stato.replace('_', ' ')}
                </span>
              </div>

              <div className="richiesta-body">
                <span className="data-text">📅 Ricevuta il {formatDate(r.createdAt)}</span>
                <ScambioTimeline stato={r.stato} firstLabel="Richiesta Ricevuta" />
              </div>

              <div className="richiesta-footer">
                {r.stato === 'IN_ATTESA' && (
                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      disabled={busy}
                      aria-busy={busy}
                      onClick={() => runAction(r.id, scambiApi.accettaRichiesta, 'Impossibile accettare la richiesta.')}
                    >
                      ✓ Accetta
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={busy}
                      onClick={() => runAction(r.id, scambiApi.rifiutaRichiesta, 'Impossibile rifiutare la richiesta.')}
                    >
                      ✗ Rifiuta
                    </button>
                  </div>
                )}

                {r.stato === 'ACCETTATA' && (
                  <div className="help-text">
                    <span aria-hidden="true">⏳</span>
                    <span>
                      Servizio concordato. In attesa che <strong>{r.richiedenteNome}</strong> confermi
                      lo svolgimento per accreditarti le ore.
                    </span>
                  </div>
                )}

                {r.stato === 'COMPLETATA' && (
                  <div className="success-text">
                    🎉 Servizio completato. Ricevute {r.oreRichieste} ore sul tuo saldo!
                  </div>
                )}
              </div>
            </GlowCard>
          );
        })}
      </div>
    </div>
  );
};
