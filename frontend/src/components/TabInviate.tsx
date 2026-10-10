import React, { useState } from 'react';
import type { RichiestaScambio } from '../types';
import * as scambiApi from '../api/scambi';
import { GlowCard } from './GlowCard';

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
    return <div className="spinner-center"><div className="spinner"></div></div>;
  }

  if (richieste.length === 0) {
    return (
      <div className="empty-box" role="status" aria-label="Nessuna richiesta inviata">
        <span className="empty-icon" aria-hidden="true">📤</span>
        <h4>Nessuna richiesta</h4>
        <p>Non hai ancora inviato richieste di scambio per le offerte disponibili.</p>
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
                  Ore richieste: <span className="ore-highlight">⏱️ {r.oreRichieste} ore</span>
                </p>
              </div>
              <span className={`stato-badge stato-${r.stato.toLowerCase()}`}>
                {r.stato.replace('_', ' ')}
              </span>
            </div>

            <div className="richiesta-body">
              <span className="data-text">
                Inviata il {new Date(r.createdAt).toLocaleDateString('it-IT')}
              </span>

              {/* Visual Exchange Workflow Timeline */}
              {r.stato !== 'RIFIUTATA' && r.stato !== 'RITIRATA' && (
                <div className="scambio-timeline" aria-label="Progresso scambio">
                  <div className={`timeline-step ${r.stato === 'IN_ATTESA' ? 'step-active' : 'step-done'}`}>
                    <span className="step-dot" />
                    <span>Inviata</span>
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
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={actionLoadingId === r.id}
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
                    disabled={actionLoadingId === r.id}
                    onClick={() => handleConferma(r.id)}
                  >
                    {actionLoadingId === r.id
                      ? 'Conferma in corso...'
                      : `✓ Conferma svolgimento (${r.oreRichieste}h)`}
                  </button>
                </div>
              )}

              {r.stato === 'COMPLETATA' && (
                <div>
                  <span className="success-text">
                    🎉 Scambio concluso. Le ore sono state trasferite regolarmente.
                  </span>
                  {recensioneFormId !== r.id ? (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm ml-2"
                      onClick={() => setRecensioneFormId(r.id)}
                    >
                      ⭐ Lascia una recensione
                    </button>
                  ) : (
                    <form
                      onSubmit={(e) => handleInviaRecensione(r.id, e)}
                      className="form-recensione mt-2"
                    >
                      <div className="form-group">
                        <label>Voto (1-5 stelle):</label>
                        <select
                          className="form-control"
                          value={voto}
                          onChange={(e) => setVoto(Number(e.target.value))}
                        >
                          <option value={5}>⭐⭐⭐⭐⭐ (5/5 Eccellente)</option>
                          <option value={4}>⭐⭐⭐⭐ (4/5 Molto buono)</option>
                          <option value={3}>⭐⭐⭐ (3/5 Buono)</option>
                          <option value={2}>⭐⭐ (2/5 Sufficiente)</option>
                          <option value={1}>⭐ (1/5 Scarso)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Commento:</label>
                        <input
                          type="text"
                          className="form-control"
                          value={commento}
                          onChange={(e) => setCommento(e.target.value)}
                          placeholder="Come è andata l'esperienza di scambio?"
                        />
                      </div>
                      <div className="btn-group">
                        <button type="submit" className="btn btn-primary btn-sm">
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
        ))}
      </div>
    </div>
  );
};
