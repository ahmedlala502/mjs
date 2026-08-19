'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  FileSpreadsheet,
  PlusCircle,
  ShieldCheck,
  History,
  Eye,
  Settings,
  ChevronRight,
  Layers
} from 'lucide-react';
import { ThemeToggle } from '../ThemeToggle';

export const ControlSidebar: React.FC = () => {
  const pathname = usePathname();

  const mainNav = [
    { label: 'Dashboard', path: '/control', icon: LayoutDashboard },
    { label: 'Clients & Brands', path: '/control/clients', icon: Building2 },
    { label: 'Reports', path: '/control/reports', icon: FileSpreadsheet },
    { label: 'New Report Builder', path: '/control/reports/new', icon: PlusCircle },
    { label: 'Quality Control', path: '/control/quality', icon: ShieldCheck },
    { label: 'Audit Log', path: '/control/audit', icon: History },
  ];

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col justify-between p-5 shrink-0 min-h-screen border-r border-gray-800">
      <div className="space-y-8">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#5842E3] to-[#7965F2] flex items-center justify-center text-white font-black text-base shadow-md shadow-[#5842E3]/20">
            GC
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-white tracking-tight">TryGC Control</span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-[#5842E3]/30 text-[#7965F2]">
                Admin
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-medium">Reporting & Governance</p>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="space-y-1">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500 px-3 mb-2">
            Operations
          </div>
          {mainNav.map(item => {
            const isActive = pathname === item.path || (item.path !== '/control' && pathname.startsWith(item.path));
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#5842E3] text-white shadow-md shadow-[#5842E3]/20'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5" />}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Client Quick Switcher & User Profile */}
      <div className="space-y-4 pt-6 border-t border-gray-800">
        <Link
          href="/report/mgs-q3-2026"
          target="_blank"
          className="flex items-center justify-between p-3 rounded-2xl bg-gray-800/60 hover:bg-gray-800 text-gray-300 hover:text-white text-xs font-bold transition-all border border-gray-700/50 group"
        >
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#EB6834]" />
            <span>Open MGS Live Report</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        <div className="flex items-center justify-between gap-3 px-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#5842E3] text-white flex items-center justify-center font-bold text-xs shrink-0">
              TA
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">TryGC Lead Analyst</div>
              <div className="text-[10px] text-gray-400 truncate">analyst@trygc.com</div>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
};
