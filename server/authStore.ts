import crypto from 'node:crypto';
import type { AuthUser, UserRole } from '../src/types/enterprise.ts';

interface StoredUser extends AuthUser {
  password: string;
}

const DEMO_USERS: StoredUser[] = [
  {
    id: 'usr-admin-1',
    name: 'Dr. Kavita Rao',
    email: 'admin@school.edu',
    password: 'password123',
    role: 'admin',
    roleLabel: 'Admin (School Owner)',
    scopeId: 'all',
    scopeLabel: 'All Campuses & Departments',
  },
  {
    id: 'usr-dept-1',
    name: 'Prof. Rajesh Sharma',
    email: 'department@school.edu',
    password: 'password123',
    role: 'department',
    roleLabel: 'Department HOD',
    scopeId: 'Computer Science & Engineering',
    scopeLabel: 'Computer Science & Engineering',
  },
  {
    id: 'usr-lab-1',
    name: 'Ananya Verma',
    email: 'lab@school.edu',
    password: 'password123',
    role: 'lab',
    roleLabel: 'Lab Guardian',
    scopeId: 'Lab A (AI & Machine Learning)',
    scopeLabel: 'Lab A (AI & Machine Learning)',
  },
  {
    id: 'usr-pc-1',
    name: 'PC-012 Workstation',
    email: 'computer@school.edu',
    password: 'password123',
    role: 'computer',
    roleLabel: 'Computer Node',
    scopeId: 'ws-012',
    scopeLabel: 'PC-012 (CSE-LABA-012)',
  },
];

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const sessions = new Map<string, { user: AuthUser; expiresAt: number }>();

function toPublicUser(user: StoredUser): AuthUser {
  const { password: _, ...publicUser } = user;
  return publicUser;
}

export function loginWithCredentials(
  email: string,
  password: string
): { token: string; user: AuthUser } | null {
  const found = DEMO_USERS.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
  );
  if (!found) return null;

  const token = crypto.randomBytes(24).toString('hex');
  const publicUser = toPublicUser(found);
  sessions.set(token, { user: publicUser, expiresAt: Date.now() + SESSION_TTL_MS });
  return { token, user: publicUser };
}

export function loginAsDemoRole(role: UserRole): { token: string; user: AuthUser } | null {
  const found = DEMO_USERS.find((u) => u.role === role);
  if (!found) return null;

  const token = crypto.randomBytes(24).toString('hex');
  const publicUser = toPublicUser(found);
  sessions.set(token, { user: publicUser, expiresAt: Date.now() + SESSION_TTL_MS });
  return { token, user: publicUser };
}

export function getUserByToken(token: string | undefined): AuthUser | null {
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session.user;
}

export function logoutToken(token: string | undefined): void {
  if (token) {
    sessions.delete(token);
  }
}

export function listDemoAccounts(): Array<Omit<AuthUser, 'id'>> {
  return DEMO_USERS.map(({ id: _, password: __, ...rest }) => rest);
}
