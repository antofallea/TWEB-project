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
  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <GlowCard
      className="offerta-card transition-all duration-300 hover:shadow-xl"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="offerta-card-header">
        <span className="categoria-tag">{offerta.categoriaNome}</span>
        <span className="ore-tag">⏱️ {offerta.oreStimate}h</span>
      </div>

      <h3 className="offerta-card-title">{offerta.titolo}</h3>

      <p className="offerta-card-desc">
        {offerta.descrizione.length > 130
          ? `${offerta.descrizione.substring(0, 130)}…`
          : offerta.descrizione}
      </p>

      <div className="offerta-card-footer">
        <div className="offerente-info">
          <span className="offerente-avatar font-bold text-xs bg-emerald-100 text-emerald-800" title={offerta.offerenteNome}>
            {getInitials(offerta.offerenteNome)}
          </span>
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
