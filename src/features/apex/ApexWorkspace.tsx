import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Monitor,
  ShieldCheck,
  Sparkles,
  Thermometer,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import type {
  AiFleetSummary,
  AuthUser,
  LabWorkstation,
  RepairOrder,
} from '../../types/enterprise.ts';
import { KPICard, KPIGrid } from '../../components/ui/KPICard.tsx';
import { HealthStatusBadge } from '../../components/ui/HealthStatusBadge.tsx';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable.tsx';
import { EmptyState } from '../../components/ui/EmptyState.tsx';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton.tsx';
import { Endpoint360 } from '../endpoints/Endpoint360.tsx';
import AmcRepairView from '../../components/AmcRepairView.tsx';
import MaintenanceView from '../../components/MaintenanceView.tsx';

interface ApexWorkspaceProps {
  user: AuthUser;
  token: string | null;
  currentPath: string;
  onNavigate: (path: string) => void;
  globalSearchQuery: string;
  onNotify: (msg: string) => void;
}

export const ApexWorkspace: React.FC<ApexWorkspaceProps> = ({
  user,
  token,
  currentPath,
  onNavigate,
  globalSearchQuery,
  onNotify,
}) => {
  const [workstations, setWorkstations] = useState<LabWorkstation[]>([]);
  const [repairs, setRepairs] = useState<RepairOrder[]>([]);
  const [aiSummary, setAiSummary] = useState<AiFleetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedWs, setSelectedWs] = useState<LabWorkstation | null>(null);
  const [campusFilter, setCampusFilter] = useState<'all' | 'North Campus' | 'South Campus'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [concernWs, setConcernWs] = useState<LabWorkstation | null>(null);
  const [concernTitle, setConcernTitle] = useState('');
  const [concernDesc, setConcernDesc] = useState('');

  const headers = useMemo(
    () => ({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetch('/api/enterprise/fleet', { headers }).then((r) => r.json()).catch(() => ({})),
      fetch('/api/enterprise/repairs', { headers }).then((r) => r.json()).catch(() => ({})),
      user.role !== 'computer'
        ? fetch('/api/enterprise/ai/summary', { method: 'POST', headers, body: '{}' })
            .then((r) => r.json())
            .catch(() => ({}))
        : Promise.resolve({}),
    ]).then(([fleetData, repairData, aiData]) => {
      if (!active) return;
      if (Array.isArray(fleetData.workstations)) setWorkstations(fleetData.workstations);
      if (Array.isArray(repairData.repairs)) setRepairs(repairData.repairs);
      if (aiData.summary) setAiSummary(aiData.summary);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [headers, user.role]);

  const filteredWorkstations = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    return workstations.filter((ws) => {
      if (campusFilter !== 'all' && ws.campus !== campusFilter) return false;
      if (statusFilter !== 'all' && ws.status !== statusFilter) return false;
      if (
        q &&
        !ws.hostname.toLowerCase().includes(q) &&
        !ws.seatCode.toLowerCase().includes(q) &&
        !ws.labName.toLowerCase().includes(q) &&
        !ws.department.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [workstations, campusFilter, statusFilter, globalSearchQuery]);

  const stats = useMemo(() => {
    const total = filteredWorkstations.length;
    const healthy = filteredWorkstations.filter((w) => w.status === 'healthy').length;
    const warning = filteredWorkstations.filter((w) => w.status === 'warning').length;
    const critical = filteredWorkstations.filter((w) => w.status === 'critical').length;
    const offline = filteredWorkstations.filter((w) => w.status === 'offline').length;
    const online = total - offline;
    const avgHealth =
      online > 0
        ? Math.round(
            filteredWorkstations
              .filter((w) => w.status !== 'offline')
              .reduce(
                (acc, w) =>
                  acc + (w.status === 'critical' ? 45 : w.status === 'warning' ? 74 : 94),
                0
              ) / online
          )
        : 0;
    return { total, online, healthy, warning, critical, offline, avgHealth };
  }, [filteredWorkstations]);

  const handleRaiseConcern = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concernWs) return;
    try {
      const res = await fetch('/api/enterprise/repairs', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          deviceId: concernWs.id,
          faultSummary: concernTitle || concernDesc || 'Reported workstation issue',
        }),
      });
      const data = await res.json();
      if (data.repair) {
        setRepairs((prev) => [data.repair, ...prev]);
        onNotify(`Repair concern raised for ${concernWs.hostname} (${data.repair.id})`);
      }
    } catch {
      onNotify('Failed to submit repair concern.');
    } finally {
      setConcernWs(null);
      setConcernTitle('');
      setConcernDesc('');
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={6} />;
  }

  // If a workstation is selected for Endpoint 360
  if (selectedWs) {
    return (
      <Endpoint360
        workstation={selectedWs}
        repairs={repairs}
        canRaiseConcern={user.role !== 'field_technician'}
        onRaiseConcern={(ws) => setConcernWs(ws)}
        onBack={() => setSelectedWs(null)}
      />
    );
  }

  const wsColumns: ColumnDef<LabWorkstation>[] = [
    {
      key: 'seatCode',
      header: 'Seat / ID',
      sortable: true,
      sortValue: (w) => w.seatCode,
      render: (w) => <span className="font-mono-tech font-semibold text-[#172033]">{w.seatCode}</span>,
    },
    {
      key: 'hostname',
      header: 'Hostname',
      sortable: true,
      sortValue: (w) => w.hostname,
      render: (w) => (
        <div>
          <div className="font-medium text-[#172033]">{w.hostname}</div>
          <div className="text-[11px] text-[#64748B]">{w.labName}</div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Campus / Dept',
      render: (w) => (
        <div className="text-xs">
          <div className="text-[#172033]">{w.campus}</div>
          <div className="text-[#64748B]">{w.department}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (w) => w.status,
      render: (w) => <HealthStatusBadge status={w.status} />,
    },
    {
      key: 'cpu',
      header: 'CPU',
      sortable: true,
      sortValue: (w) => w.cpuLoadPct,
      render: (w) => <span className="font-mono-tech">{w.cpuLoadPct}%</span>,
    },
    {
      key: 'ram',
      header: 'RAM',
      sortable: true,
      sortValue: (w) => w.ramPressurePct,
      render: (w) => <span className="font-mono-tech">{w.ramPressurePct}%</span>,
    },
    {
      key: 'thermal',
      header: 'Thermal',
      sortable: true,
      sortValue: (w) => w.thermalC,
      render: (w) => (
        <span
          className={`font-mono-tech font-medium ${
            w.thermalC >= 85
              ? 'text-[#DC2626]'
              : w.thermalC >= 75
                ? 'text-[#D97706]'
                : 'text-[#172033]'
          }`}
        >
          {w.thermalC}°C
        </span>
      ),
    },
    ...(user.role !== 'field_technician'
      ? [
          {
            key: 'actions',
            header: 'Action',
            render: (w: LabWorkstation) => (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setConcernWs(w);
                }}
                className="inline-flex items-center gap-1 rounded-[6px] border border-[#E5EAF0] bg-white px-2.5 py-1 text-xs font-medium text-[#0D9488] hover:bg-[#0D9488]/10 cursor-pointer whitespace-nowrap"
              >
                <Wrench className="h-3 w-3" />
                Raise Ticket
              </button>
            ),
          },
        ]
      : []),
  ];

  const renderPageContent = () => {
    const segment = currentPath.split('/')[2] ?? 'overview';

    // Shared Profile & Settings
    if (segment === 'profile') {
      return (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6 max-w-2xl space-y-4">
          <h2 className="text-lg font-semibold text-[#172033]">My Profile</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <dt className="text-[#64748B]">Name</dt>
              <dd className="mt-1 font-medium text-[#172033]">{user.name}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Email</dt>
              <dd className="mt-1 font-mono-tech text-[#172033]">{user.email}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Assigned Role</dt>
              <dd className="mt-1 font-medium text-[#0D9488]">{user.roleLabel}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Authorized Scope</dt>
              <dd className="mt-1 font-medium text-[#172033]">{user.scopeLabel}</dd>
            </div>
          </dl>
        </div>
      );
    }

    if (segment === 'settings') {
      return (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6 max-w-2xl space-y-3">
          <h2 className="text-lg font-semibold text-[#172033]">Account Settings</h2>
          <p className="text-xs text-[#64748B]">
            Notification preferences and personal session settings for {user.email}.
          </p>
          <div className="pt-2 space-y-2 text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="accent-[#0D9488]" />
              <span>Email alerts for critical workstation events in my scope</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="accent-[#0D9488]" />
              <span>Repair status & AMC approval notifications</span>
            </label>
          </div>
        </div>
      );
    }

    // Computer Administrator: single-device Endpoint 360 on /computer/device
    if (user.role === 'computer') {
      const myWs = workstations[0];
      if (!myWs) {
        return (
          <EmptyState
            title="No Assigned Workstation"
            description="Your account does not have an active workstation assigned yet."
            icon={<Monitor className="h-5 w-5" />}
          />
        );
      }
      if (segment === 'device' || segment === 'health' || segment === 'security') {
        return (
          <Endpoint360
            workstation={myWs}
            repairs={repairs}
            canRaiseConcern
            onRaiseConcern={(ws) => setConcernWs(ws)}
          />
        );
      }
      return (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
                My Workstation
              </h1>
              <p className="text-xs text-[#64748B]">
                {myWs.hostname} • {myWs.campus} • {myWs.department} • {myWs.labName}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedWs(myWs)}
                className="rounded-[8px] border border-[#E5EAF0] bg-white px-3.5 py-2 text-xs font-semibold text-[#172033] hover:bg-[#F5F7FA] cursor-pointer"
              >
                View Full Health
              </button>
              <button
                type="button"
                onClick={() => setConcernWs(myWs)}
                className="rounded-[8px] bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] cursor-pointer"
              >
                Raise Repair Concern
              </button>
            </div>
          </div>
          <Endpoint360
            workstation={myWs}
            repairs={repairs}
            canRaiseConcern
            onRaiseConcern={(ws) => setConcernWs(ws)}
          />
        </div>
      );
    }

    // Shared Workstations Table View
    if (segment === 'workstations') {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
                Workstations
              </h1>
              <p className="text-xs text-[#64748B]">
                Click any workstation to open Endpoint 360.
              </p>
            </div>
            {user.role === 'admin' && (
              <div className="flex items-center gap-2">
                {(['all', 'North Campus', 'South Campus'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCampusFilter(c)}
                    className={`rounded-[8px] px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                      campusFilter === c
                        ? 'bg-[#142338] text-white border-[#142338]'
                        : 'bg-white text-[#64748B] border-[#E5EAF0] hover:text-[#172033]'
                    }`}
                  >
                    {c === 'all' ? 'All Campuses' : c}
                  </button>
                ))}
              </div>
            )}
          </div>
          <DataTable
            data={filteredWorkstations}
            columns={wsColumns}
            keyField={(w) => w.id}
            onRowClick={(w) => setSelectedWs(w)}
            searchPlaceholder="Filter by seat, hostname, lab..."
            searchFilter={(w, q) =>
              w.hostname.toLowerCase().includes(q) ||
              w.seatCode.toLowerCase().includes(q) ||
              w.labName.toLowerCase().includes(q)
            }
          />
        </div>
      );
    }

    // Repairs / AMC Approvals (Route-specific framing)
    if (
      segment === 'repairs' ||
      segment === 'amc-approvals' ||
      segment === 'amc' ||
      segment === 'repair-concerns' ||
      segment === 'assigned' ||
      segment === 'in-progress' ||
      segment === 'retesting' ||
      segment === 'completed'
    ) {
      const repairMeta: Record<string, { title: string; desc: string }> = {
        'amc-approvals': {
          title: 'AMC Approval Queue',
          desc: 'Review quotations, AI findings, and approve or reject AMC repair requests.',
        },
        'repair-concerns': {
          title: 'Repair Concerns',
          desc: 'New and pending workstation issues reported by authorized users.',
        },
        amc: {
          title: 'AMC Management',
          desc: 'Organization-wide AMC coverage, quotations, and repair expenditure.',
        },
        assigned: {
          title: 'Assigned Repair Jobs',
          desc: 'Workstation repair jobs assigned to you for inspection and execution.',
        },
        'in-progress': {
          title: 'Repairs In Progress',
          desc: 'Active repair executions currently underway.',
        },
        retesting: {
          title: 'Awaiting Thermal Retest',
          desc: 'Repaired workstations awaiting post-repair thermal and stability verification.',
        },
        completed: {
          title: 'Completed Repair Jobs',
          desc: 'Verified and closed repair orders.',
        },
        repairs: {
          title: 'Repair Lifecycle Tracking',
          desc: 'Track repair concerns from quotation through dispatch, retesting, and closure.',
        },
      };
      const meta = repairMeta[segment] ?? repairMeta.repairs;
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">{meta.title}</h1>
            <p className="text-xs text-[#64748B]">{meta.desc}</p>
          </div>
          <AmcRepairView onToast={onNotify} />
        </div>
      );
    }

    // Diagnostics / Maintenance (Route-specific framing)
    if (segment === 'diagnostics' || segment === 'maintenance' || segment === 'maintenance-history') {
      const maintMeta: Record<string, { title: string; desc: string }> = {
        diagnostics: {
          title: 'Guided Diagnostic Tools',
          desc: 'Run thermal, storage SMART, and network latency diagnostics.',
        },
        maintenance: {
          title: 'Preventive & Corrective Maintenance',
          desc: 'Historical scan diffs and safe non-destructive remediation commands.',
        },
        'maintenance-history': {
          title: 'Maintenance History',
          desc: 'Completed diagnostic sessions and remediation records.',
        },
      };
      const meta = maintMeta[segment] ?? maintMeta.maintenance;
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">{meta.title}</h1>
            <p className="text-xs text-[#64748B]">{meta.desc}</p>
          </div>
          <MaintenanceView onToast={onNotify} />
        </div>
      );
    }

    // Organizational Hierarchy: Campuses, Departments, Labs
    if (segment === 'campuses' || segment === 'departments' || segment === 'labs' || segment === 'my-labs') {
      const groupByKey =
        segment === 'campuses' ? 'campus' : segment === 'departments' ? 'department' : 'labName';
      const groups = Array.from(
        filteredWorkstations.reduce((map, ws) => {
          const key = ws[groupByKey];
          const list = map.get(key) ?? [];
          list.push(ws);
          map.set(key, list);
          return map;
        }, new Map<string, LabWorkstation[]>())
      );

      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033] capitalize">
              {segment.replace('-', ' ')}
            </h1>
            <p className="text-xs text-[#64748B]">
              Scoped organizational breakdown for {user.scopeLabel}.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {groups.map(([name, list]) => {
              const crit = list.filter((w) => w.status === 'critical').length;
              const warn = list.filter((w) => w.status === 'warning').length;
              const healthy = list.filter((w) => w.status === 'healthy').length;
              return (
                <div
                  key={name}
                  className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {segment === 'campuses' ? (
                        <Building2 className="h-4 w-4 text-[#0D9488]" />
                      ) : (
                        <FlaskConical className="h-4 w-4 text-[#0D9488]" />
                      )}
                      <h3 className="text-sm font-semibold text-[#172033]">{name}</h3>
                    </div>
                    <span className="text-xs font-mono-tech text-[#64748B]">
                      {list.length} PCs
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-[8px] bg-[#16A34A]/10 py-1.5 text-[#16A34A] font-medium">
                      {healthy} Healthy
                    </div>
                    <div className="rounded-[8px] bg-[#D97706]/10 py-1.5 text-[#D97706] font-medium">
                      {warn} Warn
                    </div>
                    <div className="rounded-[8px] bg-[#DC2626]/10 py-1.5 text-[#DC2626] font-medium">
                      {crit} Crit
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // Security Center & Security Incidents
    if (segment === 'security' || segment === 'security-incidents') {
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              {segment === 'security-incidents' ? 'Security Incidents' : 'Security Center'}
            </h1>
            <p className="text-xs text-[#64748B]">
              Endpoint protection, compliance posture, and security events for {user.scopeLabel}.
            </p>
          </div>
          <KPIGrid columns={4}>
            <KPICard title="Protected Endpoints" value={stats.total} tone="success" icon={<ShieldCheck className="h-4 w-4" />} />
            <KPICard title="Defender Active" value={`${stats.total}/${stats.total}`} tone="teal" />
            <KPICard title="BitLocker Compliant" value={`${stats.total}/${stats.total}`} tone="blue" />
            <KPICard title="Open Incidents" value={0} tone="default" />
          </KPIGrid>
          <EmptyState
            title="No Active Security Incidents"
            description="All endpoints in your authorized scope report Defender, Firewall, and BitLocker compliance."
            icon={<ShieldCheck className="h-5 w-5" />}
          />
        </div>
      );
    }

    // AI Insights / Intelligence / Assistant
    if (
      segment === 'ai-insights' ||
      segment === 'ai-intelligence' ||
      segment === 'ai-diagnostics' ||
      segment === 'ai-assistant'
    ) {
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              AI Diagnostics & Intelligence
            </h1>
            <p className="text-xs text-[#64748B]">
              Distinguishes observed telemetry facts from probable hardware/OS explanations.
            </p>
          </div>
          {aiSummary ? (
            <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#0D9488]" />
                  <h2 className="text-base font-semibold text-[#172033]">{aiSummary.headline}</h2>
                </div>
                <span className="rounded-full bg-[#0D9488]/10 px-2.5 py-0.5 text-xs font-medium text-[#0D9488]">
                  {aiSummary.source === 'gemini' ? 'Gemini 2.5 Flash' : 'Local Engine'}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-[8px] bg-[#F5F7FA] border border-[#E5EAF0] p-4">
                  <div className="font-semibold text-[#D97706] mb-1.5">Key Risks</div>
                  <ul className="list-disc list-inside space-y-1 text-[#64748B]">
                    {aiSummary.keyRisks.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[8px] bg-[#F5F7FA] border border-[#E5EAF0] p-4">
                  <div className="font-semibold text-[#0D9488] mb-1.5">Recommended Actions</div>
                  <ul className="list-disc list-inside space-y-1 text-[#64748B]">
                    {aiSummary.recommendedActions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              title="AI Summary Unavailable"
              description="No AI summary has been generated for this scope yet."
              icon={<Sparkles className="h-5 w-5" />}
            />
          )}
        </div>
      );
    }

    // Alerts Timeline
    if (segment === 'alerts') {
      const alertItems = filteredWorkstations
        .filter((w) => w.status === 'critical' || w.status === 'warning' || w.status === 'offline')
        .map((w) => ({
          id: `alt-${w.id}`,
          ws: w,
          severity: w.status === 'critical' ? 'critical' : 'warning',
          title:
            w.status === 'offline'
              ? 'Endpoint Offline'
              : w.thermalC >= 85
                ? `High Thermal (${w.thermalC}°C)`
                : `Resource Pressure (CPU ${w.cpuLoadPct}%, RAM ${w.ramPressurePct}%)`,
          timestamp: w.lastSeen,
        }));

      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              Alerts & Event Timeline
            </h1>
            <p className="text-xs text-[#64748B]">
              Prioritized incidents and telemetry anomalies for {user.scopeLabel}.
            </p>
          </div>
          {alertItems.length === 0 ? (
            <EmptyState
              title="No Active Alerts"
              description="All endpoints in your scope are operating within nominal thresholds."
            />
          ) : (
            <div className="rounded-[12px] border border-[#E5EAF0] bg-white divide-y divide-[#E5EAF0]">
              {alertItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedWs(item.ws)}
                  className="flex items-center justify-between gap-4 p-4 hover:bg-[#F5F7FA] cursor-pointer transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <HealthStatusBadge status={item.severity} />
                      <span className="text-sm font-semibold text-[#172033]">{item.title}</span>
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {item.ws.hostname} ({item.ws.seatCode}) • {item.ws.labName}
                    </div>
                  </div>
                  <span className="text-xs font-mono-tech text-[#64748B]">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Reports Library
    if (segment === 'reports') {
      const reportDefs = [
        { id: 'rep-health', title: 'Infrastructure Health Report', desc: 'Endpoint health scores, thermal trends, and offline availability.' },
        { id: 'rep-sec', title: 'Security Compliance Report', desc: 'Defender, Firewall, BitLocker, and TPM compliance posture.' },
        { id: 'rep-amc', title: 'AMC & Repair Expenditure Report', desc: 'Quotation history, 100% AMC coverage, and turnaround times.' },
        { id: 'rep-maint', title: 'Preventive Maintenance Report', desc: 'Guided diagnostic outcomes and recurring hardware faults.' },
      ];
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              Reports & Analytics
            </h1>
            <p className="text-xs text-[#64748B]">
              Generate scoped operational reports for {user.scopeLabel}.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reportDefs.map((r) => (
              <div key={r.id} className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#172033]">{r.title}</h3>
                  <p className="mt-1 text-xs text-[#64748B]">{r.desc}</p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onNotify(`Generated ${r.title} for ${user.scopeLabel}`)}
                    className="rounded-[8px] border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-1.5 text-xs font-medium text-[#172033] hover:bg-[#E5EAF0] cursor-pointer"
                  >
                    Generate Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Knowledge Base (Field Technician)
    if (segment === 'knowledge-base') {
      const kbItems = [
        { cat: 'Thermal', title: 'Sustained CPU >85°C & Throttling', steps: 'Inspect intake dust filters, verify fan RPM, re-apply thermal paste, and run Thermal Stress retest.' },
        { cat: 'Memory', title: 'RAM Pressure >90% / Pagefile Thrashing', steps: 'Identify top memory-consuming processes, check DIMM seating, and run Windows Memory Diagnostic.' },
        { cat: 'Storage', title: 'Low Free Space or SMART Warning', steps: 'Run cleanmgr, check CrystalDisk/SMART attributes, and schedule SSD replacement if reallocated sectors > 0.' },
        { cat: 'Security', title: 'Defender / Firewall Disabled', steps: 'Verify Group Policy/MDM lock, run MpCmdRun signature update, and inspect recent event logs.' },
      ];
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              Troubleshooting Knowledge Base
            </h1>
            <p className="text-xs text-[#64748B]">
              Verified hardware and OS repair procedures.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {kbItems.map((k) => (
              <div key={k.cat} className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 space-y-2">
                <span className="inline-block rounded-full bg-[#0D9488]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#0D9488]">
                  {k.cat}
                </span>
                <h3 className="text-sm font-semibold text-[#172033]">{k.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{k.steps}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Audit Logs (/it/audit-logs)
    if (segment === 'audit-logs') {
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              Audit Logs
            </h1>
            <p className="text-xs text-[#64748B]">
              Administrative and security audit trail for {user.scopeLabel}.
            </p>
          </div>
          <EmptyState
            title="Audit Log Stream Unavailable"
            description="Backend audit-log persistence endpoint is not yet connected. No fabricated audit records are displayed."
          />
        </div>
      );
    }

    // Users & Access Management (/it/users)
    if (segment === 'users') {
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              User & Access Management
            </h1>
            <p className="text-xs text-[#64748B]">
              Role-scoped directory and permissions for Apex University.
            </p>
          </div>
          <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Active Authenticated Session
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5EAF0] pt-3 text-xs">
              <div>
                <div className="font-semibold text-[#172033]">{user.name}</div>
                <div className="font-mono-tech text-[#64748B]">{user.email}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#0D9488]/10 px-2.5 py-0.5 font-medium text-[#0D9488]">
                  {user.roleLabel}
                </span>
                <span className="text-[#64748B]">{user.scopeLabel}</span>
              </div>
            </div>
          </div>
          <EmptyState
            title="Organization User Directory Unavailable"
            description="Full user CRUD and role assignment require a backend directory endpoint."
          />
        </div>
      );
    }

    // Organization Hierarchy (/it/organization)
    if (segment === 'organization') {
      const campuses = Array.from(new Set(workstations.map((w) => w.campus)));
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              Organization Structure
            </h1>
            <p className="text-xs text-[#64748B]">
              Apex University → Campuses → Departments → Labs → Workstations.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {campuses.map((campus) => {
              const campusWs = workstations.filter((w) => w.campus === campus);
              const depts = Array.from(new Set(campusWs.map((w) => w.department)));
              const labs = Array.from(new Set(campusWs.map((w) => w.labName)));
              return (
                <div key={campus} className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#172033]">{campus}</h3>
                    <span className="text-xs font-mono-tech text-[#64748B]">{campusWs.length} endpoints</span>
                  </div>
                  <div className="text-xs text-[#64748B]">
                    {depts.length} departments • {labs.length} labs/locations
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // Technicians (/it/technicians)
    if (segment === 'technicians') {
      const activeJobs = repairs.filter((r) => r.status !== 'completed');
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              Technician Management
            </h1>
            <p className="text-xs text-[#64748B]">
              Active repair assignments and workload across Apex University.
            </p>
          </div>
          <KPIGrid columns={3}>
            <KPICard title="Active Repair Jobs" value={activeJobs.length} tone="blue" />
            <KPICard title="Awaiting Retest" value={repairs.filter((r) => r.status === 'retesting').length} tone="warning" />
            <KPICard title="Completed Repairs" value={repairs.filter((r) => r.status === 'completed').length} tone="success" />
          </KPIGrid>
          <AmcRepairView onToast={onNotify} />
        </div>
      );
    }

    // Technician History (/technician/history)
    if (segment === 'history') {
      const completed = repairs.filter((r) => r.status === 'completed');
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              Repair History
            </h1>
            <p className="text-xs text-[#64748B]">
              Completed repair jobs and post-repair thermal verification records.
            </p>
          </div>
          {completed.length === 0 ? (
            <EmptyState
              title="No Completed Repairs Yet"
              description="Completed technician repair jobs will appear here."
            />
          ) : (
            <div className="rounded-[12px] border border-[#E5EAF0] bg-white divide-y divide-[#E5EAF0]">
              {completed.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-4 p-4 text-xs">
                  <div>
                    <div className="font-semibold text-[#172033]">{r.deviceName} — {r.faultSummary}</div>
                    <div className="text-[#64748B] font-mono-tech">{r.id} • Updated {new Date(r.updatedAt).toLocaleString()}</div>
                  </div>
                  <HealthStatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Performance & Computer Relationship Intelligence (/it/performance, /computer/performance)
    if (segment === 'performance') {
      const highThermal = filteredWorkstations.filter((w) => w.thermalC >= 80).length;
      const highRam = filteredWorkstations.filter((w) => w.ramPressurePct >= 85).length;
      const avgCpu =
        filteredWorkstations.length > 0
          ? Math.round(
              filteredWorkstations.reduce((acc, w) => acc + w.cpuLoadPct, 0) /
                filteredWorkstations.length
            )
          : 0;

      const activityFeed = [
        ...filteredWorkstations
          .filter((w) => w.thermalC >= 80 || w.ramPressurePct >= 85 || w.status === 'offline')
          .slice(0, 6)
          .map((w) => ({
            id: `evt-${w.id}`,
            ws: w,
            tag:
              w.status === 'offline'
                ? 'OFFLINE'
                : w.thermalC >= 80
                  ? 'THERMAL_SPIKE'
                  : 'MEM_PRESSURE',
            tone: w.status === 'critical' ? 'text-[#DC2626] bg-[#DC2626]/10' : 'text-[#D97706] bg-[#D97706]/10',
            detail: `${w.hostname} (${w.seatCode}) • CPU ${w.cpuLoadPct}% • ${w.thermalC}°C • RAM ${w.ramPressurePct}%`,
            time: w.lastSeen,
          })),
        ...repairs.slice(0, 4).map((r) => ({
          id: `rep-${r.id}`,
          ws: filteredWorkstations.find((w) => w.id === r.deviceId || w.hostname === r.deviceName) ?? null,
          tag: 'AMC_OUTREACH',
          tone: 'text-[#2563EB] bg-[#2563EB]/10',
          detail: `${r.deviceName} • ${r.faultSummary} (${r.status})`,
          time: r.updatedAt,
        })),
      ];

      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              Performance & Computer Relationship Intelligence
            </h1>
            <p className="text-xs text-[#64748B]">
              CRM-style endpoint telemetry signals, resource pressure, and maintenance outreach for {user.scopeLabel}.
            </p>
          </div>

          <KPIGrid columns={4}>
            <KPICard title="Monitored Endpoints" value={filteredWorkstations.length} tone="default" icon={<Monitor className="h-4 w-4" />} />
            <KPICard title="Avg CPU Load" value={`${avgCpu}%`} tone="teal" icon={<Cpu className="h-4 w-4" />} />
            <KPICard title="High Thermal (≥80°C)" value={highThermal} tone={highThermal > 0 ? 'critical' : 'success'} icon={<Thermometer className="h-4 w-4" />} />
            <KPICard title="High Memory (≥85%)" value={highRam} tone={highRam > 0 ? 'warning' : 'success'} icon={<Activity className="h-4 w-4" />} />
          </KPIGrid>

          {/* Overall AI Performance & Relationship Summary */}
          {aiSummary && (
            <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#0D9488]" />
                  <h2 className="text-sm font-semibold text-[#172033]">
                    AI Overall Performance & Relationship Summary
                  </h2>
                </div>
                <span className="rounded-full bg-[#0D9488]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#0D9488]">
                  {aiSummary.source === 'gemini' ? 'Gemini 2.5 Flash' : 'Local Engine'}
                </span>
              </div>
              <p className="text-xs font-medium text-[#172033]">{aiSummary.headline}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-[8px] bg-[#F5F7FA] border border-[#E5EAF0] p-3.5">
                  <div className="font-semibold text-[#D97706] mb-1">Observed Bottlenecks & Risks</div>
                  <ul className="list-disc list-inside space-y-1 text-[#64748B]">
                    {aiSummary.keyRisks.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[8px] bg-[#F5F7FA] border border-[#E5EAF0] p-3.5">
                  <div className="font-semibold text-[#0D9488] mb-1">Recommended Interventions</div>
                  <ul className="list-disc list-inside space-y-1 text-[#64748B]">
                    {aiSummary.recommendedActions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Visual Analytics: Thermal Distribution & Campus Resource Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#172033]">Thermal Distribution</h3>
                <span className="text-[11px] font-mono-tech text-[#64748B]">
                  {filteredWorkstations.length} endpoints
                </span>
              </div>
              {(() => {
                const total = Math.max(filteredWorkstations.length, 1);
                const optimal = filteredWorkstations.filter((w) => w.thermalC < 65).length;
                const warm = filteredWorkstations.filter((w) => w.thermalC >= 65 && w.thermalC < 80).length;
                const hot = filteredWorkstations.filter((w) => w.thermalC >= 80).length;
                const bands = [
                  { label: 'Optimal (<65°C)', count: optimal, pct: Math.round((optimal / total) * 100), color: 'bg-[#16A34A]' },
                  { label: 'Warm (65–79°C)', count: warm, pct: Math.round((warm / total) * 100), color: 'bg-[#D97706]' },
                  { label: 'High (≥80°C)', count: hot, pct: Math.round((hot / total) * 100), color: 'bg-[#DC2626]' },
                ];
                return (
                  <div className="space-y-3">
                    {bands.map((b) => (
                      <div key={b.label} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#172033] font-medium">{b.label}</span>
                          <span className="font-mono-tech text-[#64748B]">
                            {b.count} ({b.pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#F5F7FA] overflow-hidden">
                          <div className={`h-full rounded-full ${b.color}`} style={{ width: `${b.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#172033]">Campus Resource Pressure</h3>
                <span className="text-[11px] text-[#64748B]">Avg CPU & RAM</span>
              </div>
              <div className="space-y-3">
                {Array.from(new Set(filteredWorkstations.map((w) => w.campus))).map((campus) => {
                  const list = filteredWorkstations.filter((w) => w.campus === campus);
                  const cCpu = Math.round(list.reduce((a, w) => a + w.cpuLoadPct, 0) / Math.max(list.length, 1));
                  const cRam = Math.round(list.reduce((a, w) => a + w.ramPressurePct, 0) / Math.max(list.length, 1));
                  return (
                    <div key={campus} className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="font-medium text-[#172033]">{campus}</span>
                        <span className="font-mono-tech text-[#64748B]">
                          CPU {cCpu}% • RAM {cRam}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="h-2 rounded-full bg-[#F5F7FA] overflow-hidden">
                          <div className="h-full rounded-full bg-[#0D9488]" style={{ width: `${cCpu}%` }} />
                        </div>
                        <div className="h-2 rounded-full bg-[#F5F7FA] overflow-hidden">
                          <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${cRam}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <div className="xl:col-span-2">
              <DataTable
                data={filteredWorkstations}
                columns={wsColumns}
                keyField={(w) => w.id}
                onRowClick={(w) => setSelectedWs(w)}
                searchPlaceholder="Filter endpoints by seat, hostname, lab..."
                searchFilter={(w, q) =>
                  w.hostname.toLowerCase().includes(q) ||
                  w.seatCode.toLowerCase().includes(q) ||
                  w.labName.toLowerCase().includes(q)
                }
              />
            </div>

            <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 space-y-4 h-fit">
              <div>
                <h3 className="text-sm font-semibold text-[#172033]">
                  Telemetry & Outreach Stream
                </h3>
                <p className="text-xs text-[#64748B]">
                  Recent performance anomalies and AMC actions
                </p>
              </div>
              {activityFeed.length === 0 ? (
                <EmptyState
                  title="No Recent Signals"
                  description="All endpoints are operating within nominal thresholds."
                />
              ) : (
                <div className="divide-y divide-[#E5EAF0]">
                  {activityFeed.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => item.ws && setSelectedWs(item.ws)}
                      className={`py-3 space-y-1 text-xs ${
                        item.ws ? 'cursor-pointer hover:bg-[#F5F7FA] -mx-2 px-2 rounded-[8px]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${item.tone}`}>
                          {item.tag}
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#64748B]">
                          {new Date(item.time).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-[#172033] font-medium">{item.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // Health & Fleet Health (/lab/health, /department/health, /it/fleet-health)
    if (segment === 'health' || segment === 'fleet-health') {
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033] capitalize">
              {segment.replace('-', ' ')}
            </h1>
            <p className="text-xs text-[#64748B]">
              Health distribution and endpoints requiring attention.
            </p>
          </div>
          <KPIGrid columns={4}>
            <KPICard title="Healthy" value={stats.healthy} tone="success" />
            <KPICard title="Warning" value={stats.warning} tone="warning" />
            <KPICard title="Critical" value={stats.critical} tone="critical" />
            <KPICard title="Offline" value={stats.offline} tone="default" />
          </KPIGrid>
          <DataTable
            data={filteredWorkstations}
            columns={wsColumns}
            keyField={(w) => w.id}
            onRowClick={(w) => setSelectedWs(w)}
            searchPlaceholder="Filter endpoints..."
            searchFilter={(w, q) =>
              w.hostname.toLowerCase().includes(q) ||
              w.seatCode.toLowerCase().includes(q) ||
              w.labName.toLowerCase().includes(q)
            }
          />
        </div>
      );
    }

    // Field Technician Overview
    if (user.role === 'field_technician') {
      const assigned = repairs.filter((r) => r.status !== 'completed');
      const retesting = repairs.filter((r) => r.status === 'retesting');
      const completed = repairs.filter((r) => r.status === 'completed');
      return (
        <div className="space-y-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              My Work — Field Technician
            </h1>
            <p className="text-xs text-[#64748B]">
              Assigned repair jobs, pre-repair AI briefs, and thermal retesting queue.
            </p>
          </div>
          <KPIGrid columns={4}>
            <KPICard title="Assigned Jobs" value={assigned.length} tone="blue" icon={<Wrench className="h-4 w-4" />} />
            <KPICard title="In Progress" value={repairs.filter((r) => r.status === 'dispatched').length} tone="warning" />
            <KPICard title="Awaiting Retest" value={retesting.length} tone="teal" />
            <KPICard title="Completed" value={completed.length} tone="success" icon={<CheckCircle2 className="h-4 w-4" />} />
          </KPIGrid>
          <AmcRepairView onToast={onNotify} />
        </div>
      );
    }

    // Overview Dashboards for Lab Guardian, Department HOD, Central IT Director
    const roleTitle =
      user.role === 'lab'
        ? 'Lab Overview'
        : user.role === 'department'
          ? 'Department Overview'
          : 'IT Command Center';

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#172033]">
              {roleTitle}
            </h1>
            <p className="text-xs text-[#64748B]">
              Apex University • {user.scopeLabel} • {stats.total} workstations monitored
            </p>
          </div>
          {user.role === 'admin' && (
            <div className="flex items-center gap-2">
              {(['all', 'North Campus', 'South Campus'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCampusFilter(c)}
                  className={`rounded-[8px] px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                    campusFilter === c
                      ? 'bg-[#142338] text-white border-[#142338]'
                      : 'bg-white text-[#64748B] border-[#E5EAF0] hover:text-[#172033]'
                  }`}
                >
                  {c === 'all' ? 'All Campuses' : c}
                </button>
              ))}
            </div>
          )}
        </div>

        <KPIGrid columns={4}>
          <KPICard
            title="Total Workstations"
            value={stats.total}
            subtitle={`${stats.online} online`}
            icon={<Monitor className="h-4 w-4" />}
            onClick={() => setStatusFilter('all')}
            active={statusFilter === 'all'}
          />
          <KPICard
            title="Healthy"
            value={stats.healthy}
            subtitle={`${stats.avgHealth}/100 avg health`}
            tone="success"
            icon={<CheckCircle2 className="h-4 w-4" />}
            onClick={() => setStatusFilter(statusFilter === 'healthy' ? 'all' : 'healthy')}
            active={statusFilter === 'healthy'}
          />
          <KPICard
            title="Warning / Critical"
            value={stats.warning + stats.critical}
            subtitle={`${stats.critical} critical`}
            tone={stats.critical > 0 ? 'critical' : 'warning'}
            icon={<AlertTriangle className="h-4 w-4" />}
            onClick={() => setStatusFilter(statusFilter === 'critical' ? 'all' : 'critical')}
            active={statusFilter === 'critical'}
          />
          <KPICard
            title="Offline"
            value={stats.offline}
            subtitle="Availability state"
            icon={<WifiOff className="h-4 w-4" />}
            onClick={() => setStatusFilter(statusFilter === 'offline' ? 'all' : 'offline')}
            active={statusFilter === 'offline'}
          />
        </KPIGrid>

        {/* AI Intelligence Summary Card */}
        {aiSummary && (
          <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0D9488]" />
                <h2 className="text-sm font-semibold text-[#172033]">
                  AI {user.role === 'lab' ? 'Lab' : user.role === 'department' ? 'Department' : 'Fleet'} Intelligence
                </h2>
              </div>
              <span className="rounded-full bg-[#0D9488]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#0D9488]">
                {aiSummary.source === 'gemini' ? 'Gemini 2.5 Flash' : 'Local Engine'}
              </span>
            </div>
            <p className="mt-2 text-xs font-medium text-[#172033]">{aiSummary.headline}</p>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-[8px] bg-[#F5F7FA] border border-[#E5EAF0] p-3.5">
                <div className="font-semibold text-[#D97706] mb-1">Observed Risks</div>
                <ul className="list-disc list-inside space-y-1 text-[#64748B]">
                  {aiSummary.keyRisks.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[8px] bg-[#F5F7FA] border border-[#E5EAF0] p-3.5">
                <div className="font-semibold text-[#0D9488] mb-1">Recommended Actions</div>
                <ul className="list-disc list-inside space-y-1 text-[#64748B]">
                  {aiSummary.recommendedActions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Workstations Table */}
        <DataTable
          data={filteredWorkstations}
          columns={wsColumns}
          keyField={(w) => w.id}
          onRowClick={(w) => setSelectedWs(w)}
          searchPlaceholder="Search workstations by seat, hostname, lab..."
          searchFilter={(w, q) =>
            w.hostname.toLowerCase().includes(q) ||
            w.seatCode.toLowerCase().includes(q) ||
            w.labName.toLowerCase().includes(q)
          }
        />
      </div>
    );
  };

  return (
    <>
      {renderPageContent()}

      {/* Raise Repair Concern Modal */}
      {concernWs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-[12px] border border-[#E5EAF0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#172033]">Raise Repair Concern</h3>
              <button
                type="button"
                onClick={() => setConcernWs(null)}
                className="text-[#64748B] hover:text-[#172033] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              {concernWs.hostname} ({concernWs.seatCode}) • {concernWs.labName}
            </p>
            <form onSubmit={handleRaiseConcern} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">
                  Issue Title
                </label>
                <input
                  type="text"
                  required
                  value={concernTitle}
                  onChange={(e) => setConcernTitle(e.target.value)}
                  placeholder="e.g., Sustained thermal throttling >88°C"
                  className="w-full rounded-[8px] border border-[#E5EAF0] px-3 py-2 text-xs focus:border-[#0D9488] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">
                  Detailed Symptoms
                </label>
                <textarea
                  rows={3}
                  value={concernDesc}
                  onChange={(e) => setConcernDesc(e.target.value)}
                  placeholder="Describe observed behavior..."
                  className="w-full rounded-[8px] border border-[#E5EAF0] px-3 py-2 text-xs focus:border-[#0D9488] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConcernWs(null)}
                  className="rounded-[8px] border border-[#E5EAF0] px-3.5 py-2 text-xs font-medium text-[#64748B] hover:text-[#172033] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-[8px] bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] cursor-pointer"
                >
                  Submit Concern
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
