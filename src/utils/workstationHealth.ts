import type { LabWorkstation } from '../types/enterprise.ts';

export type HealthCheckStatus = 'good' | 'monitor' | 'attention' | 'critical' | 'offline' | 'unknown';

export interface WorkstationHealthCheck {
  key: string;
  label: string;
  value: string;
  status: HealthCheckStatus;
  detail: string;
  recommendation?: string;
  weight: number;
  score: number | null;
}

export interface WorkstationHealthAssessment {
  score: number;
  state: 'Healthy' | 'Monitor' | 'Needs attention' | 'Critical' | 'Offline';
  summary: string;
  reportedChecks: number;
  totalChecks: number;
  lastSeenLabel: string;
  checks: WorkstationHealthCheck[];
}

function unreportedCheck(key: string, label: string, detail: string): WorkstationHealthCheck {
  return {
    key,
    label,
    value: 'Not reported',
    status: 'unknown',
    detail,
    weight: 0,
    score: null,
  };
}

function percentageCheck(
  key: string,
  label: string,
  value: number,
  weight: number,
  unit: '%' | '°C',
  thresholds: { monitor: number; attention: number; critical: number },
  detail: string,
  recommendation: string,
): WorkstationHealthCheck {
  const status: HealthCheckStatus =
    value >= thresholds.critical
      ? 'critical'
      : value >= thresholds.attention
        ? 'attention'
        : value >= thresholds.monitor
          ? 'monitor'
          : 'good';
  const score =
    status === 'critical' ? 20
      : status === 'attention' ? 50
        : status === 'monitor' ? 80
          : 100;
  return {
    key,
    label,
    value: `${Math.round(value)}${unit}`,
    status,
    detail,
    recommendation: status === 'good' ? undefined : recommendation,
    weight,
    score,
  };
}

