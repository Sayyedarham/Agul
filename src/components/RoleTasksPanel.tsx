import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Plus, ShieldPlus, UserPlus } from 'lucide-react';
import type { RoleDefinition, RoleTask, UserRole } from '../types/enterprise.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface Props {
  currentRole: UserRole;
  scopeId?: string;
  roles: RoleDefinition[];
  onRoleCreated: (role: RoleDefinition) => void;
  onToast?: (msg: string) => void;
}

export const RoleTasksPanel: React.FC<Props> = ({
  currentRole,
  scopeId,
  roles,
  onRoleCreated,
  onToast,
}) => {
  const { token } = useAuth();
  const [tasks, setTasks] = useState<RoleTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [showNewRoleForm, setShowNewRoleForm] = useState(false);

  // Task form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedRole, setAssignedRole] = useState<UserRole>('lab');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // New role form state
  const [newRoleId, setNewRoleId] = useState('');
  const [newRoleLabel, setNewRoleLabel] = useState('');
  const [newRoleScope, setNewRoleScope] = useState('');

  const canAssign = currentRole === 'admin' || currentRole === 'department';
  const canCreateRole = currentRole === 'admin';

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/enterprise/tasks', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const data = await res.json();
      setTasks(data.tasks ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [currentRole, scopeId, token]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch('/api/enterprise/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        title,
        description,
        assignedRole,
        createdByRole: currentRole,
        priority,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks((prev) => [data.task, ...prev]);
      setTitle('');
      setDescription('');
      setShowAssignForm(false);
      onToast?.(`Task assigned to ${assignedRole}`);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleId.trim() || !newRoleLabel.trim()) return;
    const res = await fetch('/api/enterprise/roles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        id: newRoleId,
        label: newRoleLabel,
        scope: newRoleScope || 'Custom Role Scope',
        canRunRemediation: true,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      onRoleCreated(data.role);
      setAssignedRole(data.role.id);
      setNewRoleId('');
      setNewRoleLabel('');
      setNewRoleScope('');
      setShowNewRoleForm(false);
      onToast?.(`Created new role: ${data.role.label}`);
    }
  };

  const handleStatusChange = async (id: string, status: RoleTask['status']) => {
    const res = await fetch(`/api/enterprise/tasks/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
    }
  };

  return (
    <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>
            {currentRole === 'admin' ? 'All Role Tasks & Assignments' : 'Assigned Tasks'}
          </h3>
          <p style={{ fontSize: 12, color: '#64748b' }}>
            {currentRole === 'admin'
              ? 'Assign tasks to any existing role or create a new custom role.'
              : `Tasks scoped to ${currentRole}`}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {canCreateRole && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowNewRoleForm((v) => !v)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}
            >
              <ShieldPlus size={14} /> New Role
            </button>
          )}
          {canAssign && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowAssignForm((v) => !v)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}
            >
              <Plus size={14} /> Assign Task
            </button>
          )}
        </div>
      </div>

      {showNewRoleForm && (
        <form
          onSubmit={handleCreateRole}
          style={{
            padding: 12,
            borderRadius: 10,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 10,
          }}
        >
          <input
            placeholder="Role ID (e.g. network_admin)"
            value={newRoleId}
            onChange={(e) => setNewRoleId(e.target.value)}
            required
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
          />
          <input
            placeholder="Display Label (e.g. Network Admin)"
            value={newRoleLabel}
            onChange={(e) => setNewRoleLabel(e.target.value)}
            required
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
          />
          <input
            placeholder="Scope (e.g. Campus Wi-Fi & Switches)"
            value={newRoleScope}
            onChange={(e) => setNewRoleScope(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
          />
          <button type="submit" className="btn-primary" style={{ fontSize: 12 }}>
            Create Role
          </button>
        </form>
      )}

      {showAssignForm && (
        <form
          onSubmit={handleCreateTask}
          style={{
            padding: 12,
            borderRadius: 10,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10 }}>
            <input
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
            <select
              value={assignedRole}
              onChange={(e) => setAssignedRole(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              placeholder="Description / instructions..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ flex: 1, padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
            <button type="submit" className="btn-primary" style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <UserPlus size={14} /> Assign
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div style={{ fontSize: 12, color: '#64748b' }}>Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div style={{ fontSize: 12, color: '#64748b' }}>No tasks assigned to this role.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {tasks.map((task) => (
            <div
              key={task.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                background: '#ffffff',
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{task.title}</span>
                  <span
                    style={{
                      fontSize: 11,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: '#f1f5f9',
                      color: '#334155',
                    }}
                  >
                    Role: {task.assignedRole}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background:
                        task.priority === 'high'
                          ? '#fee2e2'
                          : task.priority === 'medium'
                          ? '#fef3c7'
                          : '#e0f2fe',
                      color:
                        task.priority === 'high'
                          ? '#991b1b'
                          : task.priority === 'medium'
                          ? '#92400e'
                          : '#075985',
                    }}
                  >
                    {task.priority}
                  </span>
                </div>
                {task.description && (
                  <p style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>{task.description}</p>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {task.status !== 'completed' ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() =>
                      handleStatusChange(
                        task.id,
                        task.status === 'pending' ? 'in_progress' : 'completed'
                      )
                    }
                    style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <Clock size={12} />
                    {task.status === 'pending' ? 'Start' : 'Complete'}
                  </button>
                ) : (
                  <span
                    style={{
                      fontSize: 11,
                      color: '#15803d',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontWeight: 600,
                    }}
                  >
                    <CheckCircle2 size={14} /> Completed
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
