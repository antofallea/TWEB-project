import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import type { Segnalazione, Categoria, StatoSegnalazione } from '../types';
import * as moderazioneApi from '../api/moderazione';
import * as offerteApi from '../api/offerte';
import { CardSegnalazione } from '../components/CardSegnalazione';
import { GestioneCategorie } from '../components/GestioneCategorie';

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
        <div className="alert alert-danger">
          Accesso riservato: solo gli utenti con ruolo MODERATORE possono accedere a questa sezione.
        </div>
      </div>
    );
  }

  return (
    <div className="page-container moderatore-page">
      <div className="page-hero moderatore-hero animate-slide-up">
        <h1 className="page-title">🛡️ Pannello di Moderazione</h1>
        <p className="page-lead">
          Gestione della sicurezza della comunità, delle segnalazioni e delle categorie di servizio.
        </p>
      </div>

      <div className="tabs-nav">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'segnalazioni' ? 'active' : ''}`}
          onClick={() => setActiveTab('segnalazioni')}
        >
          🚩 Segnalazioni ({segnalazioni.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'categorie' ? 'active' : ''}`}
          onClick={() => setActiveTab('categorie')}
        >
          🏷️ Categorie ({categorie.length})
        </button>
      </div>

      <div className="tab-pane-container">
        {activeTab === 'segnalazioni' && (
          <div className="segnalazioni-tab">
            <div className="filtro-stato-bar">
              <label htmlFor="filtro-stato-segnalazioni">Filtra per stato:</label>
              <select
                id="filtro-stato-segnalazioni"
                className="form-control form-control-sm"
                value={statoFiltro}
                onChange={(e) => setStatoFiltro(e.target.value as any)}
              >
                <option value="APERTA">Solo Aperte</option>
                <option value="ARCHIVIATA">Archiviate</option>
                <option value="">Tutte le segnalazioni</option>
              </select>
            </div>

            {loading ? (
              <div className="spinner-center"><div className="spinner"></div></div>
            ) : segnalazioni.length === 0 ? (
              <div className="empty-box">
                <p>Nessuna segnalazione trovata con lo stato selezionato.</p>
              </div>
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
