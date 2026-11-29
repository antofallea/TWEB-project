import React from 'react';

interface PageHeroProps {
  icon?: string;
  eyebrow?: string;
  title: string;
  lead?: React.ReactNode;
  variant?: 'green' | 'purple';
  aside?: React.ReactNode;
}

export const PageHero: React.FC<PageHeroProps> = ({ title, lead, aside }) => (
  <header className="page-header">
    <h1 className="page-title">{title}</h1>
    {lead && <p className="page-lead">{lead}</p>}
    {aside && <div className="page-aside">{aside}</div>}
  </header>
);
