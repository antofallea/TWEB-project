import React, { useState, useEffect } from 'react';
import type { RichiestaScambio } from '../types';
import * as scambiApi from '../api/scambi';
import { useAuth } from '../contexts/AuthContext';
import { TabRicevute } from '../components/TabRicevute';
import { TabInviate } from '../components/TabInviate';
import { PageHero } from '../components/PageHero';
import { TabsNav } from '../components/TabsNav';

export const RichiestePage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'ricevute' | 'inviate'>('ricevute');

  const [ricevute, setRicevute] = useState<RichiestaScambio[]>([]);
  const [inviate, setInviate] = useState<RichiestaScambio[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTutto = async () => {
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
  };

  useEffect(() => {
    fetchTutto();
  }, []);

  const handleExchangeConfirmed = async () => {
    await refreshUser();
    await fetchTutto();
  };

  return (
    <div className="page-container richieste-page">
      <PageHero
        title="I Miei Scambi"
        lead="Gestisci le richieste ricevute e quelle inviate."
      />

      <TabsNav
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'ricevute', label: 'Richieste Ricevute', count: ricevute.length },
          { id: 'inviate', label: 'Richieste Inviate', count: inviate.length },
        ]}
      />

      <div className="tab-pane-container" key={activeTab}>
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
