import React from 'react';

interface EmptyStateProps {
  title: string;
  text?: string;
  icon?: string;
  variant?: string;
  children?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, text, children }) => (
  <div className="empty-state">
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {children}
  </div>
);
