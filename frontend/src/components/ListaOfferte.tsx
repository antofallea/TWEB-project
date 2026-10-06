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
      <div className="spinner-center" style={{ flexDirection: 'column', gap: '1rem' }}>
        <div className="spinner" />
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
          Caricamento offerte della comunità…
        </p>
      </div>
    );
  }

  if (offerte.length === 0) {
    return (
      <div className="offerte-empty">
        <span className="empty-icon">🔍</span>
        <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: 'var(--gray-700)' }}>
          Nessuna offerta trovata
        </h3>
        <p>Prova a modificare i filtri o la parola chiave di ricerca.</p>
      </div>
    );
  }

  return (
    <div className="lista-offerte-section">
      <div className="lista-offerte-header">
        <h2>Offerte disponibili</h2>
        <span className="offerte-count">{offerte.length}</span>
      </div>

      <div className="offerte-grid">
        {offerte.map((offerta, index) => (
          <CardOfferta
            key={offerta.id}
            offerta={offerta}
            isOwner={offerta.offerenteId === currentUserId}
            onSelect={onSelectOfferta}
            animationDelay={Math.min(index * 60, 400)}
          />
        ))}
      </div>
    </div>
  );
};
