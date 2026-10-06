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
      {/* Page hero with decorative elements */}
      <div className="page-hero animate-slide-up">
        <h1 className="page-title">Bacheca delle Competenze</h1>
        <p className="page-lead">
          Esplora cosa offrono i tuoi vicini di quartiere.{' '}
          Richiedi un servizio in cambio delle tue ore!
        </p>
      </div>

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
