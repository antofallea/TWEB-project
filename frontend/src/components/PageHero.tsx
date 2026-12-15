import React from 'react';

interface PageHeroProps {
  title: string;
  lead?: string;
}

export const PageHero: React.FC<PageHeroProps> = ({ title, lead }) => (
  <header className="page-header">
    <h1 className="page-title">{title}</h1>
    {lead && <p className="page-lead">{lead}</p>}
  </header>
);
