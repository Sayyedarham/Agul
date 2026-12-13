import React, { useState } from 'react';
import { Building2, Computer, FlaskConical, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { UserRole } from '../types/enterprise.ts';

const DEMO_ROLES: Array<{
  role: UserRole;
  title: string;
  subtitle: string;
  email: string;
  icon: React.ReactNode;
}> = [
  {
    role: 'admin',
    title: 'Admin (School Owner)',
    subtitle: 'All campuses, departments, AMC & role/task management',
    email: 'admin@school.edu',
    icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
  },
  {
    role: 'department',
    title: 'Department HOD',
    subtitle: 'Computer Science & Engineering labs & workstations',
    email: 'department@school.edu',
    icon: <Building2 className="w-5 h-5 text-sky-400" />,
  },
  {
    role: 'lab',
    title: 'Lab Guardian',
    subtitle: 'Lab A (AI & Machine Learning) remediation & seats',
    email: 'lab@school.edu',
    icon: <FlaskConical className="w-5 h-5 text-violet-400" />,
  },
  {
    role: 'computer',
    title: 'Computer Node',
    subtitle: 'PC-012 single-workstation telemetry & tasks',
    email: 'computer@school.edu',
    icon: <Computer className="w-5 h-5 text-amber-400" />,
  },
];

export const LoginView: React.FC = () => {
  const { login, loginAsRole } = useAuth();
  const [email, setEmail] = useState('admin@school.edu');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setError(null);
    setSubmitting(true);
    try {
      await loginAsRole(role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col justify-between space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-4">
              Agul Campus Fleet & Role Portal
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Sign in to your dashboard</h1>
            <p className="text-sm text-slate-400 mt-1">
              Access is scoped to your role: School Owner, Department, Lab, or Computer.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium py-2 rounded-lg text-sm transition-colors"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        <div className="border-t md:border-t-0 md:border-l border-slate-800 pt-6 md:pt-0 md:pl-6 flex flex-col justify-center">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Quick Demo Role Sign-In
          </h2>
          <div className="space-y-2.5">
            {DEMO_ROLES.map((item) => (
              <button
                key={item.role}
                type="button"
                disabled={submitting}
                onClick={() => handleDemoLogin(item.role)}
                className="w-full text-left p-3 rounded-xl bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 transition-all flex items-start gap-3"
              >
                <div className="mt-0.5">{item.icon}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-slate-100">{item.title}</div>
                  <div className="text-xs text-slate-400 truncate">{item.subtitle}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{item.email}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
