import React from 'react';

/* ─── Inline styles for elements that vary only slightly from global CSS ─── */
const heroStyle: React.CSSProperties = {
  position: 'relative',
  overflow: 'hidden',
};

const decorDotStyle = (top: string, left: string, size: number, opacity: number): React.CSSProperties => ({
  position: 'absolute',
  top,
  left,
  width: size,
  height: size,
  borderRadius: '50%',
  background: 'var(--primary)',
  opacity,
  pointerEvents: 'none',
});

interface OfferteHeroProps {
  count: number;
}

/** Decorative hero section for the Offerte page */
export const OfferteHero: React.FC<OfferteHeroProps> = ({ count }) => (
  <div className="page-hero animate-slide-up" style={heroStyle}>
    {/* Decorative dots */}
    <span style={decorDotStyle('-8px', '-16px', 80, 0.06)} />
    <span style={decorDotStyle('20px', '96%', 40, 0.05)} />

    <h1 className="page-title">Bacheca delle Competenze</h1>
    <p className="page-lead">
      Esplora cosa offrono i tuoi vicini di quartiere.{' '}
      <strong style={{ color: 'var(--primary)' }}>Scambia ore, non denaro.</strong>
    </p>
    {count > 0 && (
      <p style={{ marginTop: '0.5rem', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
        {count} offert{count === 1 ? 'a' : 'e'} disponibil{count === 1 ? 'e' : 'i'}
      </p>
    )}
  </div>
);
