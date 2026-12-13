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
import { useAuth } from '../context/AuthContext.tsx';
import { RoleTasksPanel } from './RoleTasksPanel.tsx';
import { ComputerDashboard } from './ComputerDashboard.tsx';

interface EnterpriseFleetViewProps {
  onBookRepair: (ws: LabWorkstation) => void;
}

export default function EnterpriseFleetView({
  onBookRepair,
}: EnterpriseFleetViewProps) {
  const { user, token } = useAuth();
  const activeRole: UserRole = user?.role ?? 'admin';
  const scopeId = user?.scopeId;

  const [organization, setOrganization] = useState('Apex University');
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [workstations, setWorkstations] = useState<LabWorkstation[]>([]);
  const [selectedWorkstation, setSelectedWorkstation] = useState<LabWorkstation | null>(null);
  const [campusFilter, setCampusFilter] = useState<'all' | 'North Campus' | 'South Campus'>('all');
  const [aiSummary, setAiSummary] = useState<AiFleetSummary | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadAiSummary = () => {
    setAiLoading(true);
    fetch('/api/enterprise/ai/summary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({}),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.summary) setAiSummary(d.summary);
      })
      .catch(() => {})
      .finally(() => setAiLoading(false));
  };

  useEffect(() => {
    if (activeRole !== 'computer') loadAiSummary();
  }, [activeRole, token]);

  useEffect(() => {
    fetch('/api/enterprise/fleet', {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.organization) setOrganization(data.organization);
        if (data.roles) setRoles(data.roles);
        if (data.workstations) {
          setWorkstations(data.workstations);
          setSelectedWorkstation((selected) =>
            selected ? data.workstations.find((ws: LabWorkstation) => ws.id === selected.id) ?? null : null
          );
        }
      })
      .catch(() => {});
  }, [activeRole, scopeId, token]);

  const currentRole = roles.find((r) => r.id === activeRole);
  const filtered = workstations.filter((ws) =>
    campusFilter === 'all' ? true : ws.campus === campusFilter
  );
  const isComputer = activeRole === 'computer';
  const isLab = activeRole === 'lab';
  const isDepartment = activeRole === 'department';
  const isAdmin = activeRole === 'admin';
  const counts = {
    healthy: filtered.filter((ws) => ws.status === 'healthy').length,
    warning: filtered.filter((ws) => ws.status === 'warning').length,
    critical: filtered.filter((ws) => ws.status === 'critical').length,
    offline: filtered.filter((ws) => ws.status === 'offline').length,
  };
  const labSummaries = Array.from(
    new Map(
      workstations.map((ws) => [
        ws.labName,
        workstations.filter((item) => item.labName === ws.labName),
      ])
    ).entries()
  ).map(([labName, items]) => ({
    labName,
    total: items.length,
    attention: items.filter((item) => item.status === 'warning' || item.status === 'critical').length,
    offline: items.filter((item) => item.status === 'offline').length,
  }));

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
          <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-100">
            <Shield className="h-4 w-4 text-cyan-400" />
            <span>{user?.roleLabel ?? activeRole}</span>
          </div>

          {activeRole !== 'computer' && (
            <select
              value={campusFilter}
              onChange={(e) => setCampusFilter(e.target.value as any)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-100 focus:outline-none"
            >
              <option value="all">All Campuses ({workstations.length})</option>
              <option value="North Campus">North Campus (20)</option>
              <option value="South Campus">South Campus (20)</option>
            </select>
          )}
        </div>
      </div>

      {!isComputer && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ['Healthy', counts.healthy, 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10'],
            ['Needs attention', counts.warning, 'text-amber-400 border-amber-500/20 bg-amber-500/10'],
            ['Critical', counts.critical, 'text-rose-400 border-rose-500/20 bg-rose-500/10'],
            ['Offline', counts.offline, 'text-slate-300 border-slate-700 bg-slate-800/60'],
          ].map(([label, value, classes]) => (
            <div key={String(label)} className={`rounded-xl border p-4 ${classes}`}>
              <div className="text-xs text-slate-400">{label}</div>
              <div className="mt-1 text-2xl font-semibold">{value}</div>
            </div>
          ))}
        </div>
      )}

      {(isAdmin || isDepartment) && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                {isAdmin ? 'Campus & Lab Overview' : 'Department Lab Overview'}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {isAdmin
                  ? 'Choose the organization level that needs attention.'
                  : 'All labs in your department are shown within your assigned scope.'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {labSummaries
              .filter((lab) =>
                isDepartment ? workstations.some((ws) => ws.labName === lab.labName) : true
              )
              .map((lab) => (
                <div key={lab.labName} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <div className="text-xs font-semibold text-slate-200">{lab.labName}</div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                    <span>{lab.total} computers</span>
                    <span className={lab.attention ? 'text-amber-400' : 'text-emerald-400'}>
                      {lab.attention} attention
                    </span>
                  </div>
                  {lab.offline > 0 && (
                    <div className="mt-1 text-xs text-slate-500">{lab.offline} offline</div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {activeRole !== 'computer' && (
        <>
          <RoleTasksPanel
            currentRole={activeRole}
            scopeId={scopeId}
            roles={roles}
            onRoleCreated={(newRole) => setRoles((prev) => [...prev, newRole])}
          />
          <AiFleetSummaryPanel
            summary={aiSummary}
            loading={aiLoading}
            onRefresh={loadAiSummary}
          />
        </>
      )}

      {activeRole === 'computer' ? (
        <div className="space-y-6">
          <ComputerDashboard
            workstation={workstations[0]}
            onCreateRepairOrder={onBookRepair}
          />
          <RoleTasksPanel
            currentRole={activeRole}
            scopeId={scopeId}
            roles={roles}
            onRoleCreated={(newRole) => setRoles((prev) => [...prev, newRole])}
          />
        </div>
      ) : selectedWorkstation ? (
        <ComputerDashboard
          workstation={selectedWorkstation}
          onCreateRepairOrder={onBookRepair}
          onBack={() => setSelectedWorkstation(null)}
        />
      ) : (
        <>
          {isLab && workstations[0] && (
            <div className="flex items-center justify-between rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-3">
              <div>
                <div className="text-sm font-semibold text-violet-200">{workstations[0].labName}</div>
                <div className="text-xs text-slate-400">
                  Guardian view · {workstations.length} connected workstations
                </div>
              </div>
              <div className="text-xs text-violet-300">
                {counts.warning + counts.critical} need attention · {counts.offline} offline
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {filtered.map((ws) => (
          <article
            key={ws.id}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition"
          >
            <button
              type="button"
              onClick={() => setSelectedWorkstation(ws)}
              className="w-full text-left"
              aria-label={`View health report for ${ws.seatCode}`}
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
            <div className="mt-3 text-xs font-medium text-cyan-300">
              Open health scorecard →
            </div>
            </button>

            {(ws.status === 'warning' || ws.status === 'critical') && (
              <button
                onClick={() => onBookRepair(ws)}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 px-2.5 py-1.5 text-xs font-medium text-amber-300 transition"
              >
                <Wrench className="h-3.5 w-3.5" />
                1-Click AMC Repair
              </button>
            )}
          </article>
        ))}
          </div>
        </>
      )}
    </div>
  );
}
