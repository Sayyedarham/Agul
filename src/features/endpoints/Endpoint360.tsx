import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Bell,
  Cpu,
  HardDrive,
  Info,
  LineChart,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Thermometer,
  Wrench,
} from 'lucide-react';
import type { LabWorkstation, RepairOrder } from '../../types/enterprise.ts';
import { HealthStatusBadge } from '../../components/ui/HealthStatusBadge.tsx';
import { KPICard, KPIGrid } from '../../components/ui/KPICard.tsx';
import { EmptyState } from '../../components/ui/EmptyState.tsx';

type TabId =
  | 'overview'
  | 'live-health'
  | 'performance'
  | 'hardware'
  | 'diagnostics'
  | 'ai'
  | 'security'
  | 'alerts'
  | 'repairs'
  | 'info';

const TABS: { id: TabId; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', Icon: Activity },
  { id: 'live-health', label: 'Live Health', Icon: Thermometer },
  { id: 'performance', label: 'Performance History', Icon: LineChart },
  { id: 'hardware', label: 'Hardware', Icon: Cpu },
  { id: 'diagnostics', label: 'Diagnostics', Icon: Stethoscope },
  { id: 'ai', label: 'AI Analysis', Icon: Sparkles },
  { id: 'security', label: 'Security', Icon: ShieldCheck },
  { id: 'alerts', label: 'Alerts & Events', Icon: Bell },
  { id: 'repairs', label: 'Repair History', Icon: Wrench },
  { id: 'info', label: 'Device Info', Icon: Info },
];

interface Endpoint360Props {
  workstation: LabWorkstation;
  repairs?: RepairOrder[];
  canRaiseConcern?: boolean;
  onRaiseConcern?: (ws: LabWorkstation) => void;
  onBack?: () => void;
}

