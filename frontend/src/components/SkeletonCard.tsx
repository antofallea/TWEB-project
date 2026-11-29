import React from 'react';

export const SkeletonCard: React.FC = () => (
  <div className="card loading-card" aria-hidden="true">
    <p>Caricamento...</p>
  </div>
);
