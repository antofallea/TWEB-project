import React from 'react';

interface CountUpProps {
  value: number;
  decimals?: number;
  duration?: number;
}

export const CountUp: React.FC<CountUpProps> = ({ value, decimals = 1 }) => {
  return <>{value.toFixed(decimals)}</>;
};
