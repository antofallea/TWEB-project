import React, { useState, useEffect, useCallback } from 'react';
import type { RichiestaScambio } from '../types';
import * as scambiApi from '../api/scambi';
import { useAuth } from '../contexts/AuthContext';
import { TabRicevute } from '../components/TabRicevute';
import { TabInviate } from '../components/TabInviate';

/**
 * RichiestePage:
 * Gestisce il ciclo di vita degli scambi per il membro.
 *
 * Dimostra il requisito di "AGGIORNAMENTO DATI DI UN COMPONENTE CONTEMPORANEAMENTE VISIBILE":
 * Quando l'utente clicca "Conferma svolgimento" all'interno di TabInviate,
 * viene generata una PATCH al server che trasferisce le ore.
 * Alla risposta positiva, viene invocata refreshUser() di AuthContext:
 * il componente SaldoBadge (all'interno della NavBar sempre visibile sullo schermo)
 * si aggiorna immediatamente mostrando il nuovo saldo ore calcolato dal server!
 */
export const RichiestePage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'ricevute' | 'inviate'>('ricevute');

  const [ricevute, setRicevute] = useState<RichiestaScambio[]>([]);
  const [inviate, setInviate] = useState<RichiestaScambio[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTutto = useCallback(async () => {
    setLoading(true);
    try {
      const [rRicevute, rInviate] = await Promise.all([
        scambiApi.getRichiesteRicevute(),
        scambiApi.getRichiesteInviate(),
      ]);
      setRicevute(rRicevute);
      setInviate(rInviate);
    } catch (err) {
      console.error('Errore caricamento richieste:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTutto();
  }, [fetchTutto]);

  const handleExchangeConfirmed = async () => {
    // 1. Rinfresca il saldo ore globale (aggiorna la NavBar SaldoBadge contemporaneamente)
    await refreshUser();
    // 2. Ricarica le richieste per aggiornare lo stato a COMPLETATA
    await fetchTutto();
  };

  return (
    <div className="page-container richieste-page">
      <div className="page-hero">
        <h1 className="page-title">I Miei Scambi</h1>
        <p className="page-lead">
          Segui le richieste ricevute sui tuoi servizi e quelle che hai inviato ad altri membri.
        </p>
      </div>

      <div className="tabs-nav">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'ricevute' ? 'active' : ''}`}
          onClick={() => setActiveTab('ricevute')}
        >
          📥 Richieste Ricevute ({ricevute.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'inviate' ? 'active' : ''}`}
          onClick={() => setActiveTab('inviate')}
        >
          📤 Richieste Inviate ({inviate.length})
        </button>
      </div>

      <div className="tab-pane-container">
        {activeTab === 'ricevute' ? (
          <TabRicevute
            richieste={ricevute}
            loading={loading}
            onRefresh={fetchTutto}
          />
        ) : (
          <TabInviate
            richieste={inviate}
            loading={loading}
            onRefresh={fetchTutto}
            onExchangeConfirmed={handleExchangeConfirmed}
          />
        )}
      </div>
    </div>
  );
};
