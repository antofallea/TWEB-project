import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/ui';

interface CountUpProps {
  value: number;
  decimals?: number;
  duration?: number;
}

// Animates from the previously shown value to the new one (ease-out cubic)
export const CountUp: React.FC<CountUpProps> = ({ value, decimals = 1, duration = 800 }) => {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    fromRef.current = value;
    if (prefersReducedMotion() || from === value) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (value - from) * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <>{display.toFixed(decimals)}</>;
};
