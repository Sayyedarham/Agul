import React from 'react';
import type { WorkstationHealthAssessment } from '../utils/workstationHealth.ts';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Cpu,
  Fan,
  Gauge,
  MapPin,
  MemoryStick,
  MonitorCog,
  ShieldAlert,
  Thermometer,
  Wrench,
} from 'lucide-react';
import type { LabWorkstation } from '../types/enterprise.ts';
import {
  assessWorkstationHealth,
  type HealthCheckStatus,
} from '../utils/workstationHealth.ts';

interface Props {
  workstation: LabWorkstation | undefined;
  onCreateRepairOrder: (ws: LabWorkstation) => void;
  onBack?: () => void;
}

const STATUS_STYLES: Record<HealthCheckStatus, string> = {
  good: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300',
  monitor: 'border-sky-500/20 bg-sky-500/10 text-sky-300',
  attention: 'border-amber-500/20 bg-amber-500/10 text-amber-300',
  critical: 'border-rose-500/20 bg-rose-500/10 text-rose-300',
  offline: 'border-slate-600 bg-slate-800 text-slate-300',
  unknown: 'border-slate-700 bg-slate-900 text-slate-400',
};

const STATUS_LABELS: Record<HealthCheckStatus, string> = {
  good: 'Normal',
  monitor: 'Monitor',
  attention: 'Needs attention',
  critical: 'Critical',
  offline: 'Offline',
  unknown: 'Not reported',
};

function MetricIcon({ checkKey }: { checkKey: string }) {
  const className = 'h-4 w-4';
  if (checkKey === 'cpu') return <Cpu className={className} />;
  if (checkKey === 'thermal' || checkKey === 'gpu') return <Thermometer className={className} />;
  if (checkKey === 'memory' || checkKey === 'memory-speed') return <MemoryStick className={className} />;
  if (checkKey === 'availability') return <MonitorCog className={className} />;
  if (checkKey === 'cooling') return <Fan className={className} />;
  return <Gauge className={className} />;
}

function stateStyle(state: WorkstationHealthAssessment['state']): string {
  if (state === 'Healthy') return STATUS_STYLES.good;
  if (state === 'Monitor') return STATUS_STYLES.monitor;
  if (state === 'Critical') return STATUS_STYLES.critical;
  if (state === 'Offline') return STATUS_STYLES.offline;
  return STATUS_STYLES.attention;
}

