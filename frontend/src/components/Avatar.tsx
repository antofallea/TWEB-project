import React from 'react';
import { avatarStyle, getInitials } from '../utils/ui';

interface AvatarProps {
  name: string;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ name, className = 'avatar' }) => (
  <span className={className} style={avatarStyle(name)} title={name} aria-hidden="true">
    {getInitials(name)}
  </span>
);
