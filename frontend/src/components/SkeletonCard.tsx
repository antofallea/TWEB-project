import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div className="offerta-card skeleton" style={{ minHeight: '220px' }}>
      <div className="offerta-card-header">
        <span className="categoria-tag skeleton">Loading</span>
        <span className="data-text skeleton">01/01/2023</span>
      </div>
      <h3 className="offerta-titolo skeleton">Titolo Offerta Caricamento</h3>
      <p className="offerta-descrizione skeleton">
        Descrizione dell'offerta che occupa un paio di righe per mostrare il loading.
      </p>
      <div className="offerta-meta skeleton">
        <span>Nome Cognome</span>
        <span>2.0 h</span>
      </div>
      <div className="offerta-actions skeleton">
        <button className="btn skeleton">Caricamento</button>
      </div>
    </div>
  );
};
