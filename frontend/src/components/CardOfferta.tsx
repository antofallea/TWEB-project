import React from 'react';
import type { Offerta } from '../types';
import { GlowCard } from './GlowCard';

interface CardOffertaProps {
  offerta: Offerta;
  isOwner: boolean;
  onSelect: (offerta: Offerta) => void;
  animationDelay?: number;
}

export const CardOfferta: React.FC<CardOffertaProps> = ({
  offerta,
  isOwner,
  onSelect,
  animationDelay = 0,
}) => {
  return (
    <GlowCard
      className="offerta-card"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="offerta-card-header">
        <span className="categoria-tag">{offerta.categoriaNome}</span>
        <span className="ore-tag">⏱ {offerta.oreStimate}h</span>
      </div>

      <h3 className="offerta-card-title">{offerta.titolo}</h3>

      <p className="offerta-card-desc">
        {offerta.descrizione.length > 130
          ? `${offerta.descrizione.substring(0, 130)}…`
          : offerta.descrizione}
      </p>

      <div className="offerta-card-footer">
        <div className="offerente-info">
          <span className="offerente-avatar">👤</span>
          <span className="offerente-name">
            {offerta.offerenteNome}
            {isOwner && <em className="badge-tu"> (Tu)</em>}
          </span>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onSelect(offerta)}
        >
          {isOwner ? 'Vedi dettagli' : 'Richiedi servizio'}
        </button>
      </div>
    </GlowCard>
  );
};
