import React, { useEffect, useState } from 'react';
import {
  Building2,
  Cpu,
  HardDrive,
  Shield,
  Thermometer,
  Wrench,
} from 'lucide-react';
import type {
  AiFleetSummary,
  LabWorkstation,
  RoleDefinition,
  UserRole,
} from '../types/enterprise.ts';
import { AiFleetSummaryPanel } from './AiAgentPanel.tsx';

interface EnterpriseFleetViewProps {
  onBookRepair: (ws: LabWorkstation) => void;
}

export default function EnterpriseFleetView({
  onBookRepair,
}: EnterpriseFleetViewProps) {
  const [organization, setOrganization] = useState('Apex University');
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [activeRole, setActiveRole] = useState<UserRole>('central_it_director');
  const [workstations, setWorkstations] = useState<LabWorkstation[]>([]);
  const [campusFilter, setCampusFilter] = useState<'all' | 'North Campus' | 'South Campus'>('all');
  const [aiSummary, setAiSummary] = useState<AiFleetSummary | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadAiSummary = (role: UserRole) => {
    setAiLoading(true);
    fetch('/api/enterprise/ai/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.summary) setAiSummary(d.summary);
      })
      .catch(() => {})
      .finally(() => setAiLoading(false));
  };

  useEffect(() => {
    loadAiSummary(activeRole);
  }, [activeRole]);

  useEffect(() => {
    fetch('/api/enterprise/fleet')
      .then((r) => r.json())
      .then((data) => {
        if (data.organization) setOrganization(data.organization);
        if (data.roles) setRoles(data.roles);
        if (data.workstations) setWorkstations(data.workstations);
      })
      .catch(() => {});
  }, []);

  const currentRole = roles.find((r) => r.id === activeRole);
  const filtered = workstations.filter((ws) =>
    campusFilter === 'all' ? true : ws.campus === campusFilter
  );

  const statusBadge = (status: LabWorkstation['status']) => {
    switch (status) {
      case 'healthy':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'warning':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'critical':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Topology & RBAC Header */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-cyan-400 font-semibold">
            <Building2 className="h-4 w-4" />
            <span>{organization} · Hierarchical Fleet</span>
          </div>
          <h2 className="text-lg font-semibold text-white mt-1">
            North & South Campus → CSE → Lab A (AI & ML)
          </h2>
          {currentRole && (
            <p className="text-xs text-slate-400 mt-1">
              Active Scope: <span className="text-slate-200">{currentRole.scope}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5">
            <Shield className="h-4 w-4 text-cyan-400" />
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as UserRole)}
              className="bg-transparent text-sm text-slate-100 focus:outline-none"
            >
              {roles.map((role) => (
                <option key={role.id} value={role.id} className="bg-slate-900">
                  {role.label}
                </option>
              ))}
            </select>
          </div>

          <select
            value={campusFilter}
            onChange={(e) => setCampusFilter(e.target.value as any)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-100 focus:outline-none"
          >
            <option value="all">All Campuses ({workstations.length})</option>
            <option value="North Campus">North Campus (20)</option>
            <option value="South Campus">South Campus (20)</option>
          </select>
        </div>
      </div>

      {/* AI Lab & Admin Summary */}
      <AiFleetSummaryPanel
        summary={aiSummary}
        loading={aiLoading}
        onRefresh={() => loadAiSummary(activeRole)}
      />

      {/* 40-Workstation Lab Guardian Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {filtered.map((ws) => (
          <div
            key={ws.id}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-white">{ws.seatCode}</div>
                <div className="text-xs text-slate-400">{ws.hostname}</div>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full border font-medium capitalize ${statusBadge(
                  ws.status
                )}`}
              >
                {ws.status}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-1">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                <span>{ws.cpuLoadPct}%</span>
              </div>
              <div className="flex items-center gap-1">
                <Thermometer className="h-3.5 w-3.5 text-amber-400" />
                <span>{ws.thermalC}°C</span>
              </div>
              <div className="flex items-center gap-1">
                <HardDrive className="h-3.5 w-3.5 text-indigo-400" />
                <span>{ws.ramPressurePct}%</span>
              </div>
            </div>

            {(ws.status === 'warning' || ws.status === 'critical') && (
              <button
                onClick={() => onBookRepair(ws)}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 px-2.5 py-1.5 text-xs font-medium text-amber-300 transition"
              >
                <Wrench className="h-3.5 w-3.5" />
                1-Click AMC Repair
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
