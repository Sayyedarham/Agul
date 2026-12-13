import { GoogleGenAI } from '@google/genai';
import type {
  AiFleetSummary,
  RepairTechBrief,
  UserRole,
} from '../src/types/enterprise.ts';
import {
  getEnterpriseFleet,
  getMaintenanceData,
  listRepairOrders,
  ROLES,
} from './enterpriseStore.ts';
import { familyEngine } from './familyStore.ts';
import { diagnosticsVectorStore, type DiagnosticMatch } from './vectorStore.ts';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export async function generateFleetSummary(
  role: UserRole = 'central_it_director',
  scopeId?: string
): Promise<AiFleetSummary> {
  const { workstations } = getEnterpriseFleet(role, scopeId);
  const orders = listRepairOrders();
  const roleDef = ROLES.find((r) => r.id === role) ?? ROLES[0];

  const healthy = workstations.filter((w) => w.status === 'healthy').length;
  const warning = workstations.filter((w) => w.status === 'warning').length;
  const critical = workstations.filter((w) => w.status === 'critical').length;
  const offline = workstations.filter((w) => w.status === 'offline').length;
  const openOrders = orders.filter((o) => o.status !== 'completed');

  const overallStatus: AiFleetSummary['overallStatus'] =
    critical > 0 ? 'critical' : warning > 0 || offline > 0 ? 'attention' : 'healthy';

  const keyRisks: string[] = [];
  if (critical > 0) {
    const critList = workstations
      .filter((w) => w.status === 'critical')
      .map((w) => `${w.seatCode} (${w.thermalC}°C, ${w.cpuLoadPct}% CPU)`)
      .join(', ');
    keyRisks.push(`Critical thermal/CPU load on: ${critList}`);
  }
  if (warning > 0) {
    keyRisks.push(`${warning} workstation(s) showing elevated thermal or RAM pressure.`);
  }
  if (offline > 0) {
    keyRisks.push(`${offline} workstation(s) offline (>24h since last check-in).`);
  }
  if (openOrders.length > 0) {
    keyRisks.push(`${openOrders.length} active AMC repair ticket(s) in progress.`);
  }
  if (keyRisks.length === 0) {
    keyRisks.push('All monitored workstations are operating within nominal baselines.');
  }

  const recommendedActions: string[] = [];
  if (critical > 0) {
    recommendedActions.push('Dispatch field technician for thermal paste/fan inspection on critical seats.');
  }
  if (openOrders.some((o) => o.status === 'dispatched')) {
    recommendedActions.push('Run post-repair thermal stress retest on dispatched tickets.');
  }
  if (offline > 0) {
    recommendedActions.push('Verify power and Ethernet/Wi-Fi link on offline lab seats.');
  }
  if (recommendedActions.length === 0) {
    recommendedActions.push('Continue scheduled weekly baseline scans.');
  }

  let headline = `${healthy}/${workstations.length} workstations healthy · ${critical} critical, ${warning} warning, ${offline} offline.`;
  let source: 'gemini' | 'local' = 'local';

  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `Summarize this lab/enterprise fleet status in 1 concise sentence for a ${roleDef.label} (${roleDef.scope}):
Healthy: ${healthy}/${workstations.length}, Critical: ${critical}, Warning: ${warning}, Offline: ${offline}, Open Repairs: ${openOrders.length}.
Risks: ${keyRisks.join('; ')}`;
      const resp = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      if (resp.text?.trim()) {
        headline = resp.text.trim();
        source = 'gemini';
      }
    } catch {
      // Fall back to deterministic local summary
    }
  }

  return {
    role: roleDef.id,
    scope: roleDef.scope,
    headline,
    overallStatus,
    keyRisks,
    recommendedActions,
    generatedAt: new Date().toISOString(),
    source,
  };
}

