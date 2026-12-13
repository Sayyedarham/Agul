import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Truck,
  Wrench,
} from 'lucide-react';
import type { RepairOrder, RepairTechBrief } from '../types/enterprise.ts';
import { AiRepairBriefPanel } from './AiAgentPanel.tsx';
import { useAuth } from '../context/AuthContext.tsx';

interface AmcRepairViewProps {
  onToast: (msg: string) => void;
}

export default function AmcRepairView({ onToast }: AmcRepairViewProps) {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState<RepairOrder[]>([]);
  const [brief, setBrief] = useState<RepairTechBrief | null>(null);

  const loadBrief = async (deviceId: string) => {
    const res = await fetch('/api/enterprise/ai/repair-brief', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ deviceId }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.brief) setBrief(data.brief);
    }
  };

  const loadOrders = () => {
    fetch('/api/enterprise/repairs', {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.orders) setOrders(d.orders);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleAction = async (
    id: string,
    action: 'approve' | 'dispatch' | 'retest' | 'complete'
  ) => {
    const res = await fetch(`/api/enterprise/repairs/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      onToast(`Repair order ${id} updated (${action}).`);
      loadOrders();
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Wrench className="h-5 w-5 text-cyan-400" />
            AMC Quotation & Technician Dispatch
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Automated 100% AMC coverage quotes, field engineer dispatch, and thermal retest sign-off.
          </p>
        </div>
      </div>

      {brief && <AiRepairBriefPanel brief={brief} onClose={() => setBrief(null)} />}

      <div className="space-y-3">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-cyan-400">{order.id}</span>
                <span className="text-sm font-semibold text-white">{order.deviceName}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 uppercase">
                  {order.status}
                </span>
              </div>
              <p className="text-xs text-slate-300">{order.faultSummary}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                <span>
                  Quote: <strong className="text-slate-200">${order.estimatedCost}</strong>
                </span>
                <span>
                  AMC Discount:{' '}
                  <strong className="text-emerald-400">{order.discountPercent}%</strong>
                </span>
                <span>
                  Final Cost: <strong className="text-white">${order.finalCost}</strong>
                </span>
                {order.technicianName && (
                  <span>
                    Tech: <strong className="text-slate-200">{order.technicianName}</strong>
                  </span>
                )}
                {order.beforeTempC && (
                  <span>
                    Thermal: {order.beforeTempC}°C →{' '}
                    {order.afterTempC ? (
                      <strong className="text-emerald-400">{order.afterTempC}°C</strong>
                    ) : (
                      'pending retest'
                    )}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => loadBrief(order.deviceId)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200"
              >
                <Bot className="h-3.5 w-3.5 text-cyan-400" />
                AI Repair Brief
              </button>
              {order.status === 'quoted' &&
                (user?.role === 'admin' || user?.role === 'department') && (
                <button
                  onClick={() => handleAction(order.id, 'approve')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 px-3 py-1.5 text-xs font-medium text-cyan-300"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Approve Quote
                </button>
              )}
              {order.status === 'approved' &&
                (user?.role === 'admin' || user?.role === 'field_technician') && (
                <button
                  onClick={() => handleAction(order.id, 'dispatch')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 px-3 py-1.5 text-xs font-medium text-indigo-300"
                >
                  <Truck className="h-3.5 w-3.5" />
                  Dispatch Tech
                </button>
              )}
              {order.status === 'dispatched' &&
                (user?.role === 'admin' ||
                  user?.role === 'lab' ||
                  user?.role === 'field_technician') && (
                <button
                  onClick={() => handleAction(order.id, 'retest')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 px-3 py-1.5 text-xs font-medium text-amber-300"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Run Thermal Retest
                </button>
              )}
              {order.status === 'retesting' &&
                (user?.role === 'admin' || user?.role === 'field_technician') && (
                <button
                  onClick={() => handleAction(order.id, 'complete')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Sign-Off Complete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
