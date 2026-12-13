import type { UserRole } from '../types/enterprise.ts';

export interface NavItemConfig {
  id: string;
  label: string;
  path: string;
  icon: string;
  group: string;
  badge?: string;
}

export const ROLE_DEFAULT_PATH: Record<string, string> = {
  computer: '/computer/overview',
  lab: '/lab/overview',
  department: '/department/overview',
  admin: '/it/overview',
  field_technician: '/technician/overview',
};

export const ROLE_BASE_PREFIX: Record<string, string> = {
  computer: '/computer',
  lab: '/lab',
  department: '/department',
  admin: '/it',
  field_technician: '/technician',
};

export const ROLE_NAVIGATION: Record<string, NavItemConfig[]> = {
  computer: [
    { id: 'overview', label: 'Overview', path: '/computer/overview', icon: 'LayoutDashboard', group: 'WORKSPACE' },
    { id: 'device', label: 'My Workstation', path: '/computer/device', icon: 'Monitor', group: 'WORKSPACE' },
    { id: 'health', label: 'System Health', path: '/computer/health', icon: 'Activity', group: 'MONITORING' },
    { id: 'performance', label: 'Performance History', path: '/computer/performance', icon: 'LineChart', group: 'MONITORING' },
    { id: 'ai-diagnostics', label: 'AI Diagnostics', path: '/computer/ai-diagnostics', icon: 'Sparkles', group: 'MONITORING' },
    { id: 'security', label: 'Security Center', path: '/computer/security', icon: 'ShieldCheck', group: 'MONITORING' },
    { id: 'alerts', label: 'Alerts', path: '/computer/alerts', icon: 'Bell', group: 'MONITORING' },
    { id: 'repairs', label: 'Repair Requests', path: '/computer/repairs', icon: 'Wrench', group: 'MAINTENANCE' },
    { id: 'maintenance-history', label: 'Maintenance History', path: '/computer/maintenance-history', icon: 'History', group: 'MAINTENANCE' },
    { id: 'profile', label: 'My Profile', path: '/computer/profile', icon: 'User', group: 'ACCOUNT' },
    { id: 'settings', label: 'Settings', path: '/computer/settings', icon: 'Settings', group: 'ACCOUNT' },
  ],
  lab: [
    { id: 'overview', label: 'Lab Overview', path: '/lab/overview', icon: 'LayoutDashboard', group: 'WORKSPACE' },
    { id: 'my-labs', label: 'My Labs', path: '/lab/my-labs', icon: 'FlaskConical', group: 'WORKSPACE' },
    { id: 'workstations', label: 'Workstations', path: '/lab/workstations', icon: 'Monitor', group: 'FLEET MANAGEMENT' },
    { id: 'health', label: 'Device Health', path: '/lab/health', icon: 'Activity', group: 'FLEET MANAGEMENT' },
    { id: 'diagnostics', label: 'Diagnostics', path: '/lab/diagnostics', icon: 'Stethoscope', group: 'FLEET MANAGEMENT' },
    { id: 'alerts', label: 'Alerts', path: '/lab/alerts', icon: 'Bell', group: 'FLEET MANAGEMENT' },
    { id: 'ai-insights', label: 'AI Lab Insights', path: '/lab/ai-insights', icon: 'Sparkles', group: 'INTELLIGENCE' },
    { id: 'security', label: 'Security Overview', path: '/lab/security', icon: 'ShieldCheck', group: 'INTELLIGENCE' },
    { id: 'repair-concerns', label: 'Repair Concerns', path: '/lab/repair-concerns', icon: 'ClipboardList', group: 'MAINTENANCE' },
    { id: 'amc-approvals', label: 'AMC Approvals', path: '/lab/amc-approvals', icon: 'CheckSquare', group: 'MAINTENANCE' },
    { id: 'repairs', label: 'Repair Tracking', path: '/lab/repairs', icon: 'Wrench', group: 'MAINTENANCE' },
    { id: 'maintenance-history', label: 'Maintenance History', path: '/lab/maintenance-history', icon: 'History', group: 'MAINTENANCE' },
    { id: 'reports', label: 'Lab Reports', path: '/lab/reports', icon: 'FileBarChart', group: 'REPORTS' },
    { id: 'profile', label: 'Profile', path: '/lab/profile', icon: 'User', group: 'ACCOUNT' },
    { id: 'settings', label: 'Settings', path: '/lab/settings', icon: 'Settings', group: 'ACCOUNT' },
  ],
  department: [
    { id: 'overview', label: 'Department Overview', path: '/department/overview', icon: 'LayoutDashboard', group: 'WORKSPACE' },
    { id: 'labs', label: 'Labs', path: '/department/labs', icon: 'FlaskConical', group: 'WORKSPACE' },
    { id: 'workstations', label: 'Workstations', path: '/department/workstations', icon: 'Monitor', group: 'WORKSPACE' },
    { id: 'health', label: 'Health Analytics', path: '/department/health', icon: 'Activity', group: 'MONITORING' },
    { id: 'diagnostics', label: 'Diagnostics', path: '/department/diagnostics', icon: 'Stethoscope', group: 'MONITORING' },
    { id: 'alerts', label: 'Alerts', path: '/department/alerts', icon: 'Bell', group: 'MONITORING' },
    { id: 'ai-insights', label: 'AI Department Insights', path: '/department/ai-insights', icon: 'Sparkles', group: 'INTELLIGENCE' },
    { id: 'security', label: 'Security Overview', path: '/department/security', icon: 'ShieldCheck', group: 'INTELLIGENCE' },
    { id: 'repairs', label: 'Repair Overview', path: '/department/repairs', icon: 'Wrench', group: 'OPERATIONS' },
    { id: 'maintenance', label: 'AMC & Maintenance', path: '/department/maintenance', icon: 'History', group: 'OPERATIONS' },
    { id: 'reports', label: 'Department Reports', path: '/department/reports', icon: 'FileBarChart', group: 'REPORTS' },
    { id: 'profile', label: 'Profile', path: '/department/profile', icon: 'User', group: 'ACCOUNT' },
    { id: 'settings', label: 'Settings', path: '/department/settings', icon: 'Settings', group: 'ACCOUNT' },
  ],
  admin: [
    { id: 'overview', label: 'Overview', path: '/it/overview', icon: 'LayoutDashboard', group: 'COMMAND CENTER' },
    { id: 'fleet-health', label: 'Fleet Health', path: '/it/fleet-health', icon: 'Activity', group: 'COMMAND CENTER' },
    { id: 'campuses', label: 'Campuses', path: '/it/campuses', icon: 'Building2', group: 'ORGANIZATION' },
    { id: 'departments', label: 'Departments', path: '/it/departments', icon: 'Layers', group: 'ORGANIZATION' },
    { id: 'labs', label: 'Labs', path: '/it/labs', icon: 'FlaskConical', group: 'ORGANIZATION' },
    { id: 'workstations', label: 'Workstations', path: '/it/workstations', icon: 'Monitor', group: 'ORGANIZATION' },
    { id: 'diagnostics', label: 'Diagnostics', path: '/it/diagnostics', icon: 'Stethoscope', group: 'INTELLIGENCE' },
    { id: 'ai-intelligence', label: 'AI Fleet Intelligence', path: '/it/ai-intelligence', icon: 'Sparkles', group: 'INTELLIGENCE' },
    { id: 'performance', label: 'Performance Analytics', path: '/it/performance', icon: 'LineChart', group: 'INTELLIGENCE' },
    { id: 'security', label: 'Security Center', path: '/it/security', icon: 'ShieldCheck', group: 'SECURITY' },
    { id: 'security-incidents', label: 'Security Incidents', path: '/it/security-incidents', icon: 'ShieldAlert', group: 'SECURITY' },
    { id: 'repairs', label: 'Repair Management', path: '/it/repairs', icon: 'Wrench', group: 'OPERATIONS' },
    { id: 'amc', label: 'AMC Management', path: '/it/amc', icon: 'CheckSquare', group: 'OPERATIONS' },
    { id: 'technicians', label: 'Technician Management', path: '/it/technicians', icon: 'Users', group: 'OPERATIONS' },
    { id: 'maintenance', label: 'Maintenance', path: '/it/maintenance', icon: 'History', group: 'OPERATIONS' },
    { id: 'reports', label: 'Reports & Analytics', path: '/it/reports', icon: 'FileBarChart', group: 'REPORTING' },
    { id: 'organization', label: 'Organization Settings', path: '/it/organization', icon: 'Building', group: 'ADMINISTRATION' },
    { id: 'users', label: 'User & Access Management', path: '/it/users', icon: 'UserCog', group: 'ADMINISTRATION' },
    { id: 'audit-logs', label: 'Audit Logs', path: '/it/audit-logs', icon: 'FileText', group: 'ADMINISTRATION' },
    { id: 'profile', label: 'Profile', path: '/it/profile', icon: 'User', group: 'ACCOUNT' },
    { id: 'settings', label: 'Settings', path: '/it/settings', icon: 'Settings', group: 'ACCOUNT' },
  ],
  field_technician: [
    { id: 'overview', label: 'My Work', path: '/technician/overview', icon: 'LayoutDashboard', group: 'WORKSPACE' },
    { id: 'assigned', label: 'Assigned Repairs', path: '/technician/assigned', icon: 'ClipboardList', group: 'WORKSPACE' },
    { id: 'diagnostics', label: 'Diagnostic Tools', path: '/technician/diagnostics', icon: 'Stethoscope', group: 'DIAGNOSTICS' },
    { id: 'ai-assistant', label: 'AI Repair Assistant', path: '/technician/ai-assistant', icon: 'Sparkles', group: 'DIAGNOSTICS' },
    { id: 'in-progress', label: 'In Progress', path: '/technician/in-progress', icon: 'Wrench', group: 'EXECUTION' },
    { id: 'retesting', label: 'Awaiting Retest', path: '/technician/retesting', icon: 'Activity', group: 'EXECUTION' },
    { id: 'completed', label: 'Completed Jobs', path: '/technician/completed', icon: 'CheckCircle2', group: 'EXECUTION' },
    { id: 'history', label: 'Repair History', path: '/technician/history', icon: 'History', group: 'HISTORY' },
    { id: 'knowledge-base', label: 'Knowledge Base', path: '/technician/knowledge-base', icon: 'BookOpen', group: 'HISTORY' },
    { id: 'profile', label: 'Profile', path: '/technician/profile', icon: 'User', group: 'ACCOUNT' },
    { id: 'settings', label: 'Settings', path: '/technician/settings', icon: 'Settings', group: 'ACCOUNT' },
  ],
};

export function getNavForRole(role: UserRole): NavItemConfig[] {
  return ROLE_NAVIGATION[role] ?? ROLE_NAVIGATION.computer;
}

export function isPathAuthorizedForRole(path: string, role: UserRole): boolean {
  const prefix = ROLE_BASE_PREFIX[role];
  if (!prefix) return false;
  return path === prefix || path.startsWith(`${prefix}/`);
}
