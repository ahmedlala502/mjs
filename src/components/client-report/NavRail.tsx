'use client';

import React, { useEffect, useState } from 'react';

interface NavRailProps {
  sections: { id: string; label: string }[];
}

/**
 * Right-edge section navigation rail with scrollspy.
 */
export const NavRail: React.FC<NavRailProps> = ({ sections }) => {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id || '');

  useEffect(() => {
    const handleScroll = () => {
      let current = sections[0]?.id || '';
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) {
          current = section.id;
        }
      }
      setActiveId(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  return (
    <nav className="navrail" aria-label="Section navigation">
      {sections.map(section => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className={activeId === section.id ? 'active' : ''}
          aria-label={section.label}
        >
          <span>{section.label}</span>
        </a>
      ))}
    </nav>
  );
};
