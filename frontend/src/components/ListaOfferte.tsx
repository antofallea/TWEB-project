import React from 'react';
import type { Offerta } from '../types';
import { CardOfferta } from './CardOfferta';
import { SkeletonCard } from './SkeletonCard';
import { Reveal } from './Reveal';

interface ListaOfferteProps {
  offerte: Offerta[];
  loading: boolean;
  currentUserId?: number;
  onSelectOfferta: (offerta: Offerta) => void;
}

export const ListaOfferte: React.FC<ListaOfferteProps> = ({
  offerte,
  loading,
  currentUserId,
  onSelectOfferta,
}) => {
  if (loading) {
    return (
      <div className="offerte-grid">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (offerte.length === 0) {
    return (
      <div className="offerte-empty" role="status" aria-label="Nessuna offerta trovata">
        <span className="empty-icon" aria-hidden="true">🔍</span>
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
          <Reveal key={offerta.id} delay={Math.min(index * 60, 400)}>
            <CardOfferta
              offerta={offerta}
              isOwner={offerta.offerenteId === currentUserId}
              onSelect={onSelectOfferta}
            />
          </Reveal>
        ))}
      </div>
    </div>
  );
};
