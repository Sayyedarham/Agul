export type UserRole =
  | 'admin'
  | 'department'
  | 'lab'
  | 'computer'
  | 'field_technician'
  | (string & {});

export interface RoleDefinition {
  id: UserRole;
  label: string;
  scope: string;
  canApproveAmc: boolean;
  canDispatchTech: boolean;
  canRunRemediation: boolean;
  canCreateRoles?: boolean;
  canAssignTasks?: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  scopeId?: string;
  scopeLabel: string;
}

export interface RoleTask {
  id: string;
  title: string;
  description: string;
  assignedRole: UserRole;
  assignedScopeId?: string;
  createdByRole: UserRole;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface LabWorkstation {
  id: string;
  seatCode: string; // e.g., PC-001 .. PC-040
  hostname: string;
  labName: string;
  department: string;
  campus: string;
  status: 'healthy' | 'warning' | 'critical' | 'offline';
  cpuLoadPct: number;
  thermalC: number;
  gpuTempC?: number;
  fanRpm?: number;
  ramPressurePct: number;
  ramSpeedMhz?: number;
  throttling?: boolean;
  amcActive: boolean;
  lastSeen: string;
}

export interface RepairOrder {
  id: string;
  deviceId: string;
  deviceName: string;
  faultSummary: string;
  amcCovered: boolean;
  estimatedCost: number;
  discountPercent: number;
  finalCost: number;
  status: 'quoted' | 'approved' | 'dispatched' | 'retesting' | 'completed';
  technicianName?: string;
  partsReplaced?: string[];
  beforeTempC?: number;
  afterTempC?: number;
  createdAt: string;
  updatedAt: string;
}

export interface RemediationCommand {
  id: string;
  title: string;
  category: 'storage' | 'security' | 'network' | 'performance';
  risk: 'safe' | 'moderate';
  command: string;
  description: string;
}

export interface ScanDiffItem {
  id: string;
  deviceName: string;
  metric: string;
  previousValue: string;
  currentValue: string;
  deltaType: 'improved' | 'degraded' | 'unchanged';
  detectedAt: string;
}

export interface GuidedTestResult {
  id: string;
  deviceId?: string;
  testName: string;
  status: 'passed' | 'warning' | 'failed';
  durationMs: number;
  summary: string;
  metrics: Record<string, string | number>;
  ranAt: string;
}

export interface TelemetryEvent {
  id: string;
  deviceId: string;
  eventType: 'CHECKIN' | 'THERMAL_SPIKE' | 'MEM_PRESSURE' | 'BSOD' | 'SECURITY_CHANGE';
  summary: string;
  createdAt: string;
}

export interface MaintenanceOutreachLog {
  id: string;
  deviceId: string;
  channel: 'SYSTEM_ALERT' | 'REPAIR_CONCERN' | 'AMC_APPROVAL' | 'TECH_DISPATCH';
  status: string;
  summary: string;
  createdAt: string;
}

export interface AiFleetSummary {
  role: UserRole;
  scope: string;
  headline: string;
  overallStatus: 'healthy' | 'attention' | 'critical';
  keyRisks: string[];
  recommendedActions: string[];
  generatedAt: string;
  source: 'gemini' | 'local';
}

export interface RepairTechBrief {
  deviceId: string;
  deviceName: string;
  lastSummary: string;
  detectedProblems: string[];
  expectedFixes: string[];
  estimatedParts: string[];
  safetyChecklist: string[];
  generatedAt: string;
  source: 'gemini' | 'local';
}
