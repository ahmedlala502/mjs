import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { ContentGallery } from '@/components/client-report/ContentGallery';
import { Image as ImageIcon, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface ContentPageProps {
  params: Promise<{ secureSlug: string }>;
  searchParams: Promise<{ page?: string }>;
}

const PAGE_SIZE = 200;

export default async function ContentPage({ params, searchParams }: ContentPageProps) {
  const { secureSlug } = await params;
  const { page: pageParam } = await searchParams;
  const result = ClientReportResolver.resolvePublishedReport(secureSlug);

  if (result.status !== 'ok' || !result.snapshot) {
    notFound();
  }

  const { snapshot } = result;
  const totalItems = snapshot.content.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const requestedPage = parseInt(pageParam || '1', 10) || 1;
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);

  // Every one of the 24,701 verified content deliverables is reachable — paginated server-side
  // so each page load stays fast instead of shipping the entire dataset to the browser at once.
  const contentItems = snapshot.content.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const pageHref = (p: number) => `/report/${secureSlug}/content${p > 1 ? `?page=${p}` : ''}`;

  return (
    <div className="shell py-10 space-y-8">
      <div className="border-b border-[var(--border)] pb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--brand-ink)] uppercase tracking-wider mb-2">
          <ImageIcon className="w-4 h-4 text-[var(--brand)]" />
          <span>Full Verified Media Library</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-black text-[var(--text)] tracking-tight">
          {totalItems.toLocaleString()} Verified Content Assets
        </h1>
        <p className="text-sm text-[var(--text-2)] max-w-3xl mt-2 leading-relaxed font-normal">
          High-definition video reels, TikTok discovery clips, and photo carousels published by verified creators across {snapshot.client.name} brands — every deliverable in the published snapshot, browsable page by page.
        </p>
      </div>

      {/* Page-level Navigation (covers the full 24,701-item catalog) */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="text-[var(--text-3)] font-medium">
          Page <span className="font-bold text-[var(--text)]">{currentPage}</span> of{' '}
          <span className="font-bold text-[var(--text)]">{totalPages.toLocaleString()}</span>
          <span className="mx-1.5">·</span>
          Items <span className="font-bold text-[var(--text)]">{((currentPage - 1) * PAGE_SIZE) + 1}</span>
          {'–'}
          <span className="font-bold text-[var(--text)]">{Math.min(currentPage * PAGE_SIZE, totalItems)}</span>
          {' '}of <span className="font-bold text-[var(--brand-ink)]">{totalItems.toLocaleString()}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <PagerLink href={pageHref(1)} disabled={currentPage === 1} label="First page" icon={<ChevronsLeft className="w-4 h-4" />} />
          <PagerLink href={pageHref(currentPage - 1)} disabled={currentPage === 1} label="Previous page" icon={<ChevronLeft className="w-4 h-4" />} />
          <PagerLink href={pageHref(currentPage + 1)} disabled={currentPage === totalPages} label="Next page" icon={<ChevronRight className="w-4 h-4" />} />
          <PagerLink href={pageHref(totalPages)} disabled={currentPage === totalPages} label="Last page" icon={<ChevronsRight className="w-4 h-4" />} />
        </div>
      </div>

      <ContentGallery content={contentItems} itemsPerPage={24} showControls={true} />

      {/* Bottom pager mirrors the top for long-scroll convenience */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <PagerLink href={pageHref(currentPage - 1)} disabled={currentPage === 1} label="Previous page" icon={<ChevronLeft className="w-4 h-4" />} text="Previous" />
          <span className="text-xs font-bold text-[var(--text-3)]">Page {currentPage} of {totalPages}</span>
          <PagerLink href={pageHref(currentPage + 1)} disabled={currentPage === totalPages} label="Next page" icon={<ChevronRight className="w-4 h-4" />} text="Next" trailing />
        </div>
      )}
    </div>
  );
}

interface PagerLinkProps {
  href: string;
  disabled: boolean;
  label: string;
  icon: React.ReactNode;
  text?: string;
  trailing?: boolean;
}

function PagerLink({ href, disabled, label, icon, text, trailing }: PagerLinkProps) {
  const classes = `flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors ${
    disabled ? 'opacity-30 pointer-events-none' : ''
  }`;

  if (disabled) {
    return (
      <span className={classes} aria-disabled="true" aria-label={label}>
        {!trailing && icon}
        {text}
        {trailing && icon}
      </span>
    );
  }

  return (
    <Link href={href} className={classes} aria-label={label}>
      {!trailing && icon}
      {text}
      {trailing && icon}
    </Link>
  );
}
