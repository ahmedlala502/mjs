'use client';

import React from 'react';
import { ShieldCheck, AlertTriangle, XCircle, CheckCircle2, Award } from 'lucide-react';
import { QualityReport } from '@/lib/publishing/quality-validator';

interface QualityScorecardProps {
  qualityReport: QualityReport;
}

export const QualityScorecard: React.FC<QualityScorecardProps> = ({ qualityReport }) => {
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">Critical Gate</span>;
      case 'warning':
        return <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">Warning</span>;
      default:
        return <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">Info</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Score Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-gray-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl shadow-sm ${
            qualityReport.score >= 90
              ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
              : qualityReport.score >= 70
              ? 'bg-amber-50 text-amber-600 border border-amber-200'
              : 'bg-rose-50 text-rose-600 border border-rose-200'
          }`}>
            {qualityReport.score}%
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black text-gray-950">Pre-Publish Quality Score</h3>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                qualityReport.canPublish
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {qualityReport.canPublish ? 'Ready to Publish' : 'Publishing Blocked'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Passed {qualityReport.passedChecks} of {qualityReport.totalChecks} automated integrity & metadata checks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs font-bold text-gray-400 uppercase">Critical Gates</div>
            <div className={`text-sm font-black ${qualityReport.criticalFailures === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {qualityReport.criticalFailures} Failing
            </div>
          </div>
        </div>
      </div>

      {/* Checks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {qualityReport.checks.map(check => (
          <div
            key={check.id}
            className={`p-5 rounded-2xl border transition-all ${
              check.passed
                ? 'bg-white border-gray-200/80'
                : check.severity === 'critical'
                ? 'bg-rose-50/50 border-rose-200'
                : 'bg-amber-50/50 border-amber-200'
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5">
                {check.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : check.severity === 'critical' ? (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                )}
                <h4 className="text-xs font-black text-gray-900">{check.name}</h4>
              </div>
              {getSeverityBadge(check.severity)}
            </div>

            <p className="text-xs text-gray-600 pl-7 leading-relaxed">{check.message}</p>

            {check.details && check.details.length > 0 && (
              <div className="mt-2 pl-7">
                <div className="text-[10px] font-bold text-gray-400 uppercase">Details:</div>
                <div className="text-[11px] text-gray-500 font-mono">
                  {check.details.slice(0, 3).join(', ')}
                  {check.details.length > 3 && ` +${check.details.length - 3} more`}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