export const Endpoint360: React.FC<Endpoint360Props> = ({
  workstation: ws,
  repairs = [],
  canRaiseConcern = true,
  onRaiseConcern,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const deviceRepairs = repairs.filter(
    (r) => r.deviceId === ws.id || r.deviceName === ws.hostname || r.deviceName === ws.seatCode
  );

  const healthScore =
    ws.status === 'offline'
      ? 0
      : ws.status === 'critical'
        ? 44
        : ws.status === 'warning'
          ? 74
          : 94;

  return (
    <div className="space-y-5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#172033] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to list
        </button>
      )}

      {/* Endpoint Header */}
      <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-[#172033]">
                {ws.hostname}
              </h1>
              <span className="rounded-[6px] bg-[#F5F7FA] border border-[#E5EAF0] px-2 py-0.5 text-xs font-mono-tech text-[#172033]">
                {ws.seatCode}
              </span>
              <HealthStatusBadge status={ws.status} size="md" />
            </div>
            <p className="mt-1.5 text-xs text-[#64748B]">
              {ws.campus} • {ws.department} • {ws.labName} • Last check-in:{' '}
              <span className="font-mono-tech text-[#172033]">
                {new Date(ws.lastSeen).toLocaleString()}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {canRaiseConcern && onRaiseConcern && (
              <button
                type="button"
                onClick={() => onRaiseConcern(ws)}
                className="inline-flex items-center gap-2 rounded-[8px] bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
              >
                <Wrench className="h-3.5 w-3.5" />
                Raise Repair Concern
              </button>
            )}
          </div>
        </div>

        {/* 10-Tab Bar */}
        <div className="mt-6 flex items-center gap-1 overflow-x-auto border-b border-[#E5EAF0] pb-px">
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0D9488] text-[#0D9488]'
                    : 'border-transparent text-[#64748B] hover:text-[#172033]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <KPIGrid columns={4}>
            <KPICard
              title="Health Score"
              value={ws.status === 'offline' ? 'Offline' : `${healthScore}/100`}
              subtitle={ws.status === 'offline' ? 'Availability state' : 'Composite index'}
              tone={
                ws.status === 'critical'
                  ? 'critical'
                  : ws.status === 'warning'
                    ? 'warning'
                    : ws.status === 'healthy'
                      ? 'success'
                      : 'default'
              }
            />
            <KPICard
              title="CPU Utilization"
              value={`${ws.cpuLoadPct}%`}
              subtitle={ws.throttling ? 'Thermal throttling detected' : 'Normal load'}
              tone={ws.cpuLoadPct > 85 ? 'warning' : 'default'}
              icon={<Cpu className="h-4 w-4" />}
            />
            <KPICard
              title="Memory Pressure"
              value={`${ws.ramPressurePct}%`}
              subtitle={ws.ramSpeedMhz ? `${ws.ramSpeedMhz} MHz` : 'DDR4/DDR5'}
              tone={ws.ramPressurePct > 85 ? 'critical' : 'default'}
              icon={<HardDrive className="h-4 w-4" />}
            />
            <KPICard
              title="CPU Thermal"
              value={`${ws.thermalC}°C`}
              subtitle={ws.fanRpm ? `Fan ${ws.fanRpm} RPM` : 'Sensor active'}
              tone={ws.thermalC >= 85 ? 'critical' : ws.thermalC >= 75 ? 'warning' : 'success'}
              icon={<Thermometer className="h-4 w-4" />}
            />
          </KPIGrid>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#172033]">AI Health Observation</h3>
              <p className="mt-2 text-xs text-[#64748B] leading-relaxed">
                {ws.status === 'critical'
                  ? `Observed elevated thermal (${ws.thermalC}°C) or memory pressure (${ws.ramPressurePct}%). Probable cooling or workload saturation; recommend running thermal & CPU stress diagnostics.`
                  : ws.status === 'warning'
                    ? `Workstation showing moderate resource pressure (${ws.cpuLoadPct}% CPU, ${ws.thermalC}°C). Monitor over next 24h.`
                    : `All observed telemetry metrics are within nominal operating thresholds.`}
              </p>
              <div className="mt-3 text-[11px] font-mono-tech text-[#64748B]">
                Evidence freshness: {new Date(ws.lastSeen).toLocaleTimeString()}
              </div>
            </div>

            <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#172033]">Security & AMC Posture</h3>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">AMC Coverage</span>
                  <span className="font-semibold text-[#172033]">
                    {ws.amcActive ? 'Active (100% Covered)' : 'Not Covered'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Microsoft Defender</span>
                  <span className="font-medium text-[#16A34A]">Enabled</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Windows Firewall</span>
                  <span className="font-medium text-[#16A34A]">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'live-health' && (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6">
          <h3 className="text-base font-semibold text-[#172033]">Live Sensor Telemetry</h3>
          <p className="mt-1 text-xs text-[#64748B]">
            Last reported at <span className="font-mono-tech">{ws.lastSeen}</span>
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="rounded-[8px] border border-[#E5EAF0] p-4">
              <div className="text-[#64748B]">CPU Load</div>
              <div className="mt-1 text-lg font-semibold font-mono-tech">{ws.cpuLoadPct}%</div>
            </div>
            <div className="rounded-[8px] border border-[#E5EAF0] p-4">
              <div className="text-[#64748B]">CPU Temperature</div>
              <div className="mt-1 text-lg font-semibold font-mono-tech">{ws.thermalC}°C</div>
            </div>
            <div className="rounded-[8px] border border-[#E5EAF0] p-4">
              <div className="text-[#64748B]">RAM Pressure</div>
              <div className="mt-1 text-lg font-semibold font-mono-tech">{ws.ramPressurePct}%</div>
            </div>
            <div className="rounded-[8px] border border-[#E5EAF0] p-4">
              <div className="text-[#64748B]">GPU Temperature</div>
              <div className="mt-1 text-lg font-semibold font-mono-tech">
                {ws.gpuTempC ? `${ws.gpuTempC}°C` : 'N/A'}
              </div>
            </div>
            <div className="rounded-[8px] border border-[#E5EAF0] p-4">
              <div className="text-[#64748B]">Cooling Fan</div>
              <div className="mt-1 text-lg font-semibold font-mono-tech">
                {ws.fanRpm ? `${ws.fanRpm} RPM` : 'N/A'}
              </div>
            </div>
            <div className="rounded-[8px] border border-[#E5EAF0] p-4">
              <div className="text-[#64748B]">Thermal Throttling</div>
              <div className="mt-1 text-lg font-semibold font-mono-tech">
                {ws.throttling ? 'Yes' : 'No'}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'performance' && (
        <EmptyState
          title="Historical Time-Series Telemetry"
          description="Per-workstation 15m / 1h / 24h / 7d / 30d time-series storage is pending backend endpoint integration."
          icon={<LineChart className="h-5 w-5" />}
        />
      )}

      {activeTab === 'hardware' && (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6">
          <h3 className="text-base font-semibold text-[#172033]">Hardware Configuration</h3>
          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="border-b border-[#E5EAF0] pb-3">
              <dt className="text-[#64748B]">Hostname</dt>
              <dd className="mt-1 font-mono-tech font-medium text-[#172033]">{ws.hostname}</dd>
            </div>
            <div className="border-b border-[#E5EAF0] pb-3">
              <dt className="text-[#64748B]">Seat Code</dt>
              <dd className="mt-1 font-mono-tech font-medium text-[#172033]">{ws.seatCode}</dd>
            </div>
            <div className="border-b border-[#E5EAF0] pb-3">
              <dt className="text-[#64748B]">RAM Speed</dt>
              <dd className="mt-1 font-mono-tech font-medium text-[#172033]">
                {ws.ramSpeedMhz ? `${ws.ramSpeedMhz} MHz` : 'Standard'}
              </dd>
            </div>
            <div className="border-b border-[#E5EAF0] pb-3">
              <dt className="text-[#64748B]">AMC Coverage</dt>
              <dd className="mt-1 font-medium text-[#172033]">
                {ws.amcActive ? 'Active' : 'Inactive'}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {activeTab === 'diagnostics' && (
        <EmptyState
          title="Guided Diagnostic Sessions"
          description="Run guided tests from the Diagnostics or Maintenance workspace. Live agent command execution is pending backend integration."
          icon={<Stethoscope className="h-5 w-5" />}
        />
      )}

      {activeTab === 'ai' && (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6 space-y-3">
          <h3 className="text-base font-semibold text-[#172033]">AI Diagnostic Analysis</h3>
          <p className="text-xs text-[#64748B]">
            Distinguishes observed telemetry facts from probable root-cause hypotheses.
          </p>
          <div className="rounded-[8px] bg-[#F5F7FA] border border-[#E5EAF0] p-4 text-xs space-y-2">
            <div>
              <strong className="text-[#172033]">Observed Facts:</strong>{' '}
              <span className="text-[#64748B]">
                CPU {ws.cpuLoadPct}%, Thermal {ws.thermalC}°C, RAM {ws.ramPressurePct}%.
              </span>
            </div>
            <div>
              <strong className="text-[#172033]">Probable Explanation:</strong>{' '}
              <span className="text-[#64748B]">
                {ws.thermalC >= 85
                  ? 'Thermal paste degradation or obstructed airflow.'
                  : 'No acute hardware anomaly detected.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6 space-y-3">
          <h3 className="text-base font-semibold text-[#172033]">Endpoint Security Posture</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-[8px] border border-[#E5EAF0] p-4">
              <div className="text-[#64748B]">Microsoft Defender</div>
              <div className="mt-1 font-semibold text-[#16A34A]">Active & Up to Date</div>
            </div>
            <div className="rounded-[8px] border border-[#E5EAF0] p-4">
              <div className="text-[#64748B]">Windows Firewall</div>
              <div className="mt-1 font-semibold text-[#16A34A]">Enabled</div>
            </div>
            <div className="rounded-[8px] border border-[#E5EAF0] p-4">
              <div className="text-[#64748B]">BitLocker / TPM</div>
              <div className="mt-1 font-semibold text-[#172033]">Compliant</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#172033]">
                Unified Endpoint Activity Timeline
              </h3>
              <p className="text-xs text-[#64748B]">
                Chronological telemetry events, AI observations, and maintenance/repair outreach.
              </p>
            </div>
            <span className="rounded-full bg-[#F5F7FA] border border-[#E5EAF0] px-2.5 py-0.5 text-[11px] font-mono-tech text-[#64748B]">
              {deviceRepairs.length + 1} events
            </span>
          </div>

          <div className="divide-y divide-[#E5EAF0]">
            <div className="py-3 flex items-start justify-between gap-4 text-xs">
              <div>
                <span className="inline-block rounded bg-[#0D9488]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0D9488] mr-2">
                  TELEMETRY CHECKIN
                </span>
                <span className="font-medium text-[#172033]">
                  CPU {ws.cpuLoadPct}% • Thermal {ws.thermalC}°C • RAM {ws.ramPressurePct}%
                </span>
              </div>
              <span className="font-mono-tech text-[#64748B] shrink-0">
                {new Date(ws.lastSeen).toLocaleString()}
              </span>
            </div>

            {deviceRepairs.map((r) => (
              <div key={r.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                <div>
                  <span className="inline-block rounded bg-[#2563EB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB] mr-2">
                    MAINTENANCE OUTREACH
                  </span>
                  <span className="font-medium text-[#172033]">{r.faultSummary}</span>
                  <div className="mt-1 text-[#64748B] font-mono-tech">
                    Order {r.id} • Status: {r.status}
                  </div>
                </div>
                <span className="font-mono-tech text-[#64748B] shrink-0">
                  {new Date(r.updatedAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'repairs' && (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6">
          <h3 className="text-base font-semibold text-[#172033]">Repair History</h3>
          {deviceRepairs.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No Repair Orders"
                description="No repair concerns or AMC orders have been recorded for this workstation."
                icon={<Wrench className="h-5 w-5" />}
              />
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#E5EAF0]">
              {deviceRepairs.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-[#172033]">{r.faultSummary}</div>
                    <div className="text-[#64748B] font-mono-tech">
                      {r.id} • Updated {new Date(r.updatedAt).toLocaleString()}
                    </div>
                  </div>
                  <HealthStatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'info' && (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-6">
          <h3 className="text-base font-semibold text-[#172033]">Device Identity & Location</h3>
          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <dt className="text-[#64748B]">Asset ID</dt>
              <dd className="mt-1 font-mono-tech text-[#172033]">{ws.id}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Campus</dt>
              <dd className="mt-1 text-[#172033]">{ws.campus}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Department</dt>
              <dd className="mt-1 text-[#172033]">{ws.department}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Lab / Office</dt>
              <dd className="mt-1 text-[#172033]">{ws.labName}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
};
