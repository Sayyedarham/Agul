import React from 'react';
import { Inbox } from 'lucide-react';

export const EmptyState: React.FC<{
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}> = ({ title, description, icon, action }) => (
  <div className="rounded-[12px] border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F7FA] text-[#64748B]">
      {icon ?? <Inbox className="h-5 w-5" />}
    </div>
    <h3 className="text-sm font-semibold text-[#172033]">{title}</h3>
    <p className="mx-auto mt-1 max-w-md text-xs text-[#64748B]">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
