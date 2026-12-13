import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { diagnosticsVectorStore } from '../../server/vectorStore.ts';
import {
  diagnoseSymptoms,
  generateFleetSummary,
  generateParentalControlSummary,
  generateRepairBrief,
} from '../../server/aiAgent.ts';

describe('Lightweight JSON Vector Store & AI Agent', () => {
  it('matches thermal overheating symptoms to probable causes and repair guide', () => {
    const matches = diagnosticsVectorStore.search('laptop CPU overheating 90C loud fan thermal throttling');
    assert.ok(matches.length > 0);
    assert.equal(matches[0].entry.id, 'sym-thermal-throttling');
    assert.ok(matches[0].entry.probableCauses.length > 0);
    assert.ok(matches[0].entry.repairGuide.length > 0);
  });

  it('diagnoseSymptoms returns ranked probable causes and repair steps', () => {
    const result = diagnoseSymptoms('ram memory pressure 90% sluggish freeze');
    assert.equal(result.source, 'local-vector-kb');
    assert.ok(result.matches.length > 0);
    assert.equal(result.matches[0].category, 'memory');
  });

  it('generateFleetSummary returns deterministic local summary', async () => {
    const summary = await generateFleetSummary('central_it_director');
    assert.ok(summary.headline.length > 0);
    assert.ok(Array.isArray(summary.keyRisks));
    assert.ok(Array.isArray(summary.recommendedActions));
  });

  it('generateRepairBrief uses vector KB for probable causes and repair steps', async () => {
    const brief = await generateRepairBrief('ws-01');
    assert.equal(brief.deviceId, 'ws-01');
    assert.ok(brief.detectedProblems.length > 0);
    assert.ok(brief.expectedFixes.length > 0);
  });

  it('generateParentalControlSummary summarizes family devices and policies', () => {
    const summary = generateParentalControlSummary();
    assert.equal(summary.scope, 'family-fleet');
    assert.ok(summary.totalDevices >= 0);
    assert.ok(Array.isArray(summary.deviceSummaries));
    assert.ok(summary.headline.includes('device(s) monitored'));
  });
});
