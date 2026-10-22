import React from 'react';

export const SkeletonCard: React.FC = () => (
  <div className="offerta-card skeleton-card" aria-hidden="true">
    <div className="offerta-card-header">
      <span className="skeleton skeleton-line" style={{ width: '38%' }} />
      <span className="skeleton skeleton-line" style={{ width: '16%' }} />
    </div>
    <span className="skeleton skeleton-line skeleton-line--lg" style={{ width: '82%', marginBottom: '0.6rem' }} />
    <span className="skeleton skeleton-line" style={{ width: '100%', marginBottom: '0.45rem' }} />
    <span className="skeleton skeleton-line" style={{ width: '92%', marginBottom: '0.45rem' }} />
    <span className="skeleton skeleton-line" style={{ width: '60%', marginBottom: '1.4rem' }} />
    <div className="offerta-card-footer">
      <span className="skeleton skeleton-line" style={{ width: '40%' }} />
      <span className="skeleton" style={{ width: 84, height: 30, borderRadius: 6 }} />
    </div>
  </div>
);
