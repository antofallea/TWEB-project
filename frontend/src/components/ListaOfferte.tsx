import React from 'react';
import type { Offerta } from '../types';
import { CardOfferta } from './CardOfferta';
import { EmptyState } from './EmptyState';

interface ListaOfferteProps {
  offerte: Offerta[];
  loading: boolean;
  currentUserId?: number;
  onSelectOfferta: (offerta: Offerta) => void;
  onResetFiltri?: () => void;
}

export const ListaOfferte: React.FC<ListaOfferteProps> = ({
  offerte,
  loading,
  currentUserId,
  onSelectOfferta,
  onResetFiltri,
}) => {
  if (loading) {
    return (
      <div className="loading-state">
        <p>Caricamento offerte in corso...</p>
      </div>
    );
  }

  if (offerte.length === 0) {
    return (
      <EmptyState
        title="Nessuna offerta trovata"
        text="Prova a modificare i filtri o la parola chiave di ricerca."
      >
        {onResetFiltri && (
          <button type="button" className="btn btn-outline" onClick={onResetFiltri}>
            Mostra tutte le offerte
          </button>
        )}
      </EmptyState>
    );
  }

  return (
    <section className="lista-offerte-section" aria-labelledby="offerte-heading">
      <div className="lista-offerte-header">
        <h2 id="offerte-heading">Offerte disponibili</h2>
        <span className="offerte-count">
          {offerte.length} {offerte.length === 1 ? 'risultato' : 'risultati'}
        </span>
      </div>

      <div className="offerte-grid">
        {offerte.map((offerta) => (
          <CardOfferta
            key={offerta.id}
            offerta={offerta}
            isOwner={offerta.offerenteId === currentUserId}
            onSelect={onSelectOfferta}
          />
        ))}
      </div>
    </section>
  );
};
