'use client';

import React, { useMemo } from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';

interface PageDef {
  id: string;
  node: React.ReactNode;
}

interface PaginatedReportDeckProps {
  snapshot: PublishedSnapshot;
  slug: string;
  sections: { id: string; label: string }[];
  /** Ordered list of section renderers keyed by section id. */
  renderers: Record<string, () => React.ReactNode>;
}

/**
 * Renders every report section as one continuous, natively-scrollable page —
 * there is no separate in-page header/navigator here, only the site's
 * ClientHeader above. Off-screen sections use `content-visibility: auto`
 * (see .cv-section in globals.css) so the browser skips layout/paint work
 * for whatever isn't near the viewport, without touching what actually
 * renders — full content is still there for SSR, no skeleton pop-in.
 */
export const PaginatedReportDeck: React.FC<PaginatedReportDeckProps> = ({
  sections,
  renderers,
}) => {
  const pages = useMemo<PageDef[]>(
    () =>
      sections
        .filter(s => renderers[s.id])
        .map(s => ({ id: s.id, node: renderers[s.id]() })),
    [sections, renderers]
  );

  if (pages.length === 0) return null;

  return (
    <div className="mx-auto max-w-[1500px] px-4 sm:px-6 pb-10 space-y-2">
      {pages.map(pg => (
        <div key={pg.id} className="cv-section">
          {pg.node}
        </div>
      ))}
    </div>
  );
};
