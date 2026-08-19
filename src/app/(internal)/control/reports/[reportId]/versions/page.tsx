import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DatabaseStore } from '@/lib/db/store';
import { History, ShieldCheck, ArrowLeft, RefreshCw, Eye } from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';

interface VersionsPageProps {
  params: Promise<{ reportId: string }>;
}

export default async function VersionsPage({ params }: VersionsPageProps) {
  const { reportId } = await params;
  const store = DatabaseStore.getInstance();
  const report = store.getReportById(reportId);

  if (!report) {
    notFound();
  }

  const versions = store.getReportVersions(report.id);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/control/reports"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-gray-900 mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Reports</span>
        </Link>
        <div className="flex items-center gap-2 text-xs font-bold text-[#5842E3] uppercase tracking-wider mb-1">
          <History className="w-4 h-4" />
          <span>Immutable Version Contract</span>
        </div>
        <h1 className="text-3xl font-black text-gray-950 tracking-tight">
          Publication Version History
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Audit trail of published snapshots for <span className="font-bold text-gray-900">{report.name}</span>.
        </p>
      </div>

      {/* Version List */}
      <div className="space-y-4">
        {versions.map(v => {
          const isLatest = report.latest_published_version_id === v.id;
          const { aggregates } = v.snapshot;
          return (
            <div
              key={v.id}
              className={`p-8 rounded-3xl bg-white border transition-all ${
                isLatest ? 'border-[#5842E3] shadow-md shadow-[#5842E3]/10' : 'border-gray-200/80 shadow-xs'
              }`}
            >
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-gray-100 pb-6 mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-black text-white bg-[#5842E3] px-3 py-1 rounded-xl">
                      Version {v.version_number}.0
                    </span>
                    {isLatest && (
                      <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Active Live Client Version
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 font-medium">
                    Published by <span className="font-bold text-gray-800">{v.published_by}</span> on{' '}
                    {new Date(v.published_at).toLocaleString()} • Snapshot ID: <code className="font-mono text-gray-600">{v.id}</code>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href={`/report/${report.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 text-gray-800 text-xs font-bold hover:bg-gray-200"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Public Route</span>
                  </Link>
                </div>
              </div>

              {/* Snapshot Metrics Frozen Data */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-center">
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Frozen Views</div>
                  <div className="text-xl font-black text-gray-950 mt-1">
                    {MetricEngine.formatCompact(aggregates.totalViews)}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-center">
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Frozen Reach</div>
                  <div className="text-xl font-black text-gray-950 mt-1">
                    {MetricEngine.formatCompact(aggregates.totalReach)}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-center">
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Included Brands</div>
                  <div className="text-xl font-black text-gray-950 mt-1">
                    {v.snapshot.brands.length} Brands
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-center">
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Curated Creators</div>
                  <div className="text-xl font-black text-gray-950 mt-1">
                    {v.snapshot.creators.length} Creators
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
