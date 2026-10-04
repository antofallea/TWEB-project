import React from 'react';
import type { Offerta } from '../types';
import { CardOfferta } from './CardOfferta';

interface ListaOfferteProps {
  offerte: Offerta[];
  loading: boolean;
  currentUserId?: number;
  onSelectOfferta: (offerta: Offerta) => void;
}

/**
 * Componente ListaOfferte:
 * Fratello di FiltriOfferte all'interno di OffertePage.
 * Riceve dal genitore la lista filtrata e visualizza le tessere delle offerte.
 */
export const ListaOfferte: React.FC<ListaOfferteProps> = ({
  offerte,
  loading,
  currentUserId,
  onSelectOfferta,
}) => {
  if (loading) {
    return (
      <div className="offerte-loading">
        <div className="spinner"></div>
        <p>Caricamento offerte della comunità...</p>
      </div>
    );
  }

  if (offerte.length === 0) {
    return (
      <div className="offerte-empty">
        <span className="empty-icon">🔍</span>
        <h3>Nessuna offerta trovata</h3>
        <p>Prova a modificare i filtri o la parola chiave di ricerca.</p>
      </div>
    );
  }

  return (
    <div className="lista-offerte-section">
      <div className="lista-offerte-header">
        <h2>Offerte disponibili ({offerte.length})</h2>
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
    </div>
  );
};
