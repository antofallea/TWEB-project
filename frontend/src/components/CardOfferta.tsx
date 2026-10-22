import React from 'react';
import type { Offerta } from '../types';
import { GlowCard } from './GlowCard';
import { Avatar } from './Avatar';

interface CardOffertaProps {
  offerta: Offerta;
  isOwner: boolean;
  onSelect: (offerta: Offerta) => void;
}

export const CardOfferta: React.FC<CardOffertaProps> = ({ offerta, isOwner, onSelect }) => (
  <GlowCard className="offerta-card">
    <div className="offerta-card-header">
      <span className="categoria-tag">{offerta.categoriaNome}</span>
      <span className="ore-tag" title="Durata stimata">⏱ {offerta.oreStimate}h</span>
    </div>

    <h3 className="offerta-card-title">{offerta.titolo}</h3>

    <p className="offerta-card-desc">{offerta.descrizione}</p>

    <div className="offerta-card-footer">
      <div className="offerente-info">
        <Avatar name={offerta.offerenteNome} />
        <span className="offerente-name">
          {offerta.offerenteNome}
          {isOwner && <em className="badge-tu">Tu</em>}
        </span>
      </div>

      <button type="button" className="btn btn-primary btn-sm" onClick={() => onSelect(offerta)}>
        {isOwner ? 'Vedi dettagli' : 'Richiedi'}
        <span className="card-cta-arrow" aria-hidden="true">→</span>
      </button>
    </div>
  </GlowCard>
);
