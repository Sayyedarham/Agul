import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    direction: 'up' | 'down' | 'neutral';
    positive?: boolean;
  };
  tone?: 'default' | 'success' | 'warning' | 'critical' | 'teal' | 'blue';
  onClick?: () => void;
  active?: boolean;
}

const TONE_ACCENT: Record<NonNullable<KPICardProps['tone']>, string> = {
  default: 'text-[#172033]',
  success: 'text-[#16A34A]',
  warning: 'text-[#D97706]',
  critical: 'text-[#DC2626]',
  teal: 'text-[#0D9488]',
  blue: 'text-[#2563EB]',
};

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  tone = 'default',
  onClick,
  active,
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left rounded-[12px] border bg-white p-5 transition-colors ${
        active
          ? 'border-[#0D9488] ring-2 ring-[#0D9488]/15'
          : 'border-[#E5EAF0] hover:border-[#CBD5E1]'
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-[#64748B] uppercase tracking-wider">
          {title}
        </span>
        {icon && <span className="text-[#64748B] shrink-0">{icon}</span>}
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <span className={`text-2xl font-semibold tracking-tight font-mono-tech ${TONE_ACCENT[tone]}`}>
          {value}
        </span>
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-medium ${
              trend.positive === true
                ? 'text-[#16A34A]'
                : trend.positive === false
                  ? 'text-[#DC2626]'
                  : 'text-[#64748B]'
            }`}
          >
            {trend.direction === 'up' && <ArrowUpRight className="h-3.5 w-3.5" />}
            {trend.direction === 'down' && <ArrowDownRight className="h-3.5 w-3.5" />}
            {trend.value}
          </span>
        )}
      </div>
      {subtitle && <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>}
    </Tag>
  );
};

export const KPIGrid: React.FC<{
  children: React.ReactNode;
  columns?: 2 | 3 | 4 | 5;
}> = ({ children, columns = 4 }) => {
  const colsClass =
    columns === 5
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : columns === 2
          ? 'grid-cols-1 sm:grid-cols-2'
          : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4';
  return <div className={`grid ${colsClass} gap-4`}>{children}</div>;
};
