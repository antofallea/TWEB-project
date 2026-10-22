import React from 'react';

interface EmptyStateProps {
  icon: string;
  title: string;
  text?: string;
  variant?: 'box' | 'plain';
  children?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, text, variant = 'box', children }) => (
  <div className={variant === 'box' ? 'empty-box' : 'offerte-empty'} role="status">
    <span className="empty-icon" aria-hidden="true">{icon}</span>
    <h4>{title}</h4>
    {text && <p>{text}</p>}
    {children}
  </div>
);
