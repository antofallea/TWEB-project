import React, { useState } from 'react';
import type { RichiestaScambio } from '../types';
import * as scambiApi from '../api/scambi';
import { EmptyState } from './EmptyState';
import { StarRating } from './StarRating';
import { formatDate } from '../utils/ui';

interface TabInviateProps {
  richieste: RichiestaScambio[];
  loading: boolean;
  onRefresh: () => void;
  onExchangeConfirmed: () => void;
}

export const TabInviate: React.FC<TabInviateProps> = ({
  richieste,
  loading,
  onRefresh,
  onExchangeConfirmed,
}) => {
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recensioneFormId, setRecensioneFormId] = useState<number | null>(null);
  const [voto, setVoto] = useState(5);
  const [commento, setCommento] = useState('');

  const handleRitira = async (id: number) => {
    setActionLoadingId(id);
    setError(null);
    try {
      await scambiApi.ritiraRichiesta(id);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || "Impossibile ritirare la richiesta.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConferma = async (id: number) => {
    setActionLoadingId(id);
    setError(null);
    try {
      await scambiApi.confermaRichiesta(id);
      await onExchangeConfirmed();
    } catch (err: any) {
      setError(err?.message || "Impossibile confermare lo svolgimento.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleInviaRecensione = async (id: number, e: React.FormEvent) => {
    e.preventDefault();
    setActionLoadingId(id);
    setError(null);
    try {
      await scambiApi.inviaRecensione(id, { voto, commento });
      setRecensioneFormId(null);
      setCommento('');
      setVoto(5);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || "Impossibile salvare la recensione.");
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
        title="Nessuna richiesta inviata"
        text="Non hai ancora inviato richieste di scambio per le offerte disponibili."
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
                    Ore richieste: <strong>{r.oreRichieste} ore</strong>
                  </p>
                </div>
                <span className={`badge badge-${r.stato.toLowerCase()}`}>
                  {r.stato.replace('_', ' ')}
                </span>
              </div>

              <div className="richiesta-body">
                <p className="data-text">Inviata il {formatDate(r.createdAt)}</p>
              </div>

              <div className="richiesta-footer">
                {r.stato === 'IN_ATTESA' && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={busy}
                    onClick={() => handleRitira(r.id)}
                  >
                    Ritira richiesta
                  </button>
                )}

                {r.stato === 'ACCETTATA' && (
                  <div className="conferma-box">
                    <p className="conferma-text">
                      L'offerta è stata accettata. Quando il servizio è concluso,
                      conferma lo svolgimento per trasferire le ore.
                    </p>
                    <button
                      type="button"
                      className="btn btn-success"
                      disabled={busy}
                      onClick={() => handleConferma(r.id)}
                    >
                      {busy ? 'Conferma in corso...' : `Conferma svolgimento (${r.oreRichieste} ore)`}
                    </button>
                  </div>
                )}

                {r.stato === 'COMPLETATA' && (
                  <div>
                    <div className="completed-row">
                      <p className="success-text">
                        Servizio completato. Le ore sono state trasferite.
                      </p>
                      {!r.recensita && recensioneFormId !== r.id && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setRecensioneFormId(r.id)}
                        >
                          Lascia una recensione
                        </button>
                      )}
                      {r.recensita && (
                        <span className="help-text">Recensione già inviata</span>
                      )}
                    </div>

                    {recensioneFormId === r.id && (
                      <form onSubmit={(e) => handleInviaRecensione(r.id, e)} className="recensione-form">
                        <div className="form-group">
                          <label>Voto</label>
                          <StarRating name={`voto-${r.id}`} value={voto} onChange={setVoto} />
                        </div>
                        <div className="form-group">
                          <label htmlFor={`commento-${r.id}`}>Commento</label>
                          <input
                            id={`commento-${r.id}`}
                            type="text"
                            className="form-control"
                            value={commento}
                            onChange={(e) => setCommento(e.target.value)}
                            placeholder="Descrivi come è andata l'esperienza..."
                          />
                        </div>
                        <div className="btn-group">
                          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                            Salva recensione
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setRecensioneFormId(null)}
                          >
                            Annulla
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