export const ComputerDashboard: React.FC<Props> = ({
  workstation,
  onCreateRepairOrder,
  onBack,
}) => {
  if (!workstation) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 text-sm text-slate-400">
        No workstation telemetry is available for this computer.
      </div>
    );
  }

  const assessment = assessWorkstationHealth(workstation);
  const needsAttention = assessment.checks.filter((check) =>
    ['critical', 'attention', 'offline'].includes(check.status),
  ).sort((a, b) => {
    const priority: Record<HealthCheckStatus, number> = {
      offline: 0,
      critical: 1,
      attention: 2,
      monitor: 3,
      good: 4,
      unknown: 5,
    };
    return priority[a.status] - priority[b.status];
  });
  const scoreColor =
    assessment.state === 'Healthy'
      ? 'text-emerald-300'
      : assessment.state === 'Monitor'
        ? 'text-sky-300'
        : assessment.state === 'Offline'
          ? 'text-slate-300'
          : assessment.state === 'Critical'
            ? 'text-rose-300'
            : 'text-amber-300';
  const scoreRingColor =
    assessment.state === 'Healthy'
      ? '#34d399'
      : assessment.state === 'Monitor'
        ? '#38bdf8'
        : assessment.state === 'Offline'
          ? '#94a3b8'
          : assessment.state === 'Critical'
            ? '#fb7185'
            : '#fbbf24';
  const headlineChecks = ['cpu', 'thermal', 'memory', 'availability']
    .map((key) => assessment.checks.find((check) => check.key === key))
    .filter((check) => check !== undefined);

  return (
    <div className="space-y-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to workstation list"
              className="mt-1 rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-slate-300 transition hover:border-slate-500 hover:bg-slate-800"
            >
              <ArrowLeft size={16} />
            </button>
          )}
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
              <MonitorCog size={14} />
              Device health
            </div>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
              {workstation.seatCode}
              <span className="ml-2 text-base font-normal text-slate-400">{workstation.hostname}</span>
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} className="text-slate-500" />
                {workstation.campus}
              </span>
              <span className="text-slate-700">/</span>
              <span>{workstation.department}</span>
              <span className="text-slate-700">/</span>
              <span>{workstation.labName}</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-2.5 text-sm font-medium text-cyan-100 transition hover:border-cyan-300/50 hover:bg-cyan-400/15"
          onClick={() => onCreateRepairOrder(workstation)}
        >
          <Wrench size={15} />
          Create service request
        </button>
      </div>

      <section
        aria-labelledby="health-score-title"
        className="relative isolate overflow-hidden rounded-2xl border border-slate-700/80 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-5 shadow-xl shadow-slate-950/20 md:p-7"
      >
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative grid items-center gap-7 lg:grid-cols-[210px_minmax(0,1fr)]">
          <div className="flex items-center gap-5 lg:flex-col lg:gap-3">
            <div
              className="grid h-32 w-32 shrink-0 place-items-center rounded-full p-[7px] shadow-lg shadow-black/20"
              style={{
                background: `conic-gradient(${scoreRingColor} ${assessment.score * 3.6}deg, rgba(148,163,184,.16) 0deg)`,
              }}
              role="img"
              aria-label={`Health score ${assessment.score} out of 100`}
            >
              <div className="grid h-full w-full place-content-center rounded-full bg-slate-950 text-center">
                <span id="health-score-title" className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Score
                </span>
                <span className={`mt-0.5 text-4xl font-semibold leading-none tabular-nums ${scoreColor}`}>
                  {assessment.score}
                </span>
                <span className="mt-1 text-[10px] text-slate-500">out of 100</span>
              </div>
            </div>
            <div className="lg:text-center">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${stateStyle(assessment.state)}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${assessment.state === 'Healthy' ? 'bg-emerald-300' : assessment.state === 'Monitor' ? 'bg-sky-300' : assessment.state === 'Offline' ? 'bg-slate-400' : assessment.state === 'Critical' ? 'bg-rose-300' : 'bg-amber-300'}`} />
                {assessment.state}
              </span>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400 lg:justify-center">
                <Clock3 size={13} />
                Updated {assessment.lastSeenLabel}
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 rounded-lg p-2 ${needsAttention.length ? 'bg-amber-400/10 text-amber-300' : 'bg-emerald-400/10 text-emerald-300'}`}>
                {needsAttention.length ? <ShieldAlert size={18} /> : <CheckCircle2 size={18} />}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-white">
                  {needsAttention.length ? 'Recommended attention' : 'All key systems look good'}
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-300">{assessment.summary}</p>
              </div>
            </div>
            {needsAttention.length > 0 && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {needsAttention.slice(0, 2).map((check, index) => (
                  <div key={check.key} className="flex gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-3">
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${index === 0 ? 'bg-rose-400/15 text-rose-300' : 'bg-amber-400/15 text-amber-300'}`}>
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-100">{check.label} · {check.value}</div>
                      <p className="mt-1 text-[11px] leading-4 text-slate-400">
                        {check.recommendation ?? check.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-lg border border-white/10 bg-black/15 px-2.5 py-1.5 text-[11px] text-slate-300">
                AMC {workstation.amcActive ? 'Active' : 'Not covered'}
              </span>
              <span className="rounded-lg border border-white/10 bg-black/15 px-2.5 py-1.5 text-[11px] text-slate-400">
                {assessment.reportedChecks}/{assessment.totalChecks} checks reported
              </span>
              <span className="rounded-lg border border-white/10 bg-black/15 px-2.5 py-1.5 text-[11px] text-slate-400">
                Fleet health indicator
              </span>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Key health metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {headlineChecks.map((check) => (
          <article
            key={check.key}
            className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-sm shadow-black/10"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <span className="text-cyan-300"><MetricIcon checkKey={check.key} /></span>
                {check.label}
              </div>
              <span className={`h-2 w-2 rounded-full ${check.status === 'good' ? 'bg-emerald-400' : check.status === 'monitor' ? 'bg-sky-400' : check.status === 'offline' ? 'bg-slate-400' : 'bg-rose-400'}`} />
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold tracking-tight text-white">{check.value}</span>
              <span className={`text-[10px] font-medium ${check.status === 'good' ? 'text-emerald-300' : check.status === 'monitor' ? 'text-sky-300' : check.status === 'offline' ? 'text-slate-400' : 'text-amber-300'}`}>
                {STATUS_LABELS[check.status]}
              </span>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all ${check.status === 'good' ? 'bg-emerald-400' : check.status === 'monitor' ? 'bg-sky-400' : check.status === 'offline' ? 'bg-slate-500' : 'bg-amber-400'}`}
                style={{
                  width: check.key === 'availability'
                    ? check.status === 'offline' ? '100%' : '12%'
                    : `${Math.max(4, Math.min(100, Number.parseInt(check.value, 10)))}%`,
                }}
              />
            </div>
          </article>
        ))}
      </section>

      <section aria-labelledby="health-checks-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 id="health-checks-title" className="flex items-center gap-2 font-semibold text-white">
              <Activity size={17} className="text-cyan-300" />
              System checks
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Review each reading, its status, and a suggested next step.
            </p>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {assessment.checks.map((check) => (
            <article
              key={check.key}
              className={`rounded-xl border bg-slate-900/75 p-4 transition-colors ${check.status === 'critical' ? 'border-rose-500/30' : check.status === 'attention' || check.status === 'offline' ? 'border-amber-500/25' : 'border-slate-800 hover:border-slate-700'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-slate-400"><MetricIcon checkKey={check.key} /></span>
                  <h4 className="text-sm font-medium text-white">{check.label}</h4>
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] ${STATUS_STYLES[check.status]}`}>
                  {STATUS_LABELS[check.status]}
                </span>
              </div>
              <div className="mt-3 text-2xl font-semibold tabular-nums text-slate-100">
                {check.value}
              </div>
              <p className="mt-1.5 text-xs leading-5 text-slate-400">{check.detail}</p>
              {check.recommendation && (
                <p className="mt-3 border-t border-slate-800 pt-3 text-xs leading-5 text-amber-200">
                  Suggested next step: {check.recommendation}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      <details className="group rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <summary className="cursor-pointer list-none text-sm font-medium text-slate-300 marker:hidden">
          How this health score is calculated
          <span className="float-right text-xs text-slate-500 group-open:hidden">Show details</span>
          <span className="float-right hidden text-xs text-slate-500 group-open:inline">Hide details</span>
        </summary>
        <p className="mt-3 max-w-4xl text-xs leading-5 text-slate-400">
          90–100 Healthy · 75–89 Monitor · 50–74 Needs attention · below 50 Critical. Offline devices are marked Offline. The score uses CPU 20%, temperature 30%, memory 25%, and availability 25%; reported critical fleet status or a severe cooling issue can cap it. Not-reported optional values are not counted as healthy and do not affect the score. This is an operational indicator, not a hardware diagnostic or security certification.
        </p>
      </details>
    </div>
  );
};
