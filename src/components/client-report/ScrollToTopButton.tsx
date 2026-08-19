'use client';

import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export const ScrollToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    let last = window.scrollY > 400;
    const measure = () => {
      ticking = false;
      const next = window.scrollY > 400;
      if (next !== last) {
        last = next;
        setVisible(next);
      }
    };
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`totop ${visible ? 'show' : ''}`}
      aria-label="Back to top"
    >
      <ArrowUp className="w-4 h-4 text-[var(--text-2)]" />
    </button>
  );
};
