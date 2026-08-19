import React from 'react';
import Link from 'next/link';
import { DatabaseStore } from '@/lib/db/store';
import {
  FileSpreadsheet,
  Building2,
  Users,
  Eye,
  PlusCircle,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Clock,
  Layers,
  History
} from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';

export default function ControlDashboardPage() {
  const store = DatabaseStore.getInstance();
  const clients = store.getClients();
  const reports = store.getReports();
  const brands = store.getBrands();
  const influencers = store.getInfluencers();
  const auditLogs = store.getAuditLogs();

  const activeReports = reports.filter(r => r.status === 'published');
  const draftReports = reports.filter(r => r.status === 'draft' || r.status === 'internal_review');

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#5842E3] mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TryGC Reporting Operations</span>
          </div>
          <h1 className="text-3xl font-black text-gray-950 tracking-tight">
            Control Center Dashboard
          </h1>
        </div>

        <Link
          href="/control/reports/new"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#5842E3] text-white font-bold text-xs hover:bg-[#4330B8] transition-all shadow-md shadow-[#5842E3]/20"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Build New Client Report</span>
        </Link>
      </div>

      {/* Operational KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase text-gray-400">Total Clients</span>
            <Building2 className="w-4 h-4 text-[#5842E3]" />
          </div>
          <div className="text-3xl font-black text-gray-950">{clients.length}</div>
          <p className="text-xs text-gray-500 mt-1">MGS Group active</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase text-gray-400">Hospitality Brands</span>
            <Layers className="w-4 h-4 text-[#EB6834]" />
          </div>
          <div className="text-3xl font-black text-gray-950">{brands.length}</div>
          <p className="text-xs text-gray-500 mt-1">15 normalized entities</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase text-gray-400">Published Reports</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-gray-950">{activeReports.length}</div>
          <p className="text-xs text-emerald-600 font-semibold mt-1">Live client contracts</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase text-gray-400">Vetted Creators</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-3xl font-black text-gray-950">{influencers.length}</div>
          <p className="text-xs text-gray-500 mt-1">VIP & Elite profiles</p>
        </div>
      </div>

      {/* Reports Pipeline Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-gray-950">Active Client Reports</h2>
          <Link href="/control/reports" className="text-xs font-bold text-[#5842E3] hover:underline">
            View All Reports
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map(report => {
            const client = clients.find(c => c.id === report.client_id);
            return (
              <div
                key={report.id}
                className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-black uppercase text-[#5842E3] bg-[#5842E3]/10 px-2.5 py-1 rounded-lg">
                      {client?.name || 'Client'}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {report.status}
                    </span>
                  </div>

                  <h3 className="text-base font-black text-gray-950 mb-1">{report.name}</h3>
                  <p className="text-xs font-mono text-gray-500 mb-4">/report/{report.slug}</p>

                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-6">
                    <span>{report.reporting_period_start} — {report.reporting_period_end}</span>
                    <span>•</span>
                    <span>Version {report.latest_published_version_id ? 'v1.0' : 'Draft'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                  <Link
                    href={`/control/reports/${report.id}/builder`}
                    className="flex-1 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold text-center transition-colors"
                  >
                    Open Builder
                  </Link>
                  <Link
                    href={`/report/${report.slug}`}
                    target="_blank"
                    className="flex-1 py-2 rounded-xl bg-[#5842E3] hover:bg-[#4330B8] text-white text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>View Client View</span>
                    <Eye className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Audit Timeline Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-gray-950">Recent Publication & Governance Events</h2>
          <Link href="/control/audit" className="text-xs font-bold text-[#5842E3] hover:underline">
            View Audit Log
          </Link>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs space-y-4">
          {auditLogs.slice(0, 5).map(event => (
            <div key={event.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#5842E3] flex items-center justify-center font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-gray-900">{event.action}</div>
                  <div className="text-[11px] text-gray-500">By {event.actor_name} • Entity: {event.entity_type}</div>
                </div>
              </div>
              <div className="text-xs font-mono text-gray-400">
                {new Date(event.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
