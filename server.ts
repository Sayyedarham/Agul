import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fleetEngine } from './server/fleetStore.ts';
import { familyEngine } from './server/familyStore.ts';
import { validatePolicy, transitionPolicy } from './server/policyEngine.ts';
import { agentAdapter } from './server/agentAdapter.ts';
import {
  advanceRepairOrder,
  createRepairOrder,
  createRole,
  createRoleTask,
  getEnterpriseFleet,
  getMaintenanceData,
  listRepairOrders,
  listRoles,
  listTasksForRole,
  runGuidedTest,
  updateRoleTaskStatus,
} from './server/enterpriseStore.ts';
import {
  getUserByToken,
  listDemoAccounts,
  loginAsDemoRole,
  loginWithCredentials,
  logoutToken,
} from './server/authStore.ts';
import {
  diagnoseSymptoms,
  generateFleetSummary,
  generateParentalControlSummary,
  generateRepairBrief,
} from './server/aiAgent.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';
const demoAuthEnabled = process.env.DEMO_AUTH_ENABLED !== 'false';

function getAuthenticatedUser(req: express.Request) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  return getUserByToken(token);
}

function requireAuthenticated(
  req: express.Request,
  res: express.Response,
): ReturnType<typeof getAuthenticatedUser> {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
  }
  return user;
}

