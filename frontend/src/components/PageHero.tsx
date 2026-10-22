import React from 'react';

interface PageHeroProps {
  icon: string;
  eyebrow?: string;
  title: string;
  lead?: React.ReactNode;
  variant?: 'green' | 'purple';
  aside?: React.ReactNode;
}

export const PageHero: React.FC<PageHeroProps> = ({ icon, eyebrow, title, lead, variant = 'green', aside }) => (
  <header className={`page-hero${variant === 'purple' ? ' page-hero--purple' : ''}`}>
    <span className="page-hero-icon" aria-hidden="true">{icon}</span>
    <div className="page-hero-text">
      {eyebrow && <span className="page-hero-eyebrow">{eyebrow}</span>}
      <h1 className="page-title">{title}</h1>
      {lead && <p className="page-lead">{lead}</p>}
    </div>
    {aside && <div className="page-hero-aside">{aside}</div>}
  </header>
);
