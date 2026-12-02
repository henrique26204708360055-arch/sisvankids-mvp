import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { initialStore } from '../src/mocks/data.ts';
import type { AuthUser, Child, Followup, Risk, Store, Triage } from '../src/types/index.ts';

export type StoredUser = AuthUser & {
  passwordHash: string;
  createdAt: string;
};

export type AppDatabase = {
  raw: DatabaseSync;
  countUsers: () => number;
  findUserByEmail: (email: string) => StoredUser | undefined;
  findUserById: (id: string) => AuthUser | undefined;
  findUserWithHashById: (id: string) => StoredUser | undefined;
  createFirstUser: (input: {
    name: string;
    email: string;
    passwordHash: string;
    unit: string;
    role: string;
  }) => AuthUser | null;
  createUser: (input: {
    name: string;
    email: string;
    passwordHash: string;
    unit: string;
    role: string;
  }) => AuthUser;
  updateUserPassword: (id: string, passwordHash: string) => boolean;
  getStore: () => Store;
  findChildById: (id: string) => Child | undefined;
  createChild: (child: Omit<Child, 'id'> & { id?: string }, createdBy: string) => Child;
  updateChild: (id: string, child: Omit<Child, 'id'>) => Child | undefined;
  findTriageById: (id: string) => Triage | undefined;
  findLatestTriageForChild: (childId: string) => Triage | undefined;
  createTriage: (triage: Omit<Triage, 'id'>, createdBy: string) => Triage;
  createFollowup: (followup: Omit<Followup, 'id'>, createdBy: string) => Followup;
  close: () => void;
};

function mapChildRow(row: Record<string, unknown>): Child {
  return {
    id: String(row.id),
    name: String(row.name),
    birth: String(row.birth),
    sex: String(row.sex),
    guardian: String(row.guardian ?? ''),
    phone: String(row.phone ?? ''),
    unit: String(row.unit),
    school: String(row.school ?? ''),
    city: String(row.city ?? ''),
    notes: String(row.notes ?? ''),
  };
}

function mapTriageRow(row: Record<string, unknown>): Triage {
  return {
    id: String(row.id),
    childId: String(row.child_id),
    date: String(row.date),
    weight: Number(row.weight),
    height: Number(row.height),
    nutrition: String(row.nutrition),
    social: String(row.social),
    notes: String(row.notes ?? ''),
    risk: String(row.risk) as Risk,
    professional: String(row.professional),
    simulated: Boolean(row.simulated),
  };
}

function mapFollowupRow(row: Record<string, unknown>): Followup {
  return {
    id: String(row.id),
    childId: String(row.child_id),
    triageId: row.triage_id ? String(row.triage_id) : undefined,
    date: String(row.date),
    type: String(row.type),
    notes: String(row.notes),
    nextDate: String(row.next_date ?? ''),
    status: String(row.status),
  };
}

function mapUserRow(row: Record<string, unknown>): AuthUser {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    unit: String(row.unit),
    role: String(row.role),
  };
}

