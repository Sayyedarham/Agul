export type UserRole =
  | 'central_it_director'
  | 'department_hod'
  | 'lab_guardian'
  | 'field_technician';

export interface RoleDefinition {
  id: UserRole;
  label: string;
  scope: string;
  canApproveAmc: boolean;
  canDispatchTech: boolean;
  canRunRemediation: boolean;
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
  testName: string;
  status: 'passed' | 'warning' | 'failed';
  durationMs: number;
  summary: string;
  metrics: Record<string, string | number>;
  ranAt: string;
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
