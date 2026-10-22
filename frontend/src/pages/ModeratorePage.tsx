import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import type { Segnalazione, Categoria, StatoSegnalazione } from '../types';
import * as moderazioneApi from '../api/moderazione';
import * as offerteApi from '../api/offerte';
import { CardSegnalazione } from '../components/CardSegnalazione';
import { GestioneCategorie } from '../components/GestioneCategorie';
import { PageHero } from '../components/PageHero';
import { TabsNav } from '../components/TabsNav';
import { EmptyState } from '../components/EmptyState';

const STATO_FILTRI: { value: StatoSegnalazione | ''; label: string }[] = [
  { value: 'APERTA', label: 'Solo Aperte' },
  { value: 'ARCHIVIATA', label: 'Archiviate' },
  { value: '', label: 'Tutte' },
];

export const ModeratorePage: React.FC = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'segnalazioni' | 'categorie'>('segnalazioni');
  const [statoFiltro, setStatoFiltro] = useState<StatoSegnalazione | ''>('APERTA');

  const [segnalazioni, setSegnalazioni] = useState<Segnalazione[]>([]);
  const [categorie, setCategorie] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSegnalazioni = useCallback(async () => {
    setLoading(true);
    try {
      const data = await moderazioneApi.getSegnalazioni(
        statoFiltro === '' ? undefined : statoFiltro
      );
      setSegnalazioni(data);
    } catch (err) {
      console.error('Errore caricamento segnalazioni:', err);
    } finally {
      setLoading(false);
    }
  }, [statoFiltro]);

  const fetchCategorie = useCallback(async () => {
    try {
      const data = await offerteApi.getCategorie();
      setCategorie(data);
    } catch (err) {
      console.error('Errore caricamento categorie:', err);
    }
  }, []);

  useEffect(() => {
    fetchSegnalazioni();
    fetchCategorie();
  }, [fetchSegnalazioni, fetchCategorie]);

  if (user?.ruolo !== 'MODERATORE') {
    return (
      <div className="page-container">
        <div className="alert alert-danger" role="alert">
          Accesso riservato: solo gli utenti con ruolo MODERATORE possono accedere a questa sezione.
        </div>
      </div>
    );
  }

  return (
    <div className="page-container moderatore-page">
      <PageHero
        icon="🛡️"
        variant="purple"
        eyebrow={`Moderatore · ${user.nomeCompleto}`}
        title="Pannello di Moderazione"
        lead="Gestione della sicurezza della comunità, delle segnalazioni e delle categorie di servizio."
      />

      <TabsNav
        label="Sezioni di moderazione"
        variant="purple"
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'segnalazioni', label: 'Segnalazioni', icon: '🚩', count: segnalazioni.length },
          { id: 'categorie', label: 'Categorie', icon: '🏷️', count: categorie.length },
        ]}
      />

      <div className="tab-pane-container" role="tabpanel" key={activeTab}>
        {activeTab === 'segnalazioni' && (
          <div className="segnalazioni-tab">
            <div className="filtro-stato-bar">
              <span className="toolbar-label" id="filtro-stato-label">Filtra per stato</span>
              <div className="chip-group" role="group" aria-labelledby="filtro-stato-label">
                {STATO_FILTRI.map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    className="chip chip--purple"
                    aria-pressed={statoFiltro === f.value}
                    onClick={() => setStatoFiltro(f.value)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="spinner-center" role="status">
                <div className="spinner" />
                Caricamento segnalazioni...
              </div>
            ) : segnalazioni.length === 0 ? (
              <EmptyState
                icon="✅"
                title="Tutto tranquillo"
                text="Nessuna segnalazione trovata con lo stato selezionato."
              />
            ) : (
              <div className="segnalazioni-list">
                {segnalazioni.map((s) => (
                  <CardSegnalazione
                    key={s.id}
                    segnalazione={s}
                    onRefresh={fetchSegnalazioni}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'categorie' && (
          <GestioneCategorie
            categorie={categorie}
            onRefresh={fetchCategorie}
          />
        )}
      </div>
    </div>
  );
};
