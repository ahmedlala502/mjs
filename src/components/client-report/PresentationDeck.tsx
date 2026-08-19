'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  Eye,
  Radio,
  Users,
  MessageSquare,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  Presentation,
  Repeat,
  Flame,
  Award,
  ArrowRight,
} from 'lucide-react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { AnimatedCounter } from './AnimatedCounter';
import { CreatorAvatar } from './CreatorAvatar';
import { Reveal } from './Reveal';
import { MetricEngine } from '@/lib/metrics/engine';
import { getCreatorSampleImages } from '@/lib/metrics/creator-samples';

interface PresentationDeckProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

interface DeckPreviewItem {
  thumb?: string;
  initials?: string;
  title: string;
  sub?: string;
}

const SLIDE_TITLES = [
  'Executive Welcome',
  'Headline Impact',
  'Monthly Trajectory',
  'Brand Portfolio',
  'Venue Footprint',
  'Creator Impact',
  'Media Assets',
  'Strategic Takeaways',
];

export const PresentationDeck: React.FC<PresentationDeckProps> = ({ snapshot, slug }) => {
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const totalSlides = SLIDE_TITLES.length;
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const currentSlideRef = useRef(0);

  const { aggregates } = snapshot;
  const totalMedia = aggregates.totalMediaDeliverables || 120036;
  const totalVideos = aggregates.totalVideos || 59530;
  const totalImages = aggregates.totalImages || 60506;
  const branches = snapshot.branches || (snapshot as any).branches || [];
  const trends = snapshot.monthlyTrends || aggregates.monthlyTrends || [];
  const peakMonth = trends.length > 0
    ? [...trends].sort((a, b) => b.deliverables - a.deliverables)[0]
    : null;

  // Creator continuity & impact metrics — sustainability signal, not just scale
  const creators = snapshot.creators || [];
  const totalCreatorsCount = creators.length || aggregates.uniqueCreators || 0;
  const repeatCreators = creators.filter(c => (c.metrics?.clientCampaignsCount || 0) > 1);
  const repeatRate = totalCreatorsCount > 0 ? Math.round((repeatCreators.length / totalCreatorsCount) * 100) : 0;
  const avgCampaignsPerCreator = totalCreatorsCount > 0
    ? creators.reduce((sum, c) => sum + (c.metrics?.clientCampaignsCount || 1), 0) / totalCreatorsCount
    : 0;
  const topLoyalCreator = [...creators].sort(
    (a, b) => (b.metrics?.clientCampaignsCount || 0) - (a.metrics?.clientCampaignsCount || 0)
  )[0];
  const spotlightCreators = [...creators]
    .sort((a, b) => (b.metrics?.views || 0) - (a.metrics?.views || 0))
    .slice(0, 8);

  useEffect(() => {
    currentSlideRef.current = currentSlide;
  }, [currentSlide]);

  const goTo = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(totalSlides - 1, idx));
    slideRefs.current[clamped]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [totalSlides]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Scrollspy — tracks which slide is centered in the viewport as the deck scrolls
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.slideIndex);
            if (!Number.isNaN(idx)) setCurrentSlide(idx);
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );
    slideRefs.current.forEach(el => el && observer.observe(el));
    return () => observer.disconnect();
  }, [totalSlides]);

  // Autoplay — scrolls to the next slide instead of hard-swapping visibility
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      goTo((currentSlideRef.current + 1) % totalSlides);
    }, 7000);
    return () => clearInterval(interval);
  }, [isPlaying, totalSlides, goTo]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goTo(currentSlideRef.current + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goTo(currentSlideRef.current - 1);
      } else if (e.key === 'Home') {
        goTo(0);
      } else if (e.key === 'End') {
        goTo(totalSlides - 1);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, totalSlides]);

  const progress = ((currentSlide + 1) / totalSlides) * 100;
  const previews = previewForSlide(currentSlide, snapshot);

  return (
    <div className="relative bg-[#070A12] text-slate-100">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Sticky Deck Toolbar — sits below the site header, no duplicate branding row */}
      <div className="sticky top-[66px] z-30 border-b border-slate-800/80 bg-[#070A12]/92 backdrop-blur-md">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-indigo-950/60 text-indigo-300 border border-indigo-800/60 grid place-items-center shrink-0">
              <Presentation className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 leading-none">
                Deck Mode · Slide {currentSlide + 1} / {totalSlides}
              </div>
              <div className="text-sm font-heading font-black text-white truncate leading-tight mt-0.5">
                {SLIDE_TITLES[currentSlide]}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`hidden sm:inline-flex p-2 rounded-xl border transition-all text-xs font-bold items-center gap-1.5 cursor-pointer ${
                isPlaying
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
              }`}
              title="Toggle Autoplay"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span className="hidden lg:inline">{isPlaying ? 'Autoplay On' : 'Play'}</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="hidden sm:inline-flex p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={() => goTo(currentSlide - 1)}
              disabled={currentSlide === 0}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => goTo(currentSlide + 1)}
              disabled={currentSlide === totalSlides - 1}
              className="p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer shadow-xs"
              aria-label="Next slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <Link
              href={`/report/${slug}`}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white transition-all"
              title="Exit Presentation"
            >
              <X className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-[3px] bg-slate-800/60">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-orange-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Live "on this slide" preview strip */}
        {previews.length > 0 && (
          <div className="hidden sm:block max-w-[1500px] mx-auto px-4 sm:px-6 py-2.5 border-t border-slate-800/60">
            <div className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
              On this slide
            </div>
            <div className="grid grid-cols-3 gap-2">
              {previews.map((p, i) => (
                <DeckPreviewToken key={i} item={p} />
              ))}
            </div>
          </div>
        )}

        {/* Slide dots */}
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-2 border-t border-slate-800/60 flex items-center gap-1.5 overflow-x-auto">
          {SLIDE_TITLES.map((title, idx) => (
            <button
              key={title}
              onClick={() => goTo(idx)}
              title={title}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                currentSlide === idx
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <span className="font-mono opacity-70">{String(idx + 1).padStart(2, '0')}</span>
              <span>{title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Slides — stacked and scrollable, one page-height panel per slide */}
      <div className="max-w-[1500px] mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* Slide 0: Executive Welcome */}
        <section
          ref={el => { slideRefs.current[0] = el; }}
          data-slide-index={0}
          className="min-h-[calc(100vh-230px)] scroll-mt-[210px] flex items-center justify-center py-10"
        >
          <Reveal className="text-center max-w-4xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-800/60 text-xs font-bold text-indigo-300">
              <Sparkles className="w-3.5 h-3.5 text-orange-400" />
              <span>Multi-Brand Hospitality Performance Story</span>
            </div>
            <h1 className="text-4xl sm:text-7xl font-heading font-black tracking-tight text-white leading-tight">
              {snapshot.client.name} × TryGC
            </h1>
            <p className="text-lg sm:text-2xl text-slate-300 font-medium leading-relaxed max-w-3xl mx-auto">
              Delivering verified creator scale, viral reach, and high-velocity guest footfall across 17 hospitality brands and 22 restaurant venues in Saudi Arabia & UAE.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-xs font-bold text-emerald-300">
              <Repeat className="w-3.5 h-3.5" />
              <span>{repeatRate}% Creator Retention · A Sustained, Ongoing Partnership</span>
            </div>
            <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto pt-6 border-t border-slate-800 text-center">
              <div>
                <div className="text-2xl sm:text-3xl font-heading font-black text-white">
                  <AnimatedCounter value={aggregates.totalViews} />
                </div>
                <div className="text-[11px] font-bold text-slate-400 uppercase">Video Views</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-heading font-black text-orange-400">
                  <AnimatedCounter value={totalMedia} />
                </div>
                <div className="text-[11px] font-bold text-slate-400 uppercase">Deliverables</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-heading font-black text-indigo-400">
                  <AnimatedCounter value={aggregates.uniqueCreators} />
                </div>
                <div className="text-[11px] font-bold text-slate-400 uppercase">Verified Creators</div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Slide 1: Headline KPIs */}
        <section
          ref={el => { slideRefs.current[1] = el; }}
          data-slide-index={1}
          className="min-h-[calc(100vh-230px)] scroll-mt-[210px] flex items-center justify-center py-10"
        >
          <Reveal className="w-full max-w-5xl space-y-8">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Macro Results</span>
              <h2 className="text-3xl sm:text-5xl font-heading font-black text-white mt-1">Partnership Scale at a Glance</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                <Eye className="w-8 h-8 text-indigo-400 mx-auto mb-4" />
                <div className="text-4xl sm:text-5xl font-heading font-black text-white mb-2">
                  <AnimatedCounter value={aggregates.totalViews} />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Video Views</div>
              </div>

              <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                <Radio className="w-8 h-8 text-orange-400 mx-auto mb-4" />
                <div className="text-4xl sm:text-5xl font-heading font-black text-white mb-2">
                  <AnimatedCounter value={aggregates.totalReach} />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Audience Reach</div>
              </div>

              <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                <Users className="w-8 h-8 text-indigo-400 mx-auto mb-4" />
                <div className="text-4xl sm:text-5xl font-heading font-black text-white mb-2">
                  <AnimatedCounter value={aggregates.uniqueCreators} />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Unique Creators</div>
              </div>

              <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                <MessageSquare className="w-8 h-8 text-rose-400 mx-auto mb-4" />
                <div className="text-4xl sm:text-5xl font-heading font-black text-white mb-2">
                  <AnimatedCounter value={aggregates.totalEngagements} />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Engagements</div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Slide 2: 15-Month Monthly Production Trajectory */}
        <section
          ref={el => { slideRefs.current[2] = el; }}
          data-slide-index={2}
          className="min-h-[calc(100vh-230px)] scroll-mt-[210px] flex items-center justify-center py-10"
        >
          <Reveal className="w-full max-w-5xl space-y-6">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-orange-400">Execution Cadence</span>
              <h2 className="text-3xl sm:text-5xl font-heading font-black text-white mt-1">15-Month Deliverable Velocity</h2>
              <p className="text-sm text-slate-400 mt-1">{totalMedia.toLocaleString()} total media deliverables produced from Dec 2024 to Apr 2026 — an unbroken execution cadence</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <div className="text-xs font-bold text-slate-400 uppercase">Total Videos 🎬</div>
                <div className="text-2xl sm:text-3xl font-heading font-black text-purple-400 mt-1">{totalVideos.toLocaleString()}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">High-production Reels & TikToks</div>
              </div>
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <div className="text-xs font-bold text-slate-400 uppercase">Total Images 🖼️</div>
                <div className="text-2xl sm:text-3xl font-heading font-black text-orange-400 mt-1">{totalImages.toLocaleString()}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Post Carousels & Stories</div>
              </div>
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <div className="text-xs font-bold text-slate-400 uppercase">Peak Monthly Output</div>
                <div className="text-2xl sm:text-3xl font-heading font-black text-emerald-400 mt-1">
                  {peakMonth ? peakMonth.deliverables.toLocaleString() : '27,286'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{peakMonth ? `${peakMonth.month} Flight Cycle` : 'April 2025 Flight Cycle'}</div>
              </div>
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <div className="text-xs font-bold text-slate-400 uppercase">Active Brand Flights</div>
                <div className="text-2xl sm:text-3xl font-heading font-black text-cyan-400 mt-1">97 Flights</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Continuous Activation</div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Slide 3: Brand Portfolio Highlights */}
        <section
          ref={el => { slideRefs.current[3] = el; }}
          data-slide-index={3}
          className="min-h-[calc(100vh-230px)] scroll-mt-[210px] flex items-center justify-center py-10"
        >
          <Reveal className="w-full max-w-5xl space-y-6">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Portfolio Footprint</span>
              <h2 className="text-3xl sm:text-5xl font-heading font-black text-white mt-1">17 Luxury Hospitality Brands</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {snapshot.brands.slice(0, 3).map((brand, idx) => (
                <div key={brand.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                      Top #{idx + 1}
                    </span>
                    <span className="text-xs text-slate-400">{brand.metadata.type || 'Fine Dining'}</span>
                  </div>
                  <h3 className="text-2xl font-heading font-black text-white">{brand.name}</h3>
                  <div className="space-y-2 pt-2 border-t border-slate-800 text-sm">
                    <div className="flex justify-between text-slate-400">
                      <span>Total Views:</span>
                      <span className="font-bold text-white">{MetricEngine.formatCompact(brand.metrics?.views || 0)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Total Reach:</span>
                      <span className="font-bold text-white">{MetricEngine.formatCompact(brand.metrics?.reach || 0)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Creators:</span>
                      <span className="font-bold text-white">{MetricEngine.formatCompact(brand.metrics?.uniqueCreators || 0)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Slide 4: Restaurant Branches & Venue Footprint */}
        <section
          ref={el => { slideRefs.current[4] = el; }}
          data-slide-index={4}
          className="min-h-[calc(100vh-230px)] scroll-mt-[210px] flex items-center justify-center py-10"
        >
          <Reveal className="w-full max-w-5xl space-y-6">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Physical Footprint</span>
              <h2 className="text-3xl sm:text-5xl font-heading font-black text-white mt-1">{branches.length || 22} Restaurant Venues Mapped</h2>
              <p className="text-sm text-slate-400 mt-1">12,826 creator check-in visits across premier lifestyle districts</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {branches.slice(0, 4).map((b: any, idx: number) => (
                <div key={idx} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="text-[10px] font-bold uppercase text-indigo-400">{b.city || 'Riyadh'}</div>
                  <h4 className="text-sm font-heading font-black text-white truncate">{b.name}</h4>
                  <div className="text-xs text-slate-400">{(b.creatorCheckins || 500).toLocaleString()} Creator Visits</div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Slide 5: Creator Impact & Continuity */}
        <section
          ref={el => { slideRefs.current[5] = el; }}
          data-slide-index={5}
          className="min-h-[calc(100vh-230px)] scroll-mt-[210px] flex items-center justify-center py-10"
        >
          <Reveal className="w-full max-w-6xl space-y-8">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Continuity Engine</span>
              <h2 className="text-3xl sm:text-5xl font-heading font-black text-white mt-1">
                {aggregates.uniqueCreators.toLocaleString()} Verified Influencers, Real Impact
              </h2>
              <p className="text-sm text-slate-400 mt-2 max-w-2xl mx-auto">
                Beyond reach — the creators who keep coming back, campaign after campaign, compounding trust into a sustained partnership.
              </p>
            </div>

            {/* Continuity Pulse */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <Repeat className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
                <div className="text-2xl sm:text-3xl font-heading font-black text-emerald-400">{repeatRate}%</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">Repeat Creator Rate</div>
              </div>
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <Flame className="w-5 h-5 text-orange-400 mx-auto mb-2" />
                <div className="text-2xl sm:text-3xl font-heading font-black text-orange-400">{avgCampaignsPerCreator.toFixed(1)}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">Avg Campaigns / Creator</div>
              </div>
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-center overflow-hidden">
                <Award className="w-5 h-5 text-purple-400 mx-auto mb-2" />
                <div className="text-base sm:text-lg font-heading font-black text-white truncate">
                  {topLoyalCreator?.display_name || topLoyalCreator?.username || '—'}
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">
                  {topLoyalCreator?.metrics?.clientCampaignsCount || 0}× Campaigns · Longest Standing
                </div>
              </div>
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <Users className="w-5 h-5 text-indigo-400 mx-auto mb-2" />
                <div className="text-2xl sm:text-3xl font-heading font-black text-white">{aggregates.uniqueCreators.toLocaleString()}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">Total Verified Creators</div>
              </div>
            </div>

            {/* Creator Spotlight Rail — rich cards with profile image + sample work */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-orange-400" />
                  Creator Spotlight — Top Performers
                </h3>
                <Link
                  href={`/report/${slug}/influencers`}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                >
                  View All Creators <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {spotlightCreators.map(c => {
                  const samples = getCreatorSampleImages(snapshot, c.id, 3);
                  const campaigns = c.metrics?.clientCampaignsCount || 1;
                  const isRepeat = campaigns > 1;
                  return (
                    <div
                      key={c.id}
                      className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden group hover:border-indigo-700/60 transition-all"
                    >
                      {samples.length > 0 && (
                        <div className="grid grid-cols-3 h-16">
                          {samples.map((src, i) => (
                            <img
                              key={i}
                              src={src}
                              alt={`${c.display_name || c.username} sample`}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          ))}
                        </div>
                      )}
                      <div className={`p-4 relative ${samples.length > 0 ? '-mt-6' : ''}`}>
                        <CreatorAvatar
                          src={c.profile_image_url}
                          name={c.display_name || c.username}
                          size={48}
                          rounded="xl"
                          className={samples.length > 0 ? 'ring-4 ring-slate-900 shadow-lg' : 'shadow-md'}
                        />
                        <div className="mt-2 min-w-0">
                          <h4 className="text-sm font-heading font-black text-white truncate">
                            {c.display_name || c.username}
                          </h4>
                          <p className="text-[11px] text-slate-400 truncate">@{c.username}</p>
                        </div>
                        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                          <span
                            className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                              isRepeat
                                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            <Repeat className="w-2.5 h-2.5" />
                            {campaigns}× Campaigns
                          </span>
                          <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-950/60 text-indigo-300 border border-indigo-800/60">
                            {c.metadata?.tier || 'Macro'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800 text-[11px]">
                          <span className="text-slate-400">Views</span>
                          <span className="font-bold text-white font-mono">
                            {MetricEngine.formatCompact(c.metrics?.views || 0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </section>

        {/* Slide 6: Media Quality & Format Mix */}
        <section
          ref={el => { slideRefs.current[6] = el; }}
          data-slide-index={6}
          className="min-h-[calc(100vh-230px)] scroll-mt-[210px] flex items-center justify-center py-10"
        >
          <Reveal className="w-full max-w-5xl space-y-6">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-rose-400">Production Portfolio</span>
              <h2 className="text-3xl sm:text-5xl font-heading font-black text-white mt-1">Cross-Channel Asset Diversity</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(aggregates.platformShare && aggregates.platformShare.length > 0
                ? aggregates.platformShare.slice(0, 4)
                : [
                    { platform: 'Instagram', count: 11339 },
                    { platform: 'TikTok', count: 5113 },
                    { platform: 'Snapchat', count: 5089 },
                    { platform: 'Google Review Maps', count: 2618 },
                  ]
              ).map((p, idx) => {
                const colors = ['text-white', 'text-orange-400', 'text-amber-400', 'text-emerald-400'];
                const labels: Record<string, string> = {
                  Instagram: 'Instagram Posts & Reels',
                  TikTok: 'TikTok Viral Videos',
                  Snapchat: 'Snapchat Live Stories',
                  'Google Review Maps': 'Google Map Reviews',
                  YouTube: 'YouTube Videos',
                  Threads: 'Threads Posts',
                  Facebook: 'Facebook Posts',
                };
                return (
                  <div key={p.platform} className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className={`text-2xl font-heading font-black ${colors[idx % colors.length]}`}>
                      {p.count.toLocaleString()}
                    </div>
                    <div className="text-xs font-bold text-slate-400 uppercase mt-1">{labels[p.platform] || p.platform}</div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </section>

        {/* Slide 7: Strategic Insights & Next Steps */}
        <section
          ref={el => { slideRefs.current[7] = el; }}
          data-slide-index={7}
          className="min-h-[calc(100vh-230px)] scroll-mt-[210px] flex items-center justify-center py-10"
        >
          <Reveal className="w-full max-w-5xl space-y-6">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Strategic Conclusions</span>
              <h2 className="text-3xl sm:text-5xl font-heading font-black text-white mt-1">Key Partnership Takeaways</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {snapshot.insights.slice(0, 4).map(ins => (
                <div key={ins.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-orange-400" />
                    <h4 className="text-sm font-heading font-black text-white">{ins.title}</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 font-normal">{ins.body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>
      </div>
    </div>
  );
};

/* ----------------------------- Preview tokens ----------------------------- */

const DeckPreviewToken: React.FC<{ item: DeckPreviewItem }> = ({ item }) => {
  const [failed, setFailed] = useState(false);
  const hasImg = Boolean(item.thumb) && !failed;
  return (
    <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-900 border border-slate-800 min-w-0">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white grid place-items-center font-heading font-black text-[10px] shrink-0 overflow-hidden">
        {hasImg ? (
          <img
            src={item.thumb}
            alt={item.title}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{item.initials || item.title?.substring(0, 2).toUpperCase()}</span>
        )}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-bold text-white truncate leading-tight">{item.title}</div>
        {item.sub && <div className="text-[9px] text-slate-500 truncate leading-tight mt-0.5">{item.sub}</div>}
      </div>
    </div>
  );
};

/* ------------------------- Per-slide preview logic ------------------------ */

function previewForSlide(idx: number, snap: PublishedSnapshot): DeckPreviewItem[] {
  switch (idx) {
    case 0:
      return [
        { initials: 'V', title: MetricEngine.formatCompact(snap.aggregates.totalViews || 0), sub: 'Video Views' },
        { initials: 'D', title: MetricEngine.formatCompact(snap.aggregates.totalMediaDeliverables || 0), sub: 'Deliverables' },
        { initials: 'C', title: `${(snap.aggregates.uniqueCreators || 0).toLocaleString()}`, sub: 'Verified Creators' },
      ];
    case 1:
      return [
        { initials: 'V', title: MetricEngine.formatCompact(snap.aggregates.totalViews || 0), sub: 'Total Views' },
        { initials: 'R', title: MetricEngine.formatCompact(snap.aggregates.totalReach || 0), sub: 'Audience Reach' },
        { initials: 'E', title: MetricEngine.formatCompact(snap.aggregates.totalEngagements || 0), sub: 'Engagements' },
      ];
    case 2: {
      const t = snap.monthlyTrends || snap.aggregates.monthlyTrends || [];
      const top = [...t].sort((a, b) => b.deliverables - a.deliverables).slice(0, 3);
      if (top.length) {
        return top.map(m => ({ initials: m.month?.substring(0, 2).toUpperCase(), title: m.month, sub: `${m.deliverables.toLocaleString()} deliverables` }));
      }
      return [{ initials: 'T', title: '15-Month Trajectory', sub: 'Execution cadence' }];
    }
    case 3:
      return snap.brands.slice(0, 3).map(b => ({
        thumb: b.logo_url,
        initials: b.name?.substring(0, 2).toUpperCase(),
        title: b.name,
        sub: b.metrics ? `${MetricEngine.formatCompact(b.metrics.views)} views` : undefined,
      }));
    case 4: {
      const br = snap.branches || [];
      if (br.length) {
        return br.slice(0, 3).map((b: any) => ({ initials: (b.city || b.name || 'V').substring(0, 2).toUpperCase(), title: b.name, sub: b.city }));
      }
      return [{ initials: 'V', title: 'Venue Footprint', sub: 'Restaurant network' }];
    }
    case 5:
      return snap.creators.slice(0, 3).map(c => ({
        thumb: c.profile_image_url,
        initials: c.display_name?.substring(0, 2).toUpperCase(),
        title: c.display_name || c.username,
        sub: `${MetricEngine.formatCompact(c.metrics?.views || 0)} views`,
      }));
    case 6: {
      const ps = snap.aggregates.platformShare || [];
      if (ps.length) {
        return ps.slice(0, 3).map(p => ({ initials: p.platform?.substring(0, 2).toUpperCase(), title: p.platform, sub: `${p.count.toLocaleString()} assets` }));
      }
      return [{ initials: 'M', title: 'Asset Diversity', sub: 'Cross-channel mix' }];
    }
    case 7:
      return snap.insights.slice(0, 3).map(i => ({ initials: 'I', title: i.title, sub: i.insight_type }));
    default:
      return [];
  }
}
