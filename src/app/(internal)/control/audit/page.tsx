import React from 'react';
import { DatabaseStore } from '@/lib/db/store';
import { History, ShieldCheck, UserCheck, RefreshCw, FileText } from 'lucide-react';

export default function AuditPage() {
  const store = DatabaseStore.getInstance();
  const logs = store.getAuditLogs();

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-[#5842E3] uppercase tracking-wider mb-1">
          <History className="w-4 h-4" />
          <span>Governance & Traceability</span>
        </div>
        <h1 className="text-3xl font-black text-gray-950 tracking-tight">Audit Log & Change Events</h1>
        <p className="text-sm text-gray-600 mt-1">
          Complete operational audit record tracking report publication, versioning, curation actions, and system modifications.
        </p>
      </div>

      <div className="p-8 rounded-3xl bg-white border border-gray-200/80 shadow-xs space-y-6">
        {logs.map(log => (
          <div key={log.id} className="flex items-start gap-4 pb-6 border-b border-gray-100 last:border-0 last:pb-0">
            <div className="w-10 h-10 rounded-2xl bg-[#5842E3]/10 text-[#5842E3] flex items-center justify-center font-bold shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                <span className="font-black text-sm text-gray-950">{log.action}</span>
                <span className="text-xs font-mono text-gray-400">{new Date(log.created_at).toLocaleString()}</span>
              </div>
              <p className="text-xs text-gray-600">
                Actor: <span className="font-bold text-gray-900">{log.actor_name}</span> • Entity Type: <span className="font-semibold text-gray-800 capitalize">{log.entity_type}</span>
              </p>

              {log.metadata && Object.keys(log.metadata).length > 0 && (
                <pre className="mt-3 p-3 rounded-xl bg-gray-50 border border-gray-200 text-[11px] font-mono text-gray-700 overflow-x-auto">
                  {JSON.stringify(log.metadata, null, 2)}
                </pre>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
