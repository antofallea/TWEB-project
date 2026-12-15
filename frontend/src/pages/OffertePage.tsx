import React, { useState, useEffect } from 'react';
import type { Offerta, Categoria } from '../types';
import * as offerteApi from '../api/offerte';
import { useAuth } from '../contexts/AuthContext';
import { FiltriOfferte } from '../components/FiltriOfferte';
import { ListaOfferte } from '../components/ListaOfferte';
import { DettaglioOffertaModal } from '../components/DettaglioOffertaModal';

export const OffertePage: React.FC = () => {
  const { user } = useAuth();

  const [categorie, setCategorie] = useState<Categoria[]>([]);
  const [offerte, setOfferte] = useState<Offerta[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCatId, setSelectedCatId] = useState<number | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedOfferta, setSelectedOfferta] = useState<Offerta | null>(null);

  useEffect(() => {
    offerteApi
      .getCategorie()
      .then(setCategorie)
      .catch((err) => console.error('Errore caricamento categorie:', err));
  }, []);

  const fetchOfferte = async () => {
    setLoading(true);
    try {
      const data = await offerteApi.getOfferte(selectedCatId, searchTerm);
      setOfferte(data);
    } catch (err) {
      console.error('Errore caricamento offerte:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOfferte();
  }, [selectedCatId, searchTerm]);

  const handleResetFiltri = () => {
    setSelectedCatId(undefined);
    setSearchTerm('');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Bacheca Offerte</h1>
        <p>Consulta le disponibilità dei membri della comunità o cerca per categoria e parole chiave.</p>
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
