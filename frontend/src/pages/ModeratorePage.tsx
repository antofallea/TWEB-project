import React, { useState, useEffect } from 'react';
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

  const fetchSegnalazioni = async () => {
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
  };

  const fetchCategorie = async () => {
    try {
      const data = await offerteApi.getCategorie();
      setCategorie(data);
    } catch (err) {
      console.error('Errore caricamento categorie:', err);
    }
  };

  useEffect(() => {
    fetchSegnalazioni();
  }, [statoFiltro]);

  useEffect(() => {
    fetchCategorie();
  }, []);

  if (user?.ruolo !== 'MODERATORE') {
    return (
      <div className="page-container">
        <div className="alert alert-danger">
          Accesso riservato: solo gli utenti con ruolo MODERATORE possono accedere a questa sezione.
        </div>
      </div>
    );
  }

  return (
    <div className="page-container moderatore-page">
      <PageHero
        title="Pannello Moderatore"
        lead="Gestione delle segnalazioni e delle categorie."
      />

      <TabsNav
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'segnalazioni', label: 'Segnalazioni', count: segnalazioni.length },
          { id: 'categorie', label: 'Categorie', count: categorie.length },
        ]}
      />

      <div className="tab-pane-container" key={activeTab}>
        {activeTab === 'segnalazioni' && (
          <div className="segnalazioni-tab">
            <div className="filtro-stato-bar">
              <span className="toolbar-label">Filtra per stato</span>
              <div className="chip-group">
                {STATO_FILTRI.map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    className={`chip ${statoFiltro === f.value ? 'active' : ''}`}
                    onClick={() => setStatoFiltro(f.value)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="spinner-center">
                <div className="spinner" />
                Caricamento segnalazioni...
              </div>
            ) : segnalazioni.length === 0 ? (
              <EmptyState
                title="Tutto in ordine"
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
