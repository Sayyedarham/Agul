import React, { useEffect, useState } from 'react';
import {
  Activity,
  Copy,
  GitCompare,
  Play,
  Terminal,
} from 'lucide-react';
import type {
  GuidedTestResult,
  RemediationCommand,
  ScanDiffItem,
} from '../types/enterprise.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface MaintenanceViewProps {
  onToast: (msg: string) => void;
}

export default function MaintenanceView({ onToast }: MaintenanceViewProps) {
  const { user, token } = useAuth();
  const [commands, setCommands] = useState<RemediationCommand[]>([]);
  const [diffs, setDiffs] = useState<ScanDiffItem[]>([]);
  const [testResult, setTestResult] = useState<GuidedTestResult | null>(null);
  const [runningTest, setRunningTest] = useState(false);

  useEffect(() => {
    fetch('/api/enterprise/maintenance', {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.remediationCommands) setCommands(d.remediationCommands);
        if (d.scanDiffs) setDiffs(d.scanDiffs);
      })
      .catch(() => {});
  }, [token]);

  const copyCommand = (cmd: string) => {
    navigator.clipboard?.writeText(cmd);
    onToast('Remediation command copied to clipboard.');
  };

  const runTest = async (testName: string) => {
    setRunningTest(true);
    try {
      const res = await fetch('/api/enterprise/guided-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ testName }),
      });
      const data = await res.json();
      if (data.result) setTestResult(data.result);
    } finally {
      setRunningTest(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Guided Diagnostics Runner */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Activity className="h-5 w-5 text-cyan-400" />
              Guided Diagnostic Tests
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Run non-destructive hardware, thermal, and network baseline checks.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['admin', 'lab', 'computer'].includes(String(user?.role)) &&
            ['Thermal & CPU Stress', 'Disk SMART & Free Space', 'Network Latency Probe'].map(
              (name) => (
                <button
                  key={name}
                  disabled={runningTest}
                  onClick={() => runTest(name)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 px-3 py-1.5 text-xs font-medium text-cyan-300 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  {name}
                </button>
              )
            )}
          </div>
        </div>

        {testResult && (
          <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>{testResult.testName}:</strong> {testResult.summary}
            </span>
            <span className="font-mono text-emerald-300">
              {testResult.durationMs}ms · Peak {testResult.metrics.peakTempC}°C
            </span>
          </div>
        )}
      </div>

      {/* Historical Scan Diffs */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <GitCompare className="h-4 w-4 text-amber-400" />
          Historical Scan Diffs
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {diffs.map((d) => (
            <div
              key={d.id}
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-semibold text-white">{d.deviceName}</div>
                <div className="text-xs text-slate-400">{d.metric}</div>
              </div>
              <div className="text-right text-xs">
                <span className="text-slate-400">{d.previousValue}</span> →{' '}
                <span
                  className={
                    d.deltaType === 'improved' ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'
                  }
                >
                  {d.currentValue}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Safe Remediation Commands */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Terminal className="h-4 w-4 text-cyan-400" />
          Safe Remediation Commands
        </h3>
        <div className="space-y-2">
          {commands.map((c) => (
            <div
              key={c.id}
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <div className="text-xs font-semibold text-white">{c.title}</div>
                <div className="text-xs text-slate-400">{c.description}</div>
                <code className="mt-1 inline-block text-[11px] text-cyan-300 bg-slate-900 px-2 py-0.5 rounded">
                  {c.command}
                </code>
              </div>
              <button
                onClick={() => copyCommand(c.command)}
                className="self-start sm:self-center inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
