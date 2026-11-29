import React, { useState } from 'react';
import type { RichiestaScambio } from '../types';
import * as scambiApi from '../api/scambi';
import { Avatar } from './Avatar';
import { EmptyState } from './EmptyState';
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
    return <div className="loading-state">Caricamento richieste in corso...</div>;
  }

  if (richieste.length === 0) {
    return (
      <EmptyState
        title="Nessuna richiesta ricevuta"
        text="Non hai ancora ricevuto richieste per i tuoi servizi."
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
            <div key={r.id} className="card richiesta-card">
              <div className="richiesta-header">
                <div>
                  <h4 className="richiesta-titolo">{r.offertaTitolo}</h4>
                  <p className="richiesta-mittente">
                    <Avatar name={r.richiedenteNome} />
                    <span> Richiesto da <strong>{r.richiedenteNome}</strong> per <strong>{r.oreRichieste} ore</strong></span>
                  </p>
                </div>
                <span className={`badge badge-${r.stato.toLowerCase()}`}>
                  {r.stato.replace('_', ' ')}
                </span>
              </div>

              <div className="richiesta-body">
                <p className="data-text">Ricevuta il {formatDate(r.createdAt)}</p>
              </div>

              <div className="richiesta-footer">
                {r.stato === 'IN_ATTESA' && (
                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      disabled={busy}
                      onClick={() => runAction(r.id, scambiApi.accettaRichiesta, 'Impossibile accettare la richiesta.')}
                    >
                      Accetta
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={busy}
                      onClick={() => runAction(r.id, scambiApi.rifiutaRichiesta, 'Impossibile rifiutare la richiesta.')}
                    >
                      Rifiuta
                    </button>
                  </div>
                )}

                {r.stato === 'ACCETTATA' && (
                  <p className="help-text">
                    Richiesta accettata. In attesa che <strong>{r.richiedenteNome}</strong> confermi
                    lo svolgimento del servizio per accreditare le ore.
                  </p>
                )}

                {r.stato === 'COMPLETATA' && (
                  <p className="success-text">
                    Servizio completato con successo (+{r.oreRichieste} ore accreditate sul tuo saldo).
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
