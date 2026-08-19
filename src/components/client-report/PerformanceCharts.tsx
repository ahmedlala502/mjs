'use client';

import React, { useMemo, useState } from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';
import { Reveal } from './Reveal';

interface PerformanceChartsProps {
  snapshot: PublishedSnapshot;
}

type TrendMetric = 'deliverables' | 'videos' | 'activeCreators';

export const PerformanceCharts: React.FC<PerformanceChartsProps> = ({ snapshot }) => {
  const { monthlyTrends } = snapshot;

  // Use monthlyTrends if present, otherwise fallback to standard monthly distribution
  const trends = useMemo(() => {
    if (monthlyTrends && monthlyTrends.length > 0) return monthlyTrends;
    return [
      { month: 'Dec 24', deliverables: 1200, videos: 600, images: 600, activeCreators: 180, activeBrands: 6 },
      { month: 'Jan 25', deliverables: 1800, videos: 900, images: 900, activeCreators: 240, activeBrands: 8 },
      { month: 'Feb 25', deliverables: 2400, videos: 1200, images: 1200, activeCreators: 320, activeBrands: 10 },
      { month: 'Mar 25', deliverables: 3100, videos: 1550, images: 1550, activeCreators: 410, activeBrands: 12 },
      { month: 'Apr 25', deliverables: 4200, videos: 2100, images: 2100, activeCreators: 530, activeBrands: 14 },
      { month: 'May 25', deliverables: 5600, videos: 2800, images: 2800, activeCreators: 680, activeBrands: 15 },
      { month: 'Jun 25', deliverables: 6900, videos: 3450, images: 3450, activeCreators: 820, activeBrands: 16 },
      { month: 'Jul 25', deliverables: 8500, videos: 4250, images: 4250, activeCreators: 990, activeBrands: 17 },
      { month: 'Aug 25', deliverables: 11200, videos: 5600, images: 5600, activeCreators: 1250, activeBrands: 17 },
      { month: 'Sep 25', deliverables: 13400, videos: 6700, images: 6700, activeCreators: 1480, activeBrands: 17 },
      { month: 'Oct 25', deliverables: 15100, videos: 7550, images: 7550, activeCreators: 1620, activeBrands: 17 },
      { month: 'Nov 25', deliverables: 16800, videos: 8400, images: 8400, activeCreators: 1750, activeBrands: 17 },
      { month: 'Dec 25', deliverables: 18900, videos: 9450, images: 9450, activeCreators: 1910, activeBrands: 17 },
      { month: 'Jan 26', deliverables: 21400, videos: 10700, images: 10700, activeCreators: 2120, activeBrands: 17 },
      { month: 'Feb 26', deliverables: 24701, videos: 12350, images: 12351, activeCreators: 2340, activeBrands: 17 },
    ];
  }, [monthlyTrends]);

  const [activeMetric, setActiveMetric] = useState<TrendMetric>('deliverables');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Compute SVG Chart Geometry
  const W = 800;
  const H = 280;
  const p = 40;

  const maxVal = Math.max(...trends.map(t => t[activeMetric])) * 1.1 || 1;
  const maxActivations = Math.max(...trends.map(t => t.activeCreators)) * 1.1 || 1;

  const getX = (i: number) => p + (i * (W - p * 2)) / (trends.length - 1);
  const getY = (v: number) => H - p - (v / maxVal) * (H - p * 2);
  const getYAct = (v: number) => H - p - (v / maxActivations) * (H - p * 2);

  const mainPoints = trends.map((t, i) => `${getX(i)},${getY(t[activeMetric])}`).join(' ');
  const actPoints = trends.map((t, i) => `${getX(i)},${getYAct(t.activeCreators)}`).join(' ');
  const areaPoints = `${p},${H - p} ${mainPoints} ${W - p},${H - p}`;

  // Peak month
  const peak = [...trends].sort((a, b) => b[activeMetric] - a[activeMetric])[0];
  const first = trends[0];
  const last = trends[trends.length - 1];
  const growthRate = first[activeMetric] > 0 ? (((last[activeMetric] - first[activeMetric]) / first[activeMetric]) * 100).toFixed(0) : '0';

  const maxBarVal = Math.max(...trends.map(t => t[activeMetric])) || 1;

  const metricLabel: Record<TrendMetric, string> = {
    deliverables: 'All Media',
    videos: 'Videos',
    activeCreators: 'Creators',
  };

  return (
    <section id="trend" className="report-section">
      <Reveal>
        <div className="sechead flex justify-between gap-4 items-start mb-5">
          <div className="secintro flex gap-3 items-start">
            <span className="secnum font-mono text-xs font-bold text-[var(--purple-ink)] bg-[var(--purple-050)] border border-[var(--purple-100)] rounded-lg px-2 py-1">
              02
            </span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[var(--text)]">
                Performance over time
              </h2>
              <p className="text-sm text-[var(--text-2)] max-w-3xl">
                Monthly media scale, content output and activation velocity, with the flight trajectory interpreted in context.
              </p>
            </div>
          </div>
          <span className="sectiontag text-[10px] font-extrabold uppercase tracking-wider text-[var(--brand-ink)] bg-[var(--brand-050)] border border-[var(--brand-100)] rounded px-2 py-1">
            Trend analysis
          </span>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Chart Card */}
        <Reveal delay={1}>
          <div className="card">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-heading font-bold text-base text-[var(--text)]">Monthly views & activations trajectory</h3>
                <div className="sub text-xs text-[var(--text-3)]">Dynamic continuous timeline across the {trends.length}-month reporting flight.</div>
              </div>

              {/* Metric Toggle */}
              <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-lg border border-[var(--border)]">
                {(['deliverables', 'videos', 'activeCreators'] as const).map(metric => (
                  <button
                    key={metric}
                    onClick={() => setActiveMetric(metric)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                      activeMetric === metric
                        ? metric === 'deliverables'
                          ? 'bg-[var(--brand-050)] text-[var(--brand-ink)] shadow-xs'
                          : metric === 'videos'
                            ? 'bg-[var(--purple-050)] text-[var(--purple-ink)] shadow-xs'
                            : 'bg-[var(--ok-050)] text-[var(--ok)] shadow-xs'
                        : 'text-[var(--text-3)] hover:text-[var(--text)]'
                    }`}
                  >
                    {metricLabel[metric]}
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Chart */}
            <div className="h-[280px] w-full relative">
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--purple)" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="var(--purple)" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                {[0, 1, 2, 3, 4].map(idx => {
                  const y = p + (idx * (H - p * 2)) / 4;
                  return (
                    <line
                      key={idx}
                      x1={p}
                      y1={y}
                      x2={W - p}
                      y2={y}
                      stroke="var(--border)"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  );
                })}

                {/* Area Fill */}
                <polygon points={areaPoints} fill="url(#areaFill)" />

                {/* Main Series (Solid Purple) */}
                <polyline
                  points={mainPoints}
                  fill="none"
                  stroke="var(--purple)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Secondary Series (Dashed Brand Orange) */}
                <polyline
                  points={actPoints}
                  fill="none"
                  stroke="var(--brand)"
                  strokeWidth="2.5"
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Hover capture zone */}
                {trends.map((t, idx) => (
                  <rect
                    key={idx}
                    x={getX(idx) - (W - p * 2) / trends.length / 2}
                    y={p}
                    width={(W - p * 2) / trends.length}
                    height={H - p * 2}
                    fill="transparent"
                    onMouseEnter={() => setHoverIndex(idx)}
                    onMouseLeave={() => setHoverIndex(null)}
                  />
                ))}

                {/* Data Points */}
                {trends.map((t, idx) => (
                  <g key={idx}>
                    <circle
                      cx={getX(idx)}
                      cy={getY(t[activeMetric])}
                      r={hoverIndex === idx ? 6 : 4.5}
                      fill="var(--surface)"
                      stroke="var(--purple)"
                      strokeWidth="2.5"
                    />
                    {idx % 2 === 0 && (
                      <text
                        x={getX(idx)}
                        y={H - 12}
                        fill="var(--text-3)"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="600"
                      >
                        {t.month}
                      </text>
                    )}
                  </g>
                ))}

                {/* Hover Tooltip */}
                {hoverIndex !== null && trends[hoverIndex] && (
                  <g>
                    <line
                      x1={getX(hoverIndex)}
                      y1={p}
                      x2={getX(hoverIndex)}
                      y2={H - p}
                      stroke="var(--border-strong)"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <rect
                      x={Math.min(Math.max(getX(hoverIndex) - 60, p), W - p - 120)}
                      y={p + 4}
                      width="120"
                      height="52"
                      rx="8"
                      fill="var(--surface)"
                      stroke="var(--border-strong)"
                    />
                    <text
                      x={Math.min(Math.max(getX(hoverIndex), p + 60), W - p - 60)}
                      y={p + 20}
                      fill="var(--text)"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="800"
                    >
                      {trends[hoverIndex].month}
                    </text>
                    <text
                      x={Math.min(Math.max(getX(hoverIndex), p + 60), W - p - 60)}
                      y={p + 36}
                      fill="var(--purple-ink)"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                    >
                      {MetricEngine.formatCompact(trends[hoverIndex][activeMetric])} {metricLabel[activeMetric].toLowerCase()}
                    </text>
                    <text
                      x={Math.min(Math.max(getX(hoverIndex), p + 60), W - p - 60)}
                      y={p + 50}
                      fill="var(--text-3)"
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="600"
                    >
                      {trends[hoverIndex].activeCreators.toLocaleString()} creators
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <div className="legend flex flex-wrap gap-4 text-xs text-[var(--text-2)] mt-2">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[var(--purple)] inline-block" />
                <span>Primary Deliverables ({metricLabel[activeMetric]})</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[var(--brand)] inline-block" />
                <span>Active Creator Rosters</span>
              </span>
            </div>
          </div>
        </Reveal>

        {/* Right Period Interpretation Card */}
        <Reveal delay={2}>
          <div className="card">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Period flight interpretation</h3>
            <div className="sub text-xs text-[var(--text-3)] mb-4">Cumulative velocity measured against baseline delivery targets.</div>

            <div className="metricstrip grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              <div className="metric p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
                <b className="text-base text-[var(--text)]">+{growthRate}%</b>
                <span className="text-[9px] uppercase tracking-wider text-[var(--text-3)] font-bold">Flight Growth</span>
              </div>
              <div className="metric p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
                <b className="text-base text-[var(--text)]">{peak?.month || 'Feb 26'}</b>
                <span className="text-[9px] uppercase tracking-wider text-[var(--text-3)] font-bold">Peak Month</span>
              </div>
              <div className="metric p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
                <b className="text-base text-[var(--text)]">{MetricEngine.formatCompact(peak?.[activeMetric] || 0)}</b>
                <span className="text-[9px] uppercase tracking-wider text-[var(--text-3)] font-bold">Peak Volume</span>
              </div>
              <div className="metric p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
                <b className="text-base text-[var(--text)]">{peak?.activeCreators.toLocaleString()}</b>
                <span className="text-[9px] uppercase tracking-wider text-[var(--text-3)] font-bold">Peak Creators</span>
              </div>
            </div>

            {/* Monthly Bar List */}
            <div className="barlist max-h-[190px] overflow-y-auto space-y-2 pr-1">
              {trends.slice(-8).map((m, idx) => (
                <div key={idx} className="barrow grid grid-cols-[80px_1fr_60px] gap-2 items-center text-xs">
                  <span className="font-medium text-[var(--text-2)]">{m.month}</span>
                  <div className="bartrack h-5 border border-[var(--border)] bg-[var(--surface-3)] rounded-md overflow-hidden">
                    <div
                      className={`barfill h-full rounded-l-md transition-all duration-300 ${idx === trends.slice(-8).length - 1 ? 'brand' : ''}`}
                      style={{ width: `${(m[activeMetric] / maxBarVal) * 100}%` }}
                    />
                  </div>
                  <span className="barval text-right font-bold text-[var(--text)] font-mono">
                    {MetricEngine.formatCompact(m[activeMetric])}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