export async function generateRepairBrief(
  deviceId: string
): Promise<RepairTechBrief> {
  const { workstations } = getEnterpriseFleet();
  const orders = listRepairOrders();
  const { scanDiffs } = getMaintenanceData();

  const ws = workstations.find((w) => w.id === deviceId);
  const order = orders.find((o) => o.deviceId === deviceId);
  const deviceName = order?.deviceName ?? (ws ? `${ws.seatCode} (${ws.hostname})` : deviceId);

  const detectedProblems: string[] = [];
  const expectedFixes: string[] = [];
  const estimatedParts: string[] = [];
  const symptomTerms: string[] = [];

  if (order?.faultSummary) {
    detectedProblems.push(order.faultSummary);
    symptomTerms.push(order.faultSummary);
  }
  if (ws) {
    if (ws.thermalC >= 80) {
      detectedProblems.push(`High CPU package temperature (${ws.thermalC}°C).`);
      symptomTerms.push(`thermal temperature hot 80c fan throttling ${ws.thermalC}c`);
    }
    if (ws.gpuTempC !== undefined && ws.gpuTempC >= 85) {
      detectedProblems.push(`High GPU temperature (${ws.gpuTempC}°C).`);
      symptomTerms.push(`thermal gpu overheat ${ws.gpuTempC}c`);
    }
    if (ws.fanRpm !== undefined && ws.fanRpm === 0 && ws.thermalC >= 70) {
      detectedProblems.push(`Cooling fan at 0 RPM while CPU is at ${ws.thermalC}°C.`);
      symptomTerms.push('fan rpm 0rpm cooling seized bearing overheat');
    }
    if (ws.throttling) {
      detectedProblems.push('CPU/GPU thermal throttling detected.');
      symptomTerms.push('throttling thermal shutdown');
    }
    if (ws.ramPressurePct >= 80) {
      detectedProblems.push(`Sustained RAM pressure (${ws.ramPressurePct}%).`);
      symptomTerms.push(`ram memory pressure 80% sluggish`);
    }
    if (ws.ramSpeedMhz !== undefined && ws.ramSpeedMhz < 2133) {
      detectedProblems.push(`Low RAM clock speed detected (${ws.ramSpeedMhz} MHz).`);
      symptomTerms.push('ram speed mhz sodimm channel fault');
    }
    if (ws.status === 'offline') {
      detectedProblems.push('Device is currently offline.');
      if (ws.thermalC >= 85 || ws.throttling || (ws.fanRpm === 0 && ws.thermalC >= 70)) {
        detectedProblems.push(
          `Pre-offline telemetry indicates likely thermal trip/shutdown (last temp ${ws.thermalC}°C, fan ${ws.fanRpm ?? 'N/A'} RPM).`
        );
        symptomTerms.push('offline shutdown thermal throttling trip before fault power off');
      } else if (ws.ramPressurePct >= 90) {
        detectedProblems.push(
          `Pre-offline telemetry indicates severe RAM pressure (${ws.ramPressurePct}%) prior to disconnect.`
        );
        symptomTerms.push('offline ram memory freeze oom shutdown');
      } else {
        symptomTerms.push('offline power no boot ac adapter nic wifi');
      }
    }
  }

  // Query lightweight JSON vector store for matching probable causes & repair guides
  const vectorMatches = diagnosticsVectorStore.search(symptomTerms.join(' '), 3, 0.08);
  for (const match of vectorMatches) {
    for (const cause of match.entry.probableCauses) {
      if (!detectedProblems.includes(cause)) {
        detectedProblems.push(cause);
      }
    }
    for (const step of match.entry.repairGuide) {
      if (!expectedFixes.includes(step)) {
        expectedFixes.push(step);
      }
    }
    for (const part of match.entry.estimatedParts) {
      if (part !== 'No replacement parts anticipated' && !estimatedParts.includes(part)) {
        estimatedParts.push(part);
      }
    }
  }

  const relatedDiff = scanDiffs.find((d) =>
    d.deviceName.toLowerCase().includes(deviceName.toLowerCase().split(' ')[0])
  );
  if (relatedDiff) {
    detectedProblems.push(
      `Recent ${relatedDiff.metric} shift: ${relatedDiff.previousValue} → ${relatedDiff.currentValue}.`
    );
  }

  if (detectedProblems.length === 0) {
    detectedProblems.push('No critical hardware faults detected in latest telemetry.');
    expectedFixes.push('Run standard preventive dust cleaning and OS update check.');
  }

  let lastSummary = ws
    ? `Last check-in: CPU ${ws.cpuLoadPct}%, Temp ${ws.thermalC}°C, RAM ${ws.ramPressurePct}% (${ws.status}).`
    : `Repair ticket ${order?.id ?? deviceId} logged for ${deviceName}.`;
  let source: 'gemini' | 'local' = 'local';

  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `Write a 1-2 sentence pre-repair summary for a laptop repair technician about ${deviceName}.
Telemetry: ${lastSummary}
Problems: ${detectedProblems.join('; ')}
Expected fixes: ${expectedFixes.join('; ')}`;
      const resp = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      if (resp.text?.trim()) {
        lastSummary = resp.text.trim();
        source = 'gemini';
      }
    } catch {
      // Fall back to deterministic local brief
    }
  }

  return {
    deviceId,
    deviceName,
    lastSummary,
    detectedProblems,
    expectedFixes,
    estimatedParts: estimatedParts.length > 0 ? estimatedParts : ['No replacement parts anticipated'],
    safetyChecklist: [
      'Disconnect AC power and ground yourself (ESD strap) before opening chassis.',
      'Run Thermal Stress Retest after reassembly and log after-temperature.',
    ],
    generatedAt: new Date().toISOString(),
    source,
  };
}