async function bootstrap() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  app.get('/api/auth/demo-accounts', (_req, res) => {
    res.json({ accounts: listDemoAccounts() });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password, role } = req.body ?? {};
    if (!demoAuthEnabled) {
      res.status(503).json({
        error: 'Demo authentication is disabled. Configure production authentication.',
      });
      return;
    }
    const result = role
      ? loginAsDemoRole(String(role))
      : loginWithCredentials(String(email ?? ''), String(password ?? ''));
    if (!result) {
      res.status(401).json({ error: 'Invalid credentials or role' });
      return;
    }
    res.json(result);
  });

  app.get('/api/auth/me', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const user = getUserByToken(token);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json({ user });
  });

  app.post('/api/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    logoutToken(token);
    res.json({ ok: true });
  });

  app.get('/api/fleet', (_req, res) => {
    res.json(fleetEngine.getSnapshot());
  });

  app.get('/api/telemetry/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const onTick = (payload: unknown) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const onFamilyTick = (familyState: unknown) => {
      res.write(`data: ${JSON.stringify({ type: 'family-tick', family: familyState })}\n\n`);
    };

    fleetEngine.on('tick', onTick);
    familyEngine.on('family-tick', onFamilyTick);
    req.on('close', () => {
      fleetEngine.off('tick', onTick);
      familyEngine.off('family-tick', onFamilyTick);
    });
  });

  app.post('/api/nodes', (req, res) => {
    const { hostname, role, ipAddress, macAddress, vlan, rackLocation, memTotalGb } =
      req.body || {};

    if (!hostname || !ipAddress || !macAddress) {
      res.status(400).json({ error: 'Hostname, IPv4 address, and MAC address are required.' });
      return;
    }

    const created = fleetEngine.addNode({
      hostname: String(hostname),
      role: String(role || 'Managed Compute Node'),
      ipAddress: String(ipAddress),
      macAddress: String(macAddress),
      vlan: String(vlan || 'VLAN-20'),
      rackLocation: String(rackLocation || 'Rack B4 · U01'),
      memTotalGb: Number(memTotalGb) || 64,
    });
    res.status(201).json({ node: created, snapshot: fleetEngine.getSnapshot() });
  });

  app.post('/api/nodes/:id/isolate', (req, res) => {
    const { reason } = req.body || {};
    const updated = fleetEngine.isolateNode(req.params.id, reason);
    if (!updated) {
      res.status(400).json({ error: 'Node not found or cannot isolate active controller.' });
      return;
    }
    res.json({ node: updated, snapshot: fleetEngine.getSnapshot() });
  });

  app.post('/api/nodes/:id/restore', (req, res) => {
    const updated = fleetEngine.restoreNode(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Node not found.' });
      return;
    }
    res.json({ node: updated, snapshot: fleetEngine.getSnapshot() });
  });

  app.post('/api/nodes/:id/sweep', (req, res) => {
    const nodeId = req.params.id === 'all' ? undefined : req.params.id;
    const result = fleetEngine.runFleetSweep(nodeId);
    res.json({ result, snapshot: fleetEngine.getSnapshot() });
  });

  app.delete('/api/sockets/:id', (req, res) => {
    const removed = fleetEngine.terminateSocket(req.params.id);
    if (!removed) {
      res.status(404).json({ error: 'Socket session not found.' });
      return;
    }
    res.json({ removed, snapshot: fleetEngine.getSnapshot() });
  });

  app.post('/api/events/:id/ack', (req, res) => {
    const updated = fleetEngine.acknowledgeEvent(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Audit event not found.' });
      return;
    }
    res.json({ event: updated, snapshot: fleetEngine.getSnapshot() });
  });

  app.post('/api/diagnostics/probe', async (req, res) => {
    const { target, port } = req.body || {};
    if (!target || typeof target !== 'string') {
      res.status(400).json({ error: 'Target hostname or IP address is required.' });
      return;
    }
    const parsedPort = Math.min(65535, Math.max(1, Number(port) || 443));
    const result = await fleetEngine.runLiveProbe(target, parsedPort);
    res.json(result);
  });

  app.get('/api/audit/export', (_req, res) => {
    const csv = fleetEngine.exportAuditCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="sentinelops-audit-${new Date().toISOString().slice(0, 10)}.csv"`
    );
    res.send(csv);
  });

  // -------------------------------------------------------------------------
  // Family API routes
  // -------------------------------------------------------------------------

  // --- Devices ---

  app.get('/api/family/devices', (_req, res) => {
    res.json(familyEngine.getState().devices);
  });

  app.get('/api/family/devices/:id', (req, res) => {
    const device = familyEngine.getDevice(req.params.id);
    if (!device) {
      res.status(404).json({ error: 'Device not found.' });
      return;
    }
    res.json(device);
  });

  app.delete('/api/family/devices/:id', (req, res) => {
    const revoked = familyEngine.revokeDevice(req.params.id);
    if (!revoked) {
      res.status(404).json({ error: 'Device not found.' });
      return;
    }
    res.json({ revoked: true, state: familyEngine.getState() });
  });

  app.get('/api/family/devices/:id/health', (req, res) => {
    const health = familyEngine.getLatestHealth(req.params.id);
    if (!health) {
      res.status(404).json({ error: 'No health data for this device.' });
      return;
    }
    res.json(health);
  });

  app.get('/api/family/devices/:id/history', (req, res) => {
    const history = familyEngine.getHistory(req.params.id);
    res.json(history);
  });

  // --- Alerts ---

  app.get('/api/family/alerts', (_req, res) => {
    res.json(familyEngine.getState().alerts);
  });

  app.post('/api/family/alerts/:id/resolve', (req, res) => {
    const resolved = familyEngine.resolveAlert(req.params.id);
    if (!resolved) {
      res.status(404).json({ error: 'Alert not found.' });
      return;
    }
    res.json(resolved);
  });

  // --- Policies ---

  app.get('/api/family/policies/:deviceId', (req, res) => {
    const policy = familyEngine.getState().policies.find(
      (p) => p.deviceId === req.params.deviceId
    );
    if (!policy) {
      res.status(404).json({ error: 'No policy for this device.' });
      return;
    }
    res.json(policy);
  });

  app.put('/api/family/policies/:deviceId', (req, res) => {
    const errors = validatePolicy(req.body ?? {});
    if (errors.length > 0) {
      res.status(400).json({ errors });
      return;
    }

    const existing = familyEngine.getState().policies.find(
      (p) => p.deviceId === req.params.deviceId
    );
    if (!existing) {
      res.status(404).json({ error: 'No policy for this device.' });
      return;
    }

    const merged = { ...existing, ...req.body, deviceId: req.params.deviceId };
    const pending = transitionPolicy(merged, 'apply');
    const updated = familyEngine.updatePolicy(req.params.deviceId, pending);
    res.json(updated);
  });

  // --- Enrollment ---

  app.post('/api/family/enrollment/codes', (_req, res) => {
    const code = familyEngine.generateEnrollCode('parent-demo');
    res.status(201).json(code);
  });

  app.post('/api/family/agent/enroll', (req, res) => {
    const { code, deviceName, nickname } = req.body || {};
    if (!code) {
      res.status(400).json({ error: 'Enrollment code is required.' });
      return;
    }
    const result = familyEngine.enrollDevice(
      String(code).trim(),
      String(deviceName || 'Windows PC'),
      String(nickname || deviceName || 'Child Device')
    );
    if ('error' in result) {
      res.status(400).json({ error: result.error });
      return;
    }
    const token = `fg-tok-${result.id}-${Math.random().toString(36).slice(2, 10)}`;
    agentAdapter.registerDeviceToken(token, result.id);
    res.status(201).json({ device: result, deviceToken: token, enrollmentToken: token });
  });

  // --- Agent check-in ---

  app.post('/api/family/agent/checkin', async (req, res) => {
    const authHeader = req.headers.authorization ?? '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

    if (!token) {
      res.status(401).json({ error: 'Missing Authorization header.' });
      return;
    }

    const deviceId = await agentAdapter.validateToken(token);
    if (!deviceId) {
      res.status(401).json({ error: 'Invalid or expired device token.' });
      return;
    }

    try {
      const response = await agentAdapter.processCheckin(deviceId, req.body);
      res.json(response);
    } catch (err) {
      console.error('Agent checkin error:', err);
      res.status(500).json({ error: 'Internal server error during checkin.' });
    }
  });

  // -------------------------------------------------------------------------
  // End Family API
  // -------------------------------------------------------------------------

  // -------------------------------------------------------------------------
  // Enterprise Fleet, AMC & Maintenance API
  // -------------------------------------------------------------------------
  app.get('/api/enterprise/fleet', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    res.json(getEnterpriseFleet(authUser.role, authUser.scopeId));
  });

  app.get('/api/enterprise/roles', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    res.json({ roles: listRoles() });
  });

  app.post('/api/enterprise/roles', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    if (authUser.role !== 'admin') {
      res.status(403).json({ error: 'Only administrators can create roles.' });
      return;
    }
    const { id, label, scope, canApproveAmc, canDispatchTech, canRunRemediation } = req.body ?? {};
    if (!id || !label) {
      res.status(400).json({ error: 'id and label are required' });
      return;
    }
    const role = createRole({
      id: String(id),
      label: String(label),
      scope: scope ? String(scope) : undefined,
      canApproveAmc: Boolean(canApproveAmc),
      canDispatchTech: Boolean(canDispatchTech),
      canRunRemediation: Boolean(canRunRemediation),
    });
    res.status(201).json({ role });
  });

  app.get('/api/enterprise/tasks', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    res.json({ tasks: listTasksForRole(authUser.role, authUser.scopeId) });
  });

  app.post('/api/enterprise/tasks', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    if (authUser.role !== 'admin' && authUser.role !== 'department') {
      res.status(403).json({ error: 'Only administrators and department heads can assign tasks.' });
      return;
    }
    const { title, description, assignedRole, assignedScopeId, createdByRole, priority } = req.body ?? {};
    if (!title || !assignedRole) {
      res.status(400).json({ error: 'title and assignedRole are required' });
      return;
    }
    if (authUser.role === 'department') {
      const requestedScope = assignedScopeId ? String(assignedScopeId) : authUser.scopeId;
      if (requestedScope !== authUser.scopeId) {
        res.status(403).json({ error: 'Department users cannot assign tasks outside their scope.' });
        return;
      }
    }
    const task = createRoleTask({
      title: String(title),
      description: description ? String(description) : undefined,
      assignedRole: String(assignedRole),
      assignedScopeId: assignedScopeId ? String(assignedScopeId) : undefined,
      createdByRole: String(createdByRole || 'admin'),
      priority: priority === 'low' || priority === 'high' ? priority : 'medium',
    });
    res.status(201).json({ task });
  });

  app.patch('/api/enterprise/tasks/:id', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    const { status } = req.body ?? {};
    if (!['pending', 'in_progress', 'completed'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }
    const scopedTasks = listTasksForRole(authUser.role, authUser.scopeId);
    if (authUser.role !== 'admin' && !scopedTasks.some((task) => task.id === req.params.id)) {
      res.status(403).json({ error: 'This task is outside your assigned role or scope.' });
      return;
    }
    const updated = updateRoleTaskStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.json({ task: updated });
  });

  app.get('/api/enterprise/repairs', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    if (authUser.role === 'admin') {
      res.json({ orders: listRepairOrders() });
      return;
    }
    const scopedIds = new Set(
      getEnterpriseFleet(authUser.role, authUser.scopeId).workstations.map((ws) => ws.id)
    );
    res.json({
      orders: listRepairOrders().filter((order) => scopedIds.has(order.deviceId)),
    });
  });

  app.post('/api/enterprise/repairs', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    if (!['admin', 'department', 'lab', 'computer'].includes(String(authUser.role))) {
      res.status(403).json({ error: 'This role cannot create repair orders.' });
      return;
    }
    const { deviceId, deviceName, faultSummary, amcCovered } = req.body ?? {};
    if (!deviceId || !deviceName || !faultSummary) {
      res.status(400).json({ error: 'deviceId, deviceName, and faultSummary are required.' });
      return;
    }
    if (authUser.role !== 'admin') {
      const scopedFleet = getEnterpriseFleet(authUser.role, authUser.scopeId).workstations;
      if (!scopedFleet.some((workstation) => workstation.id === String(deviceId))) {
        res.status(403).json({ error: 'This workstation is outside your assigned scope.' });
        return;
      }
    }
    const order = createRepairOrder({ deviceId, deviceName, faultSummary, amcCovered });
    res.status(201).json({ order });
  });

  app.patch('/api/enterprise/repairs/:id', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    const { action, technicianName, partsReplaced, afterTempC } = req.body ?? {};
    if (!['approve', 'dispatch', 'retest', 'complete'].includes(action)) {
      res.status(400).json({ error: 'Invalid repair workflow action.' });
      return;
    }
    const allowedByAction: Record<string, string[]> = {
      approve: ['admin', 'department'],
      dispatch: ['admin', 'field_technician'],
      retest: ['admin', 'lab', 'field_technician'],
      complete: ['admin', 'field_technician'],
    };
    if (!allowedByAction[action].includes(String(authUser.role))) {
      res.status(403).json({ error: `Your role cannot perform the ${action} repair action.` });
      return;
    }
    if (authUser.role !== 'admin') {
      const order = listRepairOrders().find((item) => item.id === req.params.id);
      const scopedFleet = getEnterpriseFleet(authUser.role, authUser.scopeId).workstations;
      if (!order || !scopedFleet.some((workstation) => workstation.id === order.deviceId)) {
        res.status(403).json({ error: 'This repair is outside your assigned scope.' });
        return;
      }
    }
    const order = advanceRepairOrder(req.params.id, action, {
      technicianName,
      partsReplaced,
      afterTempC,
    });
    if (!order) {
      res.status(404).json({ error: 'Repair order not found.' });
      return;
    }
    res.json({ order });
  });

  app.get('/api/enterprise/maintenance', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    res.json(getMaintenanceData());
  });

  app.post('/api/enterprise/guided-test', (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    if (!['admin', 'lab', 'computer'].includes(String(authUser.role))) {
      res.status(403).json({ error: 'Your role cannot run guided tests.' });
      return;
    }
    const testName = req.body?.testName || 'Full System Baseline';
    res.json({ result: runGuidedTest(testName) });
  });

  app.post('/api/enterprise/ai/summary', async (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    const summary = await generateFleetSummary(authUser.role, authUser.scopeId);
    res.json({ summary });
  });

  app.post('/api/enterprise/ai/repair-brief', async (req, res) => {
    const authUser = requireAuthenticated(req, res);
    if (!authUser) return;
    const deviceId = req.body?.deviceId;
    if (!deviceId) {
      res.status(400).json({ error: 'deviceId is required.' });
      return;
    }
    if (authUser.role !== 'admin') {
      const scopedFleet = getEnterpriseFleet(authUser.role, authUser.scopeId).workstations;
      if (!scopedFleet.some((workstation) => workstation.id === String(deviceId))) {
        res.status(403).json({ error: 'This workstation is outside your assigned scope.' });
        return;
      }
    }
    const brief = await generateRepairBrief(deviceId);
    res.json({ brief });
  });

  app.post('/api/enterprise/ai/diagnose', (req, res) => {
    const query = req.body?.query;
    if (!query || typeof query !== 'string') {
      res.status(400).json({ error: 'query string is required.' });
      return;
    }
    const topK = typeof req.body?.topK === 'number' ? req.body.topK : 3;
    res.json({ diagnosis: diagnoseSymptoms(query, topK) });
  });

  app.post('/api/family/ai/parental-summary', (req, res) => {
    const deviceId = typeof req.body?.deviceId === 'string' ? req.body.deviceId : undefined;
    res.json({ summary: generateParentalControlSummary(deviceId) });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SentinelOps console listening on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