export function assessWorkstationHealth(
  workstation: LabWorkstation,
  now = Date.now(),
): WorkstationHealthAssessment {
  const lastSeenMs = Date.parse(workstation.lastSeen);
  const ageMinutes = Number.isFinite(lastSeenMs) ? Math.max(0, (now - lastSeenMs) / 60_000) : Infinity;
  const isOffline = workstation.status === 'offline' || ageMinutes >= 30;
  const availability: WorkstationHealthCheck = {
    key: 'availability',
    label: 'Availability',
    value: isOffline ? 'Offline' : 'Online',
    status: isOffline ? 'offline' : ageMinutes >= 10 ? 'monitor' : 'good',
    detail: Number.isFinite(ageMinutes)
      ? `Last telemetry ${Math.floor(ageMinutes)} minutes ago`
      : 'Last check-in time was not reported',
    recommendation: isOffline ? 'Check power and network, then confirm the agent is running.' : undefined,
    weight: 25,
    score: isOffline ? 0 : ageMinutes >= 10 ? 80 : 100,
  };

  const checks: WorkstationHealthCheck[] = [
    percentageCheck(
      'cpu',
      'CPU load',
      workstation.cpuLoadPct,
      20,
      '%',
      { monitor: 70, attention: 85, critical: 95 },
      'Sustained high load can make applications slow or unresponsive.',
      'Identify resource-heavy work and check whether CPU use remains elevated.',
    ),
    percentageCheck(
      'thermal',
      'CPU temperature',
      workstation.thermalC,
      30,
      '°C',
      { monitor: 70, attention: 80, critical: 88 },
      'High temperature can trigger throttling and shorten component life.',
      'Check airflow, vents, fans, and dust; arrange service if temperature stays high.',
    ),
    percentageCheck(
      'memory',
      'Memory pressure',
      workstation.ramPressurePct,
      25,
      '%',
      { monitor: 75, attention: 85, critical: 95 },
      'High memory pressure can cause slowdowns and application failures.',
      'Close unused applications and investigate persistent memory pressure.',
    ),
    availability,
  ];

  if (workstation.gpuTempC != null) {
    checks.push({
      key: 'gpu',
      label: 'GPU temperature',
      value: `${workstation.gpuTempC}°C`,
      status: workstation.gpuTempC >= 95 ? 'critical' : workstation.gpuTempC >= 85 ? 'attention' : workstation.gpuTempC >= 80 ? 'monitor' : 'good',
      detail: 'GPU temperature from the latest reported reading.',
      recommendation: workstation.gpuTempC >= 85 ? 'Check GPU airflow and cooling; reduce sustained graphics load.' : undefined,
      weight: 10,
      score: workstation.gpuTempC >= 95 ? 20 : workstation.gpuTempC >= 85 ? 50 : workstation.gpuTempC >= 80 ? 80 : 100,
    });
  } else {
    checks.push(unreportedCheck('gpu', 'GPU temperature', 'GPU temperature was not included in the latest report.'));
  }

  if (workstation.fanRpm != null) {
    const fanCritical = workstation.fanRpm === 0 && workstation.thermalC >= 70;
    checks.push({
      key: 'cooling',
      label: 'Cooling fan',
      value: `${workstation.fanRpm} RPM`,
      status: fanCritical ? 'critical' : workstation.fanRpm === 0 ? 'attention' : 'good',
      detail: fanCritical ? 'Fan reports no rotation while the CPU is warm.' : 'Latest reported fan speed.',
      recommendation: workstation.fanRpm === 0 ? 'Check fan connection and operation; arrange repair if it does not spin.' : undefined,
      weight: 10,
      score: fanCritical ? 20 : workstation.fanRpm === 0 ? 50 : 100,
    });
  } else {
    checks.push(unreportedCheck('cooling', 'Cooling fan', 'Fan speed was not included in the latest report.'));
  }

  if (workstation.ramSpeedMhz != null) {
    checks.push({
      key: 'memory-speed',
      label: 'Memory speed',
      value: `${workstation.ramSpeedMhz} MHz`,
      status: workstation.ramSpeedMhz < 1600 ? 'monitor' : 'good',
      detail: 'Reported memory operating speed; compare with the device specification.',
      recommendation: workstation.ramSpeedMhz < 1600 ? 'Verify memory speed against the workstation hardware specification.' : undefined,
      weight: 0,
      score: null,
    });
  } else {
    checks.push(unreportedCheck('memory-speed', 'Memory speed', 'Memory speed was not included in the latest report.'));
  }

  if (workstation.throttling != null) {
    checks.push({
      key: 'throttling',
      label: 'Thermal throttling',
      value: workstation.throttling ? 'Detected' : 'Not detected',
      status: workstation.throttling ? 'critical' : 'good',
      detail: workstation.throttling
        ? 'Processor performance is being reduced to protect the hardware.'
        : 'No throttling reported in the latest check.',
      recommendation: workstation.throttling ? 'Inspect cooling and sustained CPU/GPU temperature.' : undefined,
      weight: 15,
      score: workstation.throttling ? 20 : 100,
    });
  } else {
    checks.push(unreportedCheck('throttling', 'Thermal throttling', 'Throttling status was not included in the latest report.'));
  }

  const scoredChecks = checks.filter(
    (check) => ['cpu', 'thermal', 'memory', 'availability'].includes(check.key),
  );
  const totalWeight = scoredChecks.reduce((sum, check) => sum + check.weight, 0);
  let score = Math.round(
    scoredChecks.reduce((sum, check) => sum + (check.score ?? 0) * check.weight, 0) / totalWeight,
  );
  if (scoredChecks.some((check) => check.status === 'critical')) score = Math.min(score, 49);
  else if (scoredChecks.some((check) => check.status === 'attention')) score = Math.min(score, 74);
  else if (scoredChecks.some((check) => check.status === 'monitor')) score = Math.min(score, 89);
  const severityOrder: HealthCheckStatus[] = ['critical', 'attention', 'monitor', 'good'];
  const mostSevere = severityOrder.find((status) => checks.some((check) => check.status === status));

  if (workstation.status === 'critical') score = Math.min(score, 49);
  else if (workstation.status === 'warning') score = Math.min(score, 74);
  if (isOffline) score = Math.min(score, 49);
  if (checks.some((check) => check.key === 'throttling' && check.status === 'critical')) {
    score = Math.min(score, 49);
  }
  if (checks.some((check) => ['gpu', 'cooling'].includes(check.key) && check.status === 'critical')) {
    score = Math.min(score, 49);
  } else if (checks.some((check) => ['gpu', 'cooling'].includes(check.key) && check.status === 'attention')) {
    score = Math.min(score, 74);
  }

  const state: WorkstationHealthAssessment['state'] = isOffline
    ? 'Offline'
    : score >= 90
      ? 'Healthy'
      : score >= 75
        ? 'Monitor'
        : score >= 50
          ? 'Needs attention'
          : 'Critical';
  const issues = checks.filter((check) =>
    ['critical', 'attention', 'offline'].includes(check.status),
  );
  const summary = isOffline
    ? 'The workstation is not reporting recent telemetry.'
    : issues.length
      ? `${issues.length} health check${issues.length === 1 ? '' : 's'} need attention; start with ${issues[0].label.toLowerCase()}.`
      : mostSevere === 'monitor'
        ? 'No critical issues reported; review metrics that are approaching their thresholds.'
        : 'Reported health metrics are within the normal monitoring thresholds.';

  return {
    score,
    state,
    summary,
    reportedChecks: checks.filter((check) => check.status !== 'unknown').length,
    totalChecks: checks.length,
    lastSeenLabel: Number.isFinite(ageMinutes)
      ? ageMinutes < 1
        ? 'Just now'
        : `${Math.floor(ageMinutes)} min ago`
      : 'Unknown',
    checks,
  };
}
