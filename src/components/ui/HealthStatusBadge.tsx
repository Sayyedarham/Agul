import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  WifiOff,
  Clock,
  Wrench,
  Activity,
} from 'lucide-react';

export type ApexStatus =
  | 'healthy'
  | 'warning'
  | 'critical'
  | 'offline'
  | 'quoted'
  | 'approved'
  | 'dispatched'
  | 'retesting'
  | 'completed'
  | 'pending'
  | 'in_progress'
  | 'rejected';

const STATUS_CONFIG: Record<
  ApexStatus,
  { label: string; classes: string; Icon: React.FC<{ className?: string }> }
> = {
  healthy: {
    label: 'Healthy',
    classes: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20',
    Icon: CheckCircle2,
  },
  warning: {
    label: 'Warning',
    classes: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/20',
    Icon: AlertTriangle,
  },
  critical: {
    label: 'Critical',
    classes: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20',
    Icon: XCircle,
  },
  offline: {
    label: 'Offline',
    classes: 'bg-[#64748B]/10 text-[#64748B] border-[#64748B]/20',
    Icon: WifiOff,
  },
  quoted: {
    label: 'Quoted',
    classes: 'bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/20',
    Icon: Clock,
  },
  approved: {
    label: 'Approved',
    classes: 'bg-[#0D9488]/10 text-[#0D9488] border-[#0D9488]/20',
    Icon: CheckCircle2,
  },
  dispatched: {
    label: 'Dispatched',
    classes: 'bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/20',
    Icon: Wrench,
  },
  retesting: {
    label: 'Retesting',
    classes: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/20',
    Icon: Activity,
  },
  completed: {
    label: 'Completed',
    classes: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20',
    Icon: CheckCircle2,
  },
  pending: {
    label: 'Pending',
    classes: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/20',
    Icon: Clock,
  },
  in_progress: {
    label: 'In Progress',
    classes: 'bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/20',
    Icon: Activity,
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20',
    Icon: XCircle,
  },
};

export const HealthStatusBadge: React.FC<{
  status: ApexStatus | string;
  size?: 'sm' | 'md';
}> = ({ status, size = 'sm' }) => {
  const cfg = STATUS_CONFIG[status as ApexStatus] ?? {
    label: String(status),
    classes: 'bg-[#64748B]/10 text-[#64748B] border-[#64748B]/20',
    Icon: Clock,
  };
  const { Icon } = cfg;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      } ${cfg.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
};
