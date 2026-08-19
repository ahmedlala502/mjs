'use client';

import React, { useEffect, useState } from 'react';
import { MetricEngine } from '@/lib/metrics/engine';

interface AnimatedCounterProps {
  value: number | null | undefined;
  compact?: boolean;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  compact = true,
  prefix = '',
  suffix = '',
  className = ''
}) => {
  const [displayValue, setDisplayValue] = useState<number | null>(null);

  useEffect(() => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset on prop change
      setDisplayValue(null);
      return;
    }

    // Check prefers-reduced-motion
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(value);
      return;
    }

    let start = 0;
    const duration = 1200; // ms
    const startTime = performance.now();

    const updateCounter = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easeOut * value);
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        setDisplayValue(value);
      }
    };

    requestAnimationFrame(updateCounter);
  }, [value]);

  if (value === null || value === undefined || Number.isNaN(value)) {
    return <span className={`text-gray-400 font-medium ${className}`}>—</span>;
  }

  const formatted = compact
    ? MetricEngine.formatCompact(displayValue ?? value)
    : (displayValue ?? value).toLocaleString();

  return (
    <span className={`tabular-nums font-bold tracking-tight ${className}`}>
      {prefix}{formatted}{suffix}
    </span>
  );
};
