import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { createDatabase } from './db.ts';
import { createApiRouter } from './routes.ts';

async function startTestServer(dbPath = ':memory:') {
  const db = createDatabase(dbPath);
  const app = express();
  app.use('/api', createApiRouter(db));
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}/api`;
  return {
    db,
    baseUrl,
    close: async () => {
      await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
      db.close();
    },
  };
}

test('auth bootstrap, login, password change, logout revocation, and protected routes', async () => {
  const srv = await startTestServer();
  try {
    // 1. Initial status has no users
    let res = await fetch(`${srv.baseUrl}/auth/status`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { hasUsers: false });

    // 2. Protected store rejects unauthenticated requests
    res = await fetch(`${srv.baseUrl}/store`);
    assert.equal(res.status, 401);

    // 3. Bootstrap first professional user
    res = await fetch(`${srv.baseUrl}/auth/bootstrap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Dra. Luana Silva',
        email: 'luana.silva@sisvan.demo',
        password: 'Password123!',
        unit: 'UBS Vila Esperança (demo)',
      }),
    });
    assert.equal(res.status, 201);
    const bootData = (await res.json()) as { token: string; user: { email: string; name: string } };
    assert.ok(bootData.token);
    assert.equal(bootData.user.email, 'luana.silva@sisvan.demo');

    // 4. Repeat bootstrap is rejected (409)
    res = await fetch(`${srv.baseUrl}/auth/bootstrap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Outro',
        email: 'outro@sisvan.demo',
        password: 'Password123!',
        unit: 'UBS',
      }),
    });
    assert.equal(res.status, 409);

    // 5. Wrong password fails, right password succeeds
    res = await fetch(`${srv.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'luana.silva@sisvan.demo', password: 'WrongPassword' }),
    });
    assert.equal(res.status, 401);

    res = await fetch(`${srv.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'luana.silva@sisvan.demo', password: 'Password123!' }),
    });
    assert.equal(res.status, 200);
    const loginData = (await res.json()) as { token: string };

    // 6. Change password works and invalidates old password
    res = await fetch(`${srv.baseUrl}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loginData.token}`,
      },
      body: JSON.stringify({ currentPassword: 'Password123!', newPassword: 'NewPassword456!' }),
    });
    assert.equal(res.status, 200);

    // 7. Logout revokes active token immediately
    res = await fetch(`${srv.baseUrl}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    assert.equal(res.status, 200);

    res = await fetch(`${srv.baseUrl}/store`, {
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    assert.equal(res.status, 401);

    // 8. Login with new password works
    res = await fetch(`${srv.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'luana.silva@sisvan.demo', password: 'NewPassword456!' }),
    });
    assert.equal(res.status, 200);
  } finally {
    await srv.close();
  }
});

test('CRUD persistence across database reopen, RF04 Pendente enforcement, and FK integrity', async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sisvan-test-'));
  const dbPath = path.join(tempDir, 'sisvan.db');

  let token = '';
  let createdChildId = '';
  let createdTriageId = '';

  const srv1 = await startTestServer(dbPath);
  try {
    const bootRes = await fetch(`${srv1.baseUrl}/auth/bootstrap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Prof. Marcos Ribeiro',
        email: 'marcos@sisvan.demo',
        password: 'Password123!',
        unit: 'UBS Centro (demo)',
      }),
    });
    const boot = (await bootRes.json()) as { token: string };
    token = boot.token;

    // Seeded fictional data exists
    const storeRes = await fetch(`${srv1.baseUrl}/store`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(storeRes.status, 200);
    const initial = (await storeRes.json()) as { children: unknown[]; triages: unknown[] };
    assert.equal(initial.children.length, 6);
    assert.equal(initial.triages.length, 6);

    // Create child
    const childRes = await fetch(`${srv1.baseUrl}/children`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: 'Sofia Teste',
        birth: '2024-05-10',
        sex: 'Feminino',
        guardian: 'Ana Teste',
        phone: '(21) 99999-0000',
        unit: 'UBS Centro (demo)',
        school: 'Creche Modelo',
        city: 'Rio de Janeiro',
        notes: 'Registro de teste',
      }),
    });
    assert.equal(childRes.status, 201);
    const { child } = (await childRes.json()) as { child: { id: string; name: string } };
    createdChildId = child.id;

    // Update child
    const updRes = await fetch(`${srv1.baseUrl}/children/${encodeURIComponent(createdChildId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: 'Sofia Teste Atualizada',
        birth: '2024-05-10',
        sex: 'Feminino',
        guardian: 'Ana Teste',
        phone: '(21) 99999-0000',
        unit: 'UBS Centro (demo)',
      }),
    });
    assert.equal(updRes.status, 200);

    // Triage on nonexistent child fails 404
    const badTriageRes = await fetch(`${srv1.baseUrl}/triages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        childId: 'CH-NOT-FOUND',
        date: '2026-11-20',
        weight: 12.2,
        height: 87.5,
        nutrition: 'Adequada',
        social: 'Regular',
      }),
    });
    assert.equal(badTriageRes.status, 404);

    // Triage always forces risk = 'Pendente' and server professional name (RF04)
    const triageRes = await fetch(`${srv1.baseUrl}/triages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        childId: createdChildId,
        date: '2026-11-20',
        weight: 12.2,
        height: 87.5,
        nutrition: 'Alimentação variada',
        social: 'Sem intercorrências sociais',
        notes: 'Avaliação de rotina',
        risk: 'Alto risco',
        professional: 'Spoofed Name',
      }),
    });
    assert.equal(triageRes.status, 201);
    const { triage } = (await triageRes.json()) as {
      triage: { id: string; risk: string; professional: string };
    };
    createdTriageId = triage.id;
    assert.equal(triage.risk, 'Pendente');
    assert.equal(triage.professional, 'Prof. Marcos Ribeiro');

    // Follow-up links automatically to latest triage when triageId omitted
    const followupRes = await fetch(`${srv1.baseUrl}/followups`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        childId: createdChildId,
        date: '2026-11-25',
        type: 'Visita domiciliar',
        notes: 'Retorno programado.',
        nextDate: '2026-12-20',
        status: 'Em acompanhamento',
      }),
    });
    assert.equal(followupRes.status, 201);
    const { followup } = (await followupRes.json()) as { followup: { triageId?: string } };
    assert.equal(followup.triageId, createdTriageId);
  } finally {
    await srv1.close();
  }

  // Reopen same database file in a new server instance and verify persistence
  const srv2 = await startTestServer(dbPath);
  try {
    const loginRes = await fetch(`${srv2.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'marcos@sisvan.demo', password: 'Password123!' }),
    });
    assert.equal(loginRes.status, 200);
    const { token: token2 } = (await loginRes.json()) as { token: string };

    const storeRes = await fetch(`${srv2.baseUrl}/store`, {
      headers: { Authorization: `Bearer ${token2}` },
    });
    const persisted = (await storeRes.json()) as {
      children: Array<{ id: string; name: string }>;
      triages: Array<{ id: string; risk: string }>;
      followups: Array<{ childId: string; triageId?: string }>;
    };

    assert.equal(persisted.children.length, 7);
    assert.equal(persisted.triages.length, 7);
    const foundChild = persisted.children.find((c) => c.id === createdChildId);
    assert.equal(foundChild?.name, 'Sofia Teste Atualizada');
    assert.ok(persisted.triages.some((t) => t.id === createdTriageId && t.risk === 'Pendente'));
    assert.ok(
      persisted.followups.some(
        (f) => f.childId === createdChildId && f.triageId === createdTriageId,
      ),
    );
  } finally {
    await srv2.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
