import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createSeedState, type DatabaseState } from './seed.ts';
import type { PermissionKey, PublicUser, RoleName, UserAccount } from '../types/ecosystem.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'paurakhi-db.json');

class CooperativeStore {
  private state: DatabaseState;

  constructor() {
    this.state = this.loadOrSeed();
  }

  private loadOrSeed(): DatabaseState {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw) as DatabaseState;
        if (parsed && parsed.settings && Array.isArray(parsed.users)) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Failed to read existing database file, re-seeding:', err);
    }
    const seeded = createSeedState();
    this.persist(seeded);
    return seeded;
  }

  private persist(nextState: DatabaseState): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempPath = `${DB_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(nextState, null, 2), 'utf-8');
    fs.renameSync(tempPath, DB_FILE);
  }

  public getState(): DatabaseState {
    return this.state;
  }

  /**
   * Executes a state mutation inside an atomic snapshot transaction.
   * Rolls back in-memory state if the callback throws before persisting.
   */
  public withTransaction<T>(fn: (draft: DatabaseState) => T): T {
    const snapshot = structuredClone(this.state);
    try {
      const result = fn(snapshot);
      this.persist(snapshot);
      this.state = snapshot;
      return result;
    } catch (err) {
      throw err;
    }
  }

  public getPermissionsForRole(roleName: RoleName): PermissionKey[] {
    const role = this.state.roles.find((r) => r.name === roleName);
    return role ? role.permissions : [];
  }

  public toPublicUser(user: UserAccount): PublicUser {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      permissions: this.getPermissionsForRole(user.role),
      status: user.status,
      memberId: user.memberId,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    };
  }

  public addAuditLog(
    draft: DatabaseState,
    actor: { id: string; name: string; role: string },
    action: string,
    resourceType: string,
    resourceId: string,
    summary: string
  ): void {
    draft.auditLogs.unshift({
      id: `aud_${crypto.randomBytes(6).toString('hex')}`,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      resourceType,
      resourceId,
      summary,
      createdAt: new Date().toISOString(),
    });
    if (draft.auditLogs.length > 500) {
      draft.auditLogs = draft.auditLogs.slice(0, 500);
    }
  }
}

export const store = new CooperativeStore();
