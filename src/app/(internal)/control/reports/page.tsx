import React from 'react';
import Link from 'next/link';
import { DatabaseStore } from '@/lib/db/store';
import { FileSpreadsheet, PlusCircle, Eye, ShieldCheck, History, ArrowRight } from 'lucide-react';

export default function ControlReportsPage() {
  const store = DatabaseStore.getInstance();
  const reports = store.getReports();
  const clients = store.getClients();

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#5842E3] uppercase tracking-wider mb-1">
            <FileSpreadsheet className="w-4 h-4" />
            <span>Client Reports Registry</span>
          </div>
          <h1 className="text-3xl font-black text-gray-950 tracking-tight">Reports Management</h1>
        </div>

        <Link
          href="/control/reports/new"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#5842E3] text-white font-bold text-xs hover:bg-[#4330B8] transition-all shadow-md shadow-[#5842E3]/20"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Report Wizard</span>
        </Link>
      </div>

      <div className="space-y-4">
        {reports.map(report => {
          const client = clients.find(c => c.id === report.client_id);
          return (
            <div
              key={report.id}
              className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-black uppercase text-[#5842E3] bg-[#5842E3]/10 px-2.5 py-0.5 rounded-md">
                    {client?.name}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {report.status}
                  </span>
                </div>
                <h3 className="text-lg font-black text-gray-950">{report.name}</h3>
                <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                  <span>URL: /report/{report.slug}</span>
                  <span>•</span>
                  <span>Flight: {report.reporting_period_start} — {report.reporting_period_end}</span>
                  <span>•</span>
                  <span>Created by {report.created_by}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <Link
                  href={`/control/reports/${report.id}/versions`}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Versions</span>
                </Link>
                <Link
                  href={`/control/reports/${report.id}/builder`}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-all"
                >
                  Open Builder
                </Link>
                <Link
                  href={`/report/${report.slug}`}
                  target="_blank"
                  className="px-5 py-2.5 rounded-xl bg-[#5842E3] text-white text-xs font-bold hover:bg-[#4330B8] transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <span>Client View</span>
                  <Eye className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
