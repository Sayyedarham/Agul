import type {
  GuidedTestResult,
  LabWorkstation,
  RemediationCommand,
  RepairOrder,
  RoleDefinition,
  ScanDiffItem,
} from '../src/types/enterprise.ts';

export const ROLES: RoleDefinition[] = [
  {
    id: 'central_it_director',
    label: 'Central IT Director',
    scope: 'Apex University (All Campuses)',
    canApproveAmc: true,
    canDispatchTech: true,
    canRunRemediation: true,
  },
  {
    id: 'department_hod',
    label: 'Department HOD',
    scope: 'Computer Science & Engineering',
    canApproveAmc: true,
    canDispatchTech: false,
    canRunRemediation: false,
  },
  {
    id: 'lab_guardian',
    label: 'Lab Guardian',
    scope: 'Lab A (AI & Machine Learning)',
    canApproveAmc: false,
    canDispatchTech: false,
    canRunRemediation: true,
  },
  {
    id: 'field_technician',
    label: 'Field Technician',
    scope: 'Assigned Dispatch Tickets',
    canApproveAmc: false,
    canDispatchTech: true,
    canRunRemediation: true,
  },
];

const workstations: LabWorkstation[] = Array.from({ length: 40 }, (_, i) => {
  const num = String(i + 1).padStart(3, '0');
  const isWarning = i === 4 || i === 17 || i === 29;
  const isCritical = i === 11;
  const isOffline = i === 35;
  return {
    id: `ws-${num}`,
    seatCode: `PC-${num}`,
    hostname: `CSE-LABA-${num}`,
    labName: 'Lab A (AI & Machine Learning)',
    department: 'Computer Science & Engineering',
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

export function getEnterpriseFleet() {
  return {
    organization: 'Apex University',
    roles: ROLES,
    workstations,
  };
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
