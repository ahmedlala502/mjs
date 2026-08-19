import React from 'react';
import { DatabaseStore } from '@/lib/db/store';
import { Building2, UtensilsCrossed, MapPin, Sparkles, Layers } from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';

export default function ControlClientsPage() {
  const store = DatabaseStore.getInstance();
  const clients = store.getClients();
  const brands = store.getBrands();

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-[#5842E3] uppercase tracking-wider mb-1">
          <Building2 className="w-4 h-4" />
          <span>Client Organizations & Brand Directory</span>
        </div>
        <h1 className="text-3xl font-black text-gray-950 tracking-tight">Clients & Brands</h1>
      </div>

      {clients.map(client => {
        const clientBrands = brands.filter(b => b.client_id === client.id);
        const totalViews = clientBrands.reduce((s, b) => s + (b.metadata.views || 0), 0);
        const totalReach = clientBrands.reduce((s, b) => s + (b.metadata.reach || 0), 0);

        return (
          <div key={client.id} className="p-8 rounded-3xl bg-white border border-gray-200/80 shadow-xs space-y-6">
            {/* Client Top Card */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#5842E3] to-[#7965F2] text-white flex items-center justify-center font-black text-lg">
                  {client.name.substring(0, 3).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-black text-gray-950">{client.name}</h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                      {client.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{client.industry} • {client.country}</p>
                </div>
              </div>

              <div className="flex items-center gap-6 text-right">
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase">Portfolio Views</div>
                  <div className="text-xl font-black text-gray-950">{MetricEngine.formatCompact(totalViews)}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase">Total Reach</div>
                  <div className="text-xl font-black text-gray-950">{MetricEngine.formatCompact(totalReach)}</div>
                </div>
              </div>
            </div>

            {/* Brands Grid */}
            <div>
              <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#5842E3]" />
                <span>Associated Brands ({clientBrands.length})</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {clientBrands.map(b => (
                  <div key={b.id} className="p-4 rounded-2xl bg-gray-50/80 border border-gray-100 flex items-center justify-between">
                    <div>
                      <div className="font-extrabold text-sm text-gray-900">{b.name}</div>
                      <div className="text-xs text-gray-500">{b.metadata.type || 'Fine Dining'} • {b.metadata.venues || 1} venue</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-gray-950">{MetricEngine.formatCompact(b.metadata.views)}</div>
                      <div className="text-[10px] text-gray-400 font-bold">Views</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
