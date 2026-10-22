import React, { useState } from 'react';
import type { RichiestaScambio } from '../types';
import * as scambiApi from '../api/scambi';
import { GlowCard } from './GlowCard';
import { EmptyState } from './EmptyState';
import { ScambioTimeline } from './ScambioTimeline';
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

  /**
   * Conferma svolgimento:
   * 1. Invia PATCH /api/scambi/richieste/{id}/conferma
   * 2. Il server trasferisce atomicamente le ore
   * 3. Innesca onExchangeConfirmed che rinfresca lo stato globale dell'utente (AuthContext)
   * 4. Aggiorna in tempo reale il SaldoBadge nella NavBar visibile contemporaneamente a schermo!
   */
  const handleConferma = async (id: number) => {
    setActionLoadingId(id);
    setError(null);
    try {
      await scambiApi.confermaRichiesta(id);
      onRefresh();
      onExchangeConfirmed(); // Aggiorna il SaldoBadge nella NavBar contemporaneamente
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
        icon="📤"
        title="Nessuna richiesta"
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
            <GlowCard key={r.id} className="richiesta-card" data-stato={r.stato}>
              <div className="richiesta-header">
                <div>
                  <h4 className="richiesta-titolo">{r.offertaTitolo}</h4>
                  <p className="richiesta-mittente">
                    Ore richieste: <span className="ore-highlight">⏱ {r.oreRichieste} ore</span>
                  </p>
                </div>
                <span className={`stato-badge stato-${r.stato.toLowerCase()}`}>
                  {r.stato.replace('_', ' ')}
                </span>
              </div>

              <div className="richiesta-body">
                <span className="data-text">📅 Inviata il {formatDate(r.createdAt)}</span>
                <ScambioTimeline stato={r.stato} firstLabel="Inviata" />
              </div>

              <div className="richiesta-footer">
                {r.stato === 'IN_ATTESA' && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={busy}
                    aria-busy={busy}
                    onClick={() => handleRitira(r.id)}
                  >
                    ↩ Ritira richiesta
                  </button>
                )}

                {r.stato === 'ACCETTATA' && (
                  <div className="conferma-box">
                    <p className="conferma-msg">
                      L'offerta è stata accettata! Quando il servizio è terminato, conferma lo
                      svolgimento per trasferire le ore convenute.
                    </p>
                    <button
                      type="button"
                      className="btn btn-success"
                      disabled={busy}
                      aria-busy={busy}
                      onClick={() => handleConferma(r.id)}
                    >
                      {busy ? 'Conferma in corso...' : `✓ Conferma svolgimento (${r.oreRichieste}h)`}
                    </button>
                  </div>
                )}

                {r.stato === 'COMPLETATA' && (
                  <div>
                    <div className="completed-row">
                      <span className="success-text">
                        🎉 Scambio concluso. Le ore sono state trasferite regolarmente.
                      </span>
                      {recensioneFormId !== r.id && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setRecensioneFormId(r.id)}
                        >
                          ⭐ Lascia una recensione
                        </button>
                      )}
                    </div>

                    {recensioneFormId === r.id && (
                      <form onSubmit={(e) => handleInviaRecensione(r.id, e)} className="form-recensione">
                        <div className="form-group">
                          <span className="text-sm font-bold text-gray-700">Voto</span>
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
                            placeholder="Come è andata l'esperienza di scambio?"
                          />
                        </div>
                        <div className="btn-group">
                          <button type="submit" className="btn btn-primary btn-sm" disabled={busy} aria-busy={busy}>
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
            </GlowCard>
          );
        })}
      </div>
    </div>
  );
};
