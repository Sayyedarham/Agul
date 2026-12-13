import type {
  GuidedTestResult,
  LabWorkstation,
  RemediationCommand,
  RepairOrder,
  RoleDefinition,
  RoleTask,
  ScanDiffItem,
  UserRole,
} from '../src/types/enterprise.ts';

export const ROLES: RoleDefinition[] = [
  {
    id: 'admin',
    label: 'Admin (School Owner)',
    scope: 'All Campuses & Departments',
    canApproveAmc: true,
    canDispatchTech: true,
    canRunRemediation: true,
    canCreateRoles: true,
    canAssignTasks: true,
  },
  {
    id: 'department',
    label: 'Department HOD',
    scope: 'Computer Science & Engineering',
    canApproveAmc: true,
    canDispatchTech: false,
    canRunRemediation: false,
    canCreateRoles: false,
    canAssignTasks: true,
  },
  {
    id: 'lab',
    label: 'Lab Guardian',
    scope: 'Lab A (AI & Machine Learning)',
    canApproveAmc: false,
    canDispatchTech: false,
    canRunRemediation: true,
    canCreateRoles: false,
    canAssignTasks: false,
  },
  {
    id: 'computer',
    label: 'Computer Node',
    scope: 'PC-012 (CSE-LABA-012)',
    canApproveAmc: false,
    canDispatchTech: false,
    canRunRemediation: true,
    canCreateRoles: false,
    canAssignTasks: false,
  },
  {
    id: 'field_technician',
    label: 'Field Technician',
    scope: 'Assigned Dispatch Tickets',
    canApproveAmc: false,
    canDispatchTech: true,
    canRunRemediation: true,
    canCreateRoles: false,
    canAssignTasks: false,
  },
];

const workstations: LabWorkstation[] = Array.from({ length: 40 }, (_, i) => {
  const num = String(i + 1).padStart(3, '0');
  const isWarning = i === 4 || i === 17 || i === 29;
  const isCritical = i === 11;
  const isOffline = i === 35;
  const department = i < 20 ? 'Computer Science & Engineering' : 'Electronics & Communication';
  const labName =
    department === 'Computer Science & Engineering'
      ? i < 12
        ? 'Lab A (AI & Machine Learning)'
        : 'Lab B (Systems & Networks)'
      : i < 30
        ? 'Lab C (Embedded Systems)'
        : 'Lab D (VLSI & Communications)';
  return {
    id: `ws-${num}`,
    seatCode: `PC-${num}`,
    hostname: `CSE-LABA-${num}`,
    labName,
    department,
    campus: i < 20 ? 'North Campus' : 'South Campus',
    status: isOffline
      ? 'offline'
      : isCritical
      ? 'critical'
      : isWarning
      ? 'warning'
      : 'healthy',
    cpuLoadPct: isCritical ? 94 : isWarning ? 78 : 18 + (i % 35),
    thermalC: isCritical ? 89 : isWarning ? 76 : 42 + (i % 18),
    ramPressurePct: isCritical ? 91 : isWarning ? 82 : 34 + (i % 30),
    amcActive: true,
    lastSeen: new Date(Date.now() - (isOffline ? 90000000 : i * 12000)).toISOString(),
  };
});

const repairOrders: RepairOrder[] = [
  {
    id: 'REP-1042',
    deviceId: 'ws-012',
    deviceName: 'PC-012 (CSE-LABA-012)',
    faultSummary: 'Sustained thermal throttling (89°C) & fan bearing noise',
    amcCovered: true,
    estimatedCost: 120,
    discountPercent: 100,
    finalCost: 0,
    status: 'dispatched',
    technicianName: 'Arjun Mehta',
    beforeTempC: 89,
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
  },
];