export interface SymptomDiagnosisResult {
  query: string;
  matches: Array<{
    id: string;
    category: string;
    score: number;
    symptom: string;
    probableCauses: string[];
    repairGuide: string[];
    estimatedParts: string[];
    severity: 'critical' | 'warning' | 'info';
  }>;
  generatedAt: string;
  source: 'local-vector-kb';
}

export function diagnoseSymptoms(query: string, topK = 3): SymptomDiagnosisResult {
  const matches: DiagnosticMatch[] = diagnosticsVectorStore.search(query, topK, 0.05);
  return {
    query,
    matches: matches.map((m) => ({
      id: m.entry.id,
      category: m.entry.category,
      score: m.score,
      symptom: m.entry.symptom,
      probableCauses: m.entry.probableCauses,
      repairGuide: m.entry.repairGuide,
      estimatedParts: m.entry.estimatedParts,
      severity: m.entry.severity,
    })),
    generatedAt: new Date().toISOString(),
    source: 'local-vector-kb',
  };
}

export interface ParentalControlSummary {
  scope: string;
  totalDevices: number;
  activePolicies: number;
  pendingOrFailedPolicies: number;
  activeAlerts: number;
  headline: string;
  deviceSummaries: Array<{
    deviceId: string;
    nickname: string;
    status: string;
    policyState: string;
    dailyScreenLimitMin: number | null;
    bedtimeWindow: string | null;
    blockedAppsCount: number;
    activeAlertsCount: number;
  }>;
  recommendations: string[];
  generatedAt: string;
  source: 'local';
}

export function generateParentalControlSummary(deviceId?: string): ParentalControlSummary {
  const state = familyEngine.getState();
  const allDevices = state.devices;
  const targetDevices = deviceId
    ? allDevices.filter((d) => d.id === deviceId)
    : allDevices;
  const allAlerts = state.alerts.filter((a) => !a.resolvedAt);

  let activePolicies = 0;
  let pendingOrFailedPolicies = 0;
  const recommendations: string[] = [];

  const deviceSummaries = targetDevices.map((dev) => {
    const policy = state.policies.find((p) => p.deviceId === dev.id);
    const devAlerts = allAlerts.filter((a) => a.deviceId === dev.id);
    const policyState = policy?.state ?? 'not_applied';

    if (policyState === 'active') activePolicies++;
    else if (policyState === 'pending' || policyState === 'failed') pendingOrFailedPolicies++;

    if (policyState === 'failed') {
      recommendations.push(`Retry parental policy sync on ${dev.nickname} (${policy?.lastFailureReason ?? 'agent reported failure'}).`);
    }
    if (devAlerts.some((a) => a.severity === 'critical')) {
      recommendations.push(`Resolve critical alert(s) on ${dev.nickname} immediately.`);
    }

    return {
      deviceId: dev.id,
      nickname: dev.nickname,
      status: dev.online ? 'online' : 'offline',
      policyState,
      dailyScreenLimitMin: policy?.screenTimeLimitMinutes ?? null,
      bedtimeWindow: policy?.bedtime?.enabled ? `${policy.bedtime.startTime}-${policy.bedtime.endTime}` : null,
      blockedAppsCount: policy?.blockedApps?.length ?? 0,
      activeAlertsCount: devAlerts.length,
    };
  });

  if (recommendations.length === 0) {
    recommendations.push('All monitored family devices have healthy parental control policies.');
  }

  const totalAlerts = deviceSummaries.reduce((acc, d) => acc + d.activeAlertsCount, 0);
  const headline = `${targetDevices.length} device(s) monitored · ${activePolicies} active policies, ${pendingOrFailedPolicies} pending/failed, ${totalAlerts} active alert(s).`;

  return {
    scope: deviceId ? `device:${deviceId}` : 'family-fleet',
    totalDevices: targetDevices.length,
    activePolicies,
    pendingOrFailedPolicies,
    activeAlerts: totalAlerts,
    headline,
    deviceSummaries,
    recommendations,
    generatedAt: new Date().toISOString(),
    source: 'local',
  };
}
