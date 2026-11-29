import React from 'react';
import { getInitials } from '../utils/ui';

interface AvatarProps {
  name: string;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ name, className = 'avatar' }) => (
  <span className={className} title={name} aria-hidden="true">
    {getInitials(name)}
  </span>
);
