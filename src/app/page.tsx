import Link from 'next/link';
import { Sparkles, ShieldCheck, Layers, BarChart3, ArrowRight, Eye, RefreshCw } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#FBFBFD] via-[#F4F5F8] to-[#EEECFC]/40 dark:from-[#0a0c14] dark:via-[#111422] dark:to-[#1e193d]/40">
      {/* Top Brand Header */}
      <header className="border-b border-gray-200/80 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#5842E3] to-[#7965F2] flex items-center justify-center text-white font-bold text-lg shadow-md shadow-[#5842E3]/20">
              GC
            </div>
            <div>
              <div className="font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>TryGC</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#5842E3]/10 text-[#5842E3]">
                  Enterprise v1.0
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">Grand Community Digital Reporting Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="/control"
              className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-[#5842E3] transition-colors px-3 py-2"
            >
              Control Center
            </Link>
            <Link
              href="/report/mgs-q3-2026"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5842E3] text-white font-semibold text-sm hover:bg-[#4330B8] transition-all shadow-md shadow-[#5842E3]/25"
            >
              <span>View Client Report</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero */}
      <main className="max-w-6xl mx-auto px-6 py-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-semibold text-[#5842E3] mb-8 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#EB6834]" />
          <span>Production-Grade Controlled Publication Architecture</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.15] mb-6">
          Dynamic Client Performance Stories,{' '}
          <span className="gradient-text-purple">Not Static Spreadsheets.</span>
        </h1>

        <p className="max-w-2xl mx-auto text-lg text-gray-600 mb-10 leading-relaxed">
          Transform TryGC influencer campaigns, creator footprints, and cross-platform metrics into an immutable, verified digital performance presentation.
        </p>

        {/* Live Stats Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mb-16">
          <div className="p-4 rounded-2xl bg-white/70 border border-gray-200/70 backdrop-blur-sm">
            <div className="text-2xl font-black text-gray-900 tracking-tight">77.9B</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Verified Views</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/70 border border-gray-200/70 backdrop-blur-sm">
            <div className="text-2xl font-black text-gray-900 tracking-tight">4,100</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Creators</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/70 border border-gray-200/70 backdrop-blur-sm">
            <div className="text-2xl font-black text-gray-900 tracking-tight">17</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Brands</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/70 border border-gray-200/70 backdrop-blur-sm">
            <div className="text-2xl font-black text-gray-900 tracking-tight">120K+</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Deliverables</div>
          </div>
        </div>

        {/* Action Gateways */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-16 text-left">
          {/* External Client Route Card */}
          <Link
            href="/report/mgs-q3-2026"
            className="group relative p-8 rounded-3xl bg-white border border-gray-200 shadow-xl shadow-gray-200/50 hover:border-[#5842E3] transition-all overflow-hidden flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#5842E3]/5 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#5842E3]/10 flex items-center justify-center text-[#5842E3] mb-6 group-hover:bg-[#5842E3] group-hover:text-white transition-all">
                <Eye className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#5842E3]">External Client Surface</span>
              <h3 className="text-xl font-bold text-gray-900 mt-1 mb-2">MGS Group Dynamic Report</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                Explore the live client presentation for MGS Group (15 luxury hospitality brands, 74.5B views, 113+ creators, and interactive campaign comparisons).
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#5842E3]">
              <span>Open Client Presentation</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Internal Control Center Card */}
          <Link
            href="/control"
            className="group relative p-8 rounded-3xl bg-white border border-gray-200 shadow-xl shadow-gray-200/50 hover:border-[#EB6834] transition-all overflow-hidden flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#EB6834]/5 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#EB6834]/10 flex items-center justify-center text-[#EB6834] mb-6 group-hover:bg-[#EB6834] group-hover:text-white transition-all">
                <Layers className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#EB6834]">Internal TryGC Control</span>
              <h3 className="text-xl font-bold text-gray-900 mt-1 mb-2">Report Builder & Governance</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                10-step report builder wizard, section drag-and-drop, creator/content curation, pre-publish quality validator, and immutable version manager.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#EB6834]">
              <span>Launch Control Center</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Feature Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-gray-200/80">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/60 border border-gray-200/60 text-left">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-xs">
              <div className="font-bold text-gray-900">Zero Data Leakage</div>
              <div className="text-gray-500">RLS & Isolated Resolvers</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/60 border border-gray-200/60 text-left">
            <RefreshCw className="w-5 h-5 text-[#5842E3] shrink-0" />
            <div className="text-xs">
              <div className="font-bold text-gray-900">Immutable Versions</div>
              <div className="text-gray-500">Draft changes remain private</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/60 border border-gray-200/60 text-left">
            <BarChart3 className="w-5 h-5 text-[#EB6834] shrink-0" />
            <div className="text-xs">
              <div className="font-bold text-gray-900">0 ≠ Missing Engine</div>
              <div className="text-gray-500">Strict Metric Lineage</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/60 border border-gray-200/60 text-left">
            <Layers className="w-5 h-5 text-indigo-600 shrink-0" />
            <div className="text-xs">
              <div className="font-bold text-gray-900">MGS Fixture Seeded</div>
              <div className="text-gray-500">15 Brands & 74.5B Views</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white/60 py-6 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 TryGC (Grand Community). All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/control/quality" className="hover:text-gray-900">Quality Checks</Link>
            <Link href="/control/audit" className="hover:text-gray-900">Audit Logs</Link>
            <Link href="/report/mgs-q3-2026/presentation" className="hover:text-gray-900">Presentation Deck</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