const remediationCommands: RemediationCommand[] = [
  {
    id: 'rem-disk-cleanup',
    title: 'Clear Windows Update & Temp Cache',
    category: 'storage',
    risk: 'safe',
    command: 'cleanmgr /sagerun:1',
    description: 'Safely removes temporary Windows Update caches without touching user files.',
  },
  {
    id: 'rem-defender-update',
    title: 'Force Microsoft Defender Signature Update',
    category: 'security',
    risk: 'safe',
    command: '"%ProgramFiles%\\Windows Defender\\MpCmdRun.exe" -SignatureUpdate',
    description: 'Fetches the latest malware definitions immediately.',
  },
  {
    id: 'rem-dns-flush',
    title: 'Flush DNS & Reset Winsock Catalog',
    category: 'network',
    risk: 'safe',
    command: 'ipconfig /flushdns && netsh winsock reset',
    description: 'Resolves intermittent DNS lookup failures and socket stalls.',
  },
  {
    id: 'rem-sfc-scan',
    title: 'Verify Protected OS System Files',
    category: 'performance',
    risk: 'safe',
    command: 'sfc /verifyonly',
    description: 'Non-destructive integrity check of core Windows system binaries.',
  },
];

const scanDiffs: ScanDiffItem[] = [
  {
    id: 'diff-1',
    deviceName: 'PC-012 (CSE-LABA-012)',
    metric: 'CPU Package Temp',
    previousValue: '64°C',
    currentValue: '89°C',
    deltaType: 'degraded',
    detectedAt: new Date(Date.now() - 1800 * 1000).toISOString(),
  },
  {
    id: 'diff-2',
    deviceName: 'PC-005 (CSE-LABA-005)',
    metric: 'Free Storage (C:)',
    previousValue: '8.2 GB',
    currentValue: '24.6 GB',
    deltaType: 'improved',
    detectedAt: new Date(Date.now() - 5400 * 1000).toISOString(),
  },
];

export function getEnterpriseFleet(role?: UserRole, scopeId?: string) {
  let filtered = workstations;
  if (role === 'department' && scopeId) {
    filtered = workstations.filter((w) => w.department === scopeId);
  } else if (role === 'lab' && scopeId) {
    filtered = workstations.filter((w) => w.labName === scopeId);
  } else if (role === 'computer' && scopeId) {
    filtered = workstations.filter((w) => w.id === scopeId || w.seatCode === scopeId);
  }

  return {
    organization: 'Apex University',
    roles: ROLES,
    workstations: filtered,
  };
}

