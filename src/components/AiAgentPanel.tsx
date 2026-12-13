import React from 'react';
import { Bot, RefreshCw, Sparkles, Wrench } from 'lucide-react';
import type { AiFleetSummary, RepairTechBrief } from '../types/enterprise.ts';

interface FleetSummaryPanelProps {
  summary: AiFleetSummary | null;
  loading: boolean;
  onRefresh: () => void;
}

export function AiFleetSummaryPanel({
  summary,
  loading,
  onRefresh,
}: FleetSummaryPanelProps) {
  return (
    <div className="rounded-xl border border-cyan-500/30 bg-slate-900/80 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-cyan-400" />
          <h3 className="text-sm font-semibold text-white">
            AI Lab & Admin Summary Agent
          </h3>
          {summary && (
            <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              {summary.source === 'gemini' ? 'Gemini AI' : 'Local Engine'}
            </span>
          )}
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 px-2.5 py-1 text-xs text-slate-200 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Analyzing...' : 'Refresh Summary'}
        </button>
      </div>

      {summary ? (
        <div className="space-y-2 text-xs">
          <p className="text-slate-100 font-medium">{summary.headline}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-amber-400 font-semibold mb-1">Key Risks</div>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {summary.keyRisks.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-emerald-400 font-semibold mb-1">Recommended Actions</div>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {summary.recommendedActions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-400">Loading fleet summary...</p>
      )}
    </div>
  );
}

interface RepairBriefPanelProps {
  brief: RepairTechBrief;
  onClose: () => void;
}

export function AiRepairBriefPanel({ brief, onClose }: RepairBriefPanelProps) {
  return (
    <div className="rounded-xl border border-amber-500/30 bg-slate-900/90 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-white">
            Technician Pre-Repair Brief · {brief.deviceName}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-xs text-slate-400 hover:text-slate-200"
        >
          Close
        </button>
      </div>

      <p className="text-xs text-slate-200 bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
        {brief.lastSummary}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="text-rose-400 font-semibold mb-1">Detected Problems</div>
          <ul className="list-disc list-inside space-y-1 text-slate-300">
            {brief.detectedProblems.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="text-cyan-400 font-semibold mb-1">Expected Fixes</div>
          <ul className="list-disc list-inside space-y-1 text-slate-300">
            {brief.expectedFixes.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="text-emerald-400 font-semibold mb-1 flex items-center gap-1">
            <Wrench className="h-3.5 w-3.5" />
            Expected Parts
          </div>
          <ul className="list-disc list-inside space-y-1 text-slate-300">
            {brief.estimatedParts.map((part, i) => (
              <li key={i}>{part}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