export function createDatabase(
  dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'sisvankids.db'),
): AppDatabase {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      unit TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Profissional',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS children (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      birth TEXT NOT NULL,
      sex TEXT NOT NULL,
      guardian TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      unit TEXT NOT NULL,
      school TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS triages (
      id TEXT PRIMARY KEY,
      child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      weight REAL NOT NULL CHECK(weight > 0),
      height REAL NOT NULL CHECK(height > 0),
      nutrition TEXT NOT NULL,
      social TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      risk TEXT NOT NULL CHECK(risk IN ('Baixo risco', 'Risco moderado', 'Alto risco', 'Pendente')),
      professional TEXT NOT NULL,
      simulated INTEGER NOT NULL DEFAULT 1,
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS followups (
      id TEXT PRIMARY KEY,
      child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
      triage_id TEXT REFERENCES triages(id) ON DELETE SET NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      notes TEXT NOT NULL,
      next_date TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL CHECK(status IN ('Em acompanhamento', 'Concluído')),
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_triages_child_date ON triages(child_id, date);
    CREATE INDEX IF NOT EXISTS idx_followups_child_date ON followups(child_id, date);
  `);

  const childCountRow = db.prepare('SELECT COUNT(*) AS cnt FROM children').get() as { cnt: number };
  if (childCountRow.cnt === 0) {
    const now = new Date().toISOString();
    const insertChild = db.prepare(`
      INSERT INTO children (id, name, birth, sex, guardian, phone, unit, school, city, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertTriage = db.prepare(`
      INSERT INTO triages (id, child_id, date, weight, height, nutrition, social, notes, risk, professional, simulated, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertFollowup = db.prepare(`
      INSERT INTO followups (id, child_id, triage_id, date, type, notes, next_date, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      for (const c of initialStore.children) {
        insertChild.run(
          c.id,
          c.name,
          c.birth,
          c.sex,
          c.guardian,
          c.phone,
          c.unit,
          c.school,
          c.city,
          c.notes,
          now,
          now,
        );
      }
      for (const t of initialStore.triages) {
        insertTriage.run(
          t.id,
          t.childId,
          t.date,
          t.weight,
          t.height,
          t.nutrition,
          t.social,
          t.notes,
          t.risk,
          t.professional,
          t.simulated ? 1 : 0,
          now,
        );
      }
      for (const f of initialStore.followups) {
        insertFollowup.run(
          f.id,
          f.childId,
          f.triageId ?? null,
          f.date,
          f.type,
          f.notes,
          f.nextDate,
          f.status,
          now,
        );
      }
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  return {
    raw: db,

    countUsers() {
      const row = db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };
      return Number(row.cnt);
    },

    findUserByEmail(email: string) {
      const row = db
        .prepare('SELECT id, name, email, password_hash, unit, role, created_at FROM users WHERE email = ?')
        .get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;
      if (!row) return undefined;
      return {
        ...mapUserRow(row),
        passwordHash: String(row.password_hash),
        createdAt: String(row.created_at),
      };
    },

    findUserById(id: string) {
      const row = db
        .prepare('SELECT id, name, email, unit, role FROM users WHERE id = ?')
        .get(id) as Record<string, unknown> | undefined;
      return row ? mapUserRow(row) : undefined;
    },

    findUserWithHashById(id: string) {
      const row = db
        .prepare('SELECT id, name, email, password_hash, unit, role, created_at FROM users WHERE id = ?')
        .get(id) as Record<string, unknown> | undefined;
      if (!row) return undefined;
      return {
        ...mapUserRow(row),
        passwordHash: String(row.password_hash),
        createdAt: String(row.created_at),
      };
    },

    createFirstUser(input) {
      const now = new Date().toISOString();
      const id = `USR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      db.exec('BEGIN IMMEDIATE');
      try {
        const count = (db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number }).cnt;
        if (count > 0) {
          db.exec('ROLLBACK');
          return null;
        }
        db.prepare(
          'INSERT INTO users (id, name, email, password_hash, unit, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ).run(id, input.name, input.email.toLowerCase(), input.passwordHash, input.unit, input.role, now);
        db.exec('COMMIT');
        return {
          id,
          name: input.name,
          email: input.email.toLowerCase(),
          unit: input.unit,
          role: input.role,
        };
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },

    createUser(input) {
      const now = new Date().toISOString();
      const id = `USR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      db.prepare(
        'INSERT INTO users (id, name, email, password_hash, unit, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ).run(id, input.name, input.email.toLowerCase(), input.passwordHash, input.unit, input.role, now);
      return {
        id,
        name: input.name,
        email: input.email.toLowerCase(),
        unit: input.unit,
        role: input.role,
      };
    },

    updateUserPassword(id: string, passwordHash: string) {
      const result = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, id);
      return Number(result.changes) > 0;
    },

    getStore() {
      const childrenRows = db
        .prepare('SELECT * FROM children ORDER BY rowid ASC')
        .all() as Record<string, unknown>[];
      const triageRows = db
        .prepare('SELECT * FROM triages ORDER BY rowid ASC')
        .all() as Record<string, unknown>[];
      const followupRows = db
        .prepare('SELECT * FROM followups ORDER BY rowid ASC')
        .all() as Record<string, unknown>[];

      return {
        children: childrenRows.map(mapChildRow),
        triages: triageRows.map(mapTriageRow),
        followups: followupRows.map(mapFollowupRow),
      };
    },

    findChildById(id: string) {
      const row = db
        .prepare('SELECT * FROM children WHERE id = ?')
        .get(id) as Record<string, unknown> | undefined;
      return row ? mapChildRow(row) : undefined;
    },

    createChild(child, createdBy) {
      const now = new Date().toISOString();
      const id = `CH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      db.prepare(`
        INSERT INTO children (id, name, birth, sex, guardian, phone, unit, school, city, notes, created_by, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        child.name,
        child.birth,
        child.sex,
        child.guardian,
        child.phone,
        child.unit,
        child.school,
        child.city,
        child.notes,
        createdBy,
        now,
        now,
      );
      return { ...child, id };
    },

    updateChild(id, child) {
      const now = new Date().toISOString();
      const result = db.prepare(`
        UPDATE children
        SET name = ?, birth = ?, sex = ?, guardian = ?, phone = ?, unit = ?, school = ?, city = ?, notes = ?, updated_at = ?
        WHERE id = ?
      `).run(
        child.name,
        child.birth,
        child.sex,
        child.guardian,
        child.phone,
        child.unit,
        child.school,
        child.city,
        child.notes,
        now,
        id,
      );
      if (Number(result.changes) === 0) return undefined;
      return { ...child, id };
    },

    findTriageById(id: string) {
      const row = db
        .prepare('SELECT * FROM triages WHERE id = ?')
        .get(id) as Record<string, unknown> | undefined;
      return row ? mapTriageRow(row) : undefined;
    },

    findLatestTriageForChild(childId: string) {
      const row = db
        .prepare('SELECT * FROM triages WHERE child_id = ? ORDER BY date DESC, rowid DESC LIMIT 1')
        .get(childId) as Record<string, unknown> | undefined;
      return row ? mapTriageRow(row) : undefined;
    },

    createTriage(triage, createdBy) {
      const now = new Date().toISOString();
      const id = `TR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      db.prepare(`
        INSERT INTO triages (id, child_id, date, weight, height, nutrition, social, notes, risk, professional, simulated, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        triage.childId,
        triage.date,
        triage.weight,
        triage.height,
        triage.nutrition,
        triage.social,
        triage.notes,
        triage.risk,
        triage.professional,
        triage.simulated ? 1 : 0,
        createdBy,
        now,
      );
      return { ...triage, id };
    },

    createFollowup(followup, createdBy) {
      const now = new Date().toISOString();
      const id = `AC-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      db.prepare(`
        INSERT INTO followups (id, child_id, triage_id, date, type, notes, next_date, status, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        followup.childId,
        followup.triageId ?? null,
        followup.date,
        followup.type,
        followup.notes,
        followup.nextDate,
        followup.status,
        createdBy,
        now,
      );
      return { ...followup, id };
    },

    close() {
      db.close();
    },
  };
}