const roleTasks: RoleTask[] = [
  {
    id: 'TSK-101',
    title: 'Inspect PC-012 thermal throttling',
    description: 'Check fan bearing noise and re-apply thermal paste if > 85°C.',
    assignedRole: 'lab',
    assignedScopeId: 'Lab A (AI & Machine Learning)',
    createdByRole: 'admin',
    priority: 'high',
    status: 'pending',
    createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
  },
  {
    id: 'TSK-102',
    title: 'Approve Q4 AMC renewal for CSE Lab A',
    description: 'Review 40-seat AMC coverage and sign off budget.',
    assignedRole: 'department',
    assignedScopeId: 'Computer Science & Engineering',
    createdByRole: 'admin',
    priority: 'medium',
    status: 'in_progress',
    createdAt: new Date(Date.now() - 3600 * 1000 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
  },
  {
    id: 'TSK-103',
    title: 'Run guided memory & disk health check',
    description: 'Execute local diagnostics on PC-012 before next lab session.',
    assignedRole: 'computer',
    assignedScopeId: 'ws-012',
    createdByRole: 'lab',
    priority: 'high',
    status: 'pending',
    createdAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
  },
];

export function listRoles(): RoleDefinition[] {
  return ROLES;
}

export function createRole(input: {
  id: string;
  label: string;
  scope?: string;
  canApproveAmc?: boolean;
  canDispatchTech?: boolean;
  canRunRemediation?: boolean;
}): RoleDefinition {
  const normalizedId = input.id
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_');
  const existing = ROLES.find((r) => r.id === normalizedId);
  if (existing) return existing;

  const newRole: RoleDefinition = {
    id: normalizedId,
    label: input.label.trim() || normalizedId,
    scope: input.scope?.trim() || 'Custom Role Scope',
    canApproveAmc: Boolean(input.canApproveAmc),
    canDispatchTech: Boolean(input.canDispatchTech),
    canRunRemediation: Boolean(input.canRunRemediation),
    canCreateRoles: false,
    canAssignTasks: false,
  };
  ROLES.push(newRole);
  return newRole;
}

export function listTasksForRole(role?: UserRole, scopeId?: string): RoleTask[] {
  if (!role || role === 'admin') {
    return roleTasks;
  }
  return roleTasks.filter((t) => {
    if (t.assignedRole !== role) return false;
    if (t.assignedScopeId && scopeId && t.assignedScopeId !== scopeId) return false;
    return true;
  });
}

export function createRoleTask(input: {
  title: string;
  description?: string;
  assignedRole: UserRole;
  assignedScopeId?: string;
  createdByRole: UserRole;
  priority?: 'low' | 'medium' | 'high';
}): RoleTask {
  const now = new Date().toISOString();
  const task: RoleTask = {
    id: `TSK-${100 + roleTasks.length + 1}`,
    title: input.title.trim(),
    description: input.description?.trim() || '',
    assignedRole: input.assignedRole,
    assignedScopeId: input.assignedScopeId,
    createdByRole: input.createdByRole,
    priority: input.priority ?? 'medium',
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  roleTasks.unshift(task);
  return task;
}

export function updateRoleTaskStatus(
  id: string,
  status: RoleTask['status']
): RoleTask | null {
  const task = roleTasks.find((t) => t.id === id);
  if (!task) return null;
  task.status = status;
  task.updatedAt = new Date().toISOString();
  return task;
}

export function listRepairOrders(): RepairOrder[] {
  return repairOrders;
}

export function createRepairOrder(input: {
  deviceId: string;
  deviceName: string;
  faultSummary: string;
  amcCovered?: boolean;
}): RepairOrder {
  const amcCovered = input.amcCovered ?? true;
  const estimatedCost = 140;
  const discountPercent = amcCovered ? 100 : 0;
  const order: RepairOrder = {
    id: `REP-${1043 + repairOrders.length}`,
    deviceId: input.deviceId,
    deviceName: input.deviceName,
    faultSummary: input.faultSummary,
    amcCovered,
    estimatedCost,
    discountPercent,
    finalCost: amcCovered ? 0 : estimatedCost,
    status: 'quoted',
    beforeTempC: 84,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  repairOrders.unshift(order);
  return order;
}

export function advanceRepairOrder(
  id: string,
  action: 'approve' | 'dispatch' | 'retest' | 'complete',
  payload?: { technicianName?: string; partsReplaced?: string[]; afterTempC?: number }
): RepairOrder | null {
  const order = repairOrders.find((o) => o.id === id);
  if (!order) return null;

  if (action === 'approve') order.status = 'approved';
  if (action === 'dispatch') {
    order.status = 'dispatched';
    order.technicianName = payload?.technicianName || 'Arjun Mehta';
  }
  if (action === 'retest') {
    order.status = 'retesting';
    order.partsReplaced = payload?.partsReplaced || ['Thermal Paste + Cooling Fan'];
    order.afterTempC = payload?.afterTempC ?? 54;
  }
  if (action === 'complete') {
    order.status = 'completed';
  }
  order.updatedAt = new Date().toISOString();
  return order;
}

export function getMaintenanceData() {
  return {
    remediationCommands,
    scanDiffs,
  };
}

export function runGuidedTest(testName: string): GuidedTestResult {
  return {
    id: `test-${Date.now()}`,
    testName,
    status: 'passed',
    durationMs: 420,
    summary: `${testName} completed with all parameters within nominal baseline.`,
    metrics: {
      latencyMs: 12,
      peakTempC: 58,
      errorsDetected: 0,
    },
    ranAt: new Date().toISOString(),
  };
}
