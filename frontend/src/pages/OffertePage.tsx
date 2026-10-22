import React, { useState, useEffect, useCallback } from 'react';
import type { Offerta, Categoria } from '../types';
import * as offerteApi from '../api/offerte';
import { useAuth } from '../contexts/AuthContext';
import { FiltriOfferte } from '../components/FiltriOfferte';
import { ListaOfferte } from '../components/ListaOfferte';
import { DettaglioOffertaModal } from '../components/DettaglioOffertaModal';

/**
 * OffertePage:
 * Dimostra il requisito di "COMUNICAZIONE FRA COMPONENTI FRATELLI TRAMITE COMPONENTE GENITORE":
 * FiltriOfferte e ListaOfferte sono entrambi figli diretti di OffertePage.
 * Quando l'utente interagisce con FiltriOfferte (input di testo o selezione categoria),
 * l'evento risale ad OffertePage che aggiorna il proprio stato, effettua la chiamata HTTP al server
 * e passa la nuova lista di offerte al componente fratello ListaOfferte.
 */
export const OffertePage: React.FC = () => {
  const { user } = useAuth();

  const [categorie, setCategorie] = useState<Categoria[]>([]);
  const [offerte, setOfferte] = useState<Offerta[]>([]);
  const [loading, setLoading] = useState(true);

  // Stati condivisi tra i fratelli
  const [selectedCatId, setSelectedCatId] = useState<number | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modale per il dettaglio/richiesta
  const [selectedOfferta, setSelectedOfferta] = useState<Offerta | null>(null);

  // Caricamento categorie all'avvio
  useEffect(() => {
    offerteApi
      .getCategorie()
      .then(setCategorie)
      .catch((err) => console.error('Errore caricamento categorie:', err));
  }, []);

  // Caricamento offerte filtrato
  const fetchOfferte = useCallback(async () => {
    setLoading(true);
    try {
      const data = await offerteApi.getOfferte(selectedCatId, searchTerm);
      setOfferte(data);
    } catch (err) {
      console.error('Errore caricamento offerte:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCatId, searchTerm]);

  useEffect(() => {
    fetchOfferte();
  }, [fetchOfferte]);

  const handleResetFiltri = () => {
    setSelectedCatId(undefined);
    setSearchTerm('');
  };

  return (
    <div className="page-container">
      {/* Dashboard hero with community stats and a decorative "1h = 1h" illustration */}
      <section className="dashboard-hero animate-slide-up" aria-labelledby="hero-title">
        <div className="hero-content">
          <span className="hero-badge-pill">✨ Banca del tempo digitale di comunità</span>
          <h1 id="hero-title" className="hero-headline">
            {user ? `Ciao ${user.nomeCompleto.split(' ')[0]}, scambia competenze,` : 'Scambia competenze,'}{' '}
            <span className="highlight-text">condividi valore</span>
          </h1>
          <p className="hero-subtext">
            Nel nostro quartiere un'ora di lezione vale esattamente quanto un'ora di supporto pratico o digitale.
            Esplora le offerte dei tuoi vicini e valorizza il tempo della comunità!
          </p>
          <div className="hero-stats-row">
            <div className="hero-stat-item">
              <span className="hero-stat-num">{categorie.length || '6+'}</span>
              <span className="hero-stat-desc">Categorie Attive</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-num">1h = 1h</span>
              <span className="hero-stat-desc">Regola di Equità</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-num">100%</span>
              <span className="hero-stat-desc">Scambio Solidale</span>
            </div>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-mini-card hero-mini-card--1">
            <span className="mini-icon">📚</span>
            <div>
              <strong>Ripetizioni di inglese</strong>
              <small>Alice · 1h</small>
            </div>
          </div>
          <div className="hero-coin">1h</div>
          <div className="hero-mini-card hero-mini-card--3">⇄ scambio equo</div>
          <div className="hero-mini-card hero-mini-card--2">
            <span className="mini-icon">🔧</span>
            <div>
              <strong>Riparazione bici</strong>
              <small>Bob · 1h</small>
            </div>
          </div>
        </div>
      </section>

      {/* Componente Fratello 1: FiltriOfferte */}
      <FiltriOfferte
        categorie={categorie}
        selectedCategoriaId={selectedCatId}
        searchTerm={searchTerm}
        onCategoriaChange={setSelectedCatId}
        onSearchChange={setSearchTerm}
        onReset={handleResetFiltri}
      />

      {/* Componente Fratello 2: ListaOfferte */}
      <ListaOfferte
        offerte={offerte}
        loading={loading}
        currentUserId={user?.id}
        onSelectOfferta={setSelectedOfferta}
        onResetFiltri={selectedCatId !== undefined || searchTerm ? handleResetFiltri : undefined}
      />

      {/* Modale Dettaglio e Form Richiesta */}
      {selectedOfferta && (
        <DettaglioOffertaModal
          offerta={selectedOfferta}
          currentUserId={user?.id}
          currentUserSaldo={user?.saldoOre || 0}
          onClose={() => setSelectedOfferta(null)}
          onRichiestaInviata={fetchOfferte}
        />
      )}
    </div>
  );
};
