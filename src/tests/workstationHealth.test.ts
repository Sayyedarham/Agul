import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { LabWorkstation } from '../types/enterprise.ts';
import { assessWorkstationHealth } from '../utils/workstationHealth.ts';

function workstation(overrides: Partial<LabWorkstation> = {}): LabWorkstation {
  return {
    id: 'ws-test',
    seatCode: 'PC-001',
    hostname: 'CSE-LAB-001',
    labName: 'Lab A',
    department: 'Computer Science',
    campus: 'North Campus',
    status: 'healthy',
    cpuLoadPct: 25,
    thermalC: 52,
    ramPressurePct: 40,
    amcActive: true,
    lastSeen: new Date(Date.now() - 60_000).toISOString(),
    ...overrides,
  };
}

describe('Workstation health scorecard', () => {
  it('scores nominal reported metrics as healthy and preserves AMC separately', () => {
    const result = assessWorkstationHealth(workstation(), Date.now());
    assert.equal(result.score, 100);
    assert.equal(result.state, 'Healthy');
    assert.equal(result.reportedChecks, 4);
    assert.equal(result.checks.find((check) => check.key === 'gpu')?.status, 'unknown');
  });

  it('flags severe thermal, CPU, and memory readings as critical with actionable guidance', () => {
    const result = assessWorkstationHealth(
      workstation({
        status: 'critical',
        cpuLoadPct: 96,
        thermalC: 90,
        ramPressurePct: 97,
        throttling: true,
      }),
      Date.now(),
    );
    assert.equal(result.state, 'Critical');
    assert.ok(result.score < 50);
    assert.ok(result.checks.find((check) => check.key === 'thermal')?.recommendation);
    assert.ok(result.checks.find((check) => check.key === 'throttling'));
  });

  it('marks stale or offline telemetry instead of treating it as healthy', () => {
    const result = assessWorkstationHealth(
      workstation({
        lastSeen: new Date(Date.now() - 60 * 60_000).toISOString(),
      }),
      Date.now(),
    );
    assert.equal(result.state, 'Offline');
    assert.equal(result.checks.find((check) => check.key === 'availability')?.status, 'offline');
  });
});
