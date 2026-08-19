'use client';

import React, { useState } from 'react';
import { MapPin, Search } from 'lucide-react';

interface BranchExplorerProps {
  branches: {
    name: string;
    city: string;
    state: string;
    creatorCheckins: number;
    campaignCount: number;
  }[];
}

export const BranchExplorer: React.FC<BranchExplorerProps> = ({ branches }) => {
  const [search, setSearch] = useState<string>('');
  const [cityFilter, setCityFilter] = useState<string>('all');

  const cities = ['all', ...Array.from(new Set(branches.map(b => b.city).filter(Boolean)))];

  const totalCheckins = branches.reduce((acc, b) => acc + (b.creatorCheckins || 0), 0);

  const filtered = branches.filter(b => {
    if (cityFilter !== 'all' && b.city.toLowerCase() !== cityFilter.toLowerCase()) return false;
    if (search) {
      const q = search.toLowerCase();
      return b.name.toLowerCase().includes(q) || b.city.toLowerCase().includes(q) || b.state.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Search & City Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search venue or branch location (e.g. KAFD, Laysen Valley, Diriyah)..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[11px] font-bold text-slate-400 uppercase mr-1">City:</span>
          {cities.map(c => (
            <button
              key={c}
              onClick={() => setCityFilter(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                cityFilter === c
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {c === 'all' ? 'All Cities' : c}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Branch Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((b, idx) => {
          const share = totalCheckins > 0 ? ((b.creatorCheckins / totalCheckins) * 100).toFixed(1) : '0';
          return (
            <div
              key={idx}
              className="card-luxury p-5 rounded-2xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-800/60">
                    {b.city}
                  </span>
                  <span className="text-xs font-bold text-slate-400 font-mono">
                    #{idx + 1}
                  </span>
                </div>

                <h4 className="text-sm font-heading font-black text-slate-900 dark:text-white mb-1 line-clamp-1">{b.name}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-orange-500" />
                  <span>{b.state}, Saudi Arabia</span>
                </p>
              </div>

              <div className="space-y-3 mt-4">
                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-center">
                  <div>
                    <div className="text-[9px] font-bold text-slate-400 uppercase">Creator Visits</div>
                    <div className="text-sm font-heading font-black text-slate-900 dark:text-white mt-0.5">
                      {b.creatorCheckins.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] font-bold text-slate-400 uppercase">Flights</div>
                    <div className="text-sm font-heading font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {b.campaignCount}
                    </div>
                  </div>
                </div>

                {/* Progress bar of check-in share */}
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1">
                    <span>Share of Footfall</span>
                    <span className="text-slate-700 dark:text-slate-300 font-semibold">{share}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-600 to-orange-500 h-full rounded-full"
                      style={{ width: `${Math.max(6, Number(share) * 3)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
