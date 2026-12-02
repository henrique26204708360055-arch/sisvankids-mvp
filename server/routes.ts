import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import type { AuthUser } from '../src/types/index.ts';
import {
  validateChildPayload,
  validateFollowupPayload,
  validateRegistrationInput,
  validateTriagePayload,
} from '../src/services/validation.ts';
import {
  hashPassword,
  revokeAuthToken,
  signAuthToken,
  verifyAuthToken,
  verifyPassword,
} from './auth.ts';
import type { AppDatabase } from './db.ts';

type AuthedRequest = Request & {
  authUser?: AuthUser;
  tokenMeta?: { jti: string; exp: number };
};

export function createApiRouter(db: AppDatabase) {
  const router = express.Router();
  router.use(express.json({ limit: '256kb' }));

  const requireAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Autenticação necessária.' });
      return;
    }
    const token = header.slice('Bearer '.length).trim();
    const payload = verifyAuthToken(token);
    if (!payload) {
      res.status(401).json({ error: 'Sessão inválida ou expirada.' });
      return;
    }
    const dbUser = db.findUserById(payload.id);
    if (!dbUser) {
      res.status(401).json({ error: 'Usuário não encontrado.' });
      return;
    }
    req.authUser = dbUser;
    req.tokenMeta = { jti: payload.jti, exp: payload.exp };
    next();
  };

  router.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  router.get('/auth/status', (_req, res) => {
    res.json({ hasUsers: db.countUsers() > 0 });
  });

  router.post('/auth/bootstrap', (req, res) => {
    const parsed = validateRegistrationInput(req.body ?? {});
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const passwordHash = hashPassword(parsed.data.password);
    const created = db.createFirstUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      unit: parsed.data.unit,
      role: 'Profissional',
    });
    if (!created) {
      res.status(409).json({ error: 'O acesso inicial já foi configurado. Faça login.' });
      return;
    }
    const token = signAuthToken(created);
    res.status(201).json({ token, user: created });
  });

  router.post('/auth/register', (req, res) => {
    const parsed = validateRegistrationInput(req.body ?? {});
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    if (db.findUserByEmail(parsed.data.email)) {
      res.status(409).json({ error: 'Já existe uma conta cadastrada com este e-mail.' });
      return;
    }
    const created = db.createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      unit: parsed.data.unit,
      role: 'Profissional',
    });
    const token = signAuthToken(created);
    res.status(201).json({ token, user: created });
  });

  router.post('/auth/login', (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    if (!email || !password) {
      res.status(400).json({ error: 'Informe e-mail e senha.' });
      return;
    }
    const existing = db.findUserByEmail(email);
    if (!existing || !verifyPassword(password, existing.passwordHash)) {
      res.status(401).json({ error: 'E-mail ou senha inválidos.' });
      return;
    }
    const user: AuthUser = {
      id: existing.id,
      name: existing.name,
      email: existing.email,
      unit: existing.unit,
      role: existing.role,
    };
    const token = signAuthToken(user);
    res.json({ token, user });
  });

  router.get('/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: req.authUser });
  });

  router.post('/auth/change-password', requireAuth, (req: AuthedRequest, res) => {
    const currentPassword = String(req.body?.currentPassword ?? '');
    const newPassword = String(req.body?.newPassword ?? '');
    if (!currentPassword || newPassword.length < 8) {
      res.status(400).json({
        error: 'Informe a senha atual e uma nova senha com pelo menos 8 caracteres.',
      });
      return;
    }
    const existing = db.findUserWithHashById(req.authUser!.id);
    if (!existing || !verifyPassword(currentPassword, existing.passwordHash)) {
      res.status(401).json({ error: 'A senha atual está incorreta.' });
      return;
    }
    db.updateUserPassword(existing.id, hashPassword(newPassword));
    res.json({ ok: true });
  });

  router.post('/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    if (req.tokenMeta) {
      revokeAuthToken(req.tokenMeta.jti, req.tokenMeta.exp);
    }
    res.json({ ok: true });
  });

  router.get('/store', requireAuth, (_req, res) => {
    res.json(db.getStore());
  });

  router.post('/children', requireAuth, (req: AuthedRequest, res) => {
    const parsed = validateChildPayload(req.body ?? {});
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const child = db.createChild(parsed.data, req.authUser!.id);
    res.status(201).json({ child });
  });

  router.put('/children/:id', requireAuth, (req: AuthedRequest, res) => {
    const childId = String(req.params.id ?? '').trim();
    const existing = db.findChildById(childId);
    if (!existing) {
      res.status(404).json({ error: 'Criança não encontrada.' });
      return;
    }
    const parsed = validateChildPayload(req.body ?? {});
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const { id: _ignored, ...fields } = parsed.data;
    const child = db.updateChild(childId, fields);
    if (!child) {
      res.status(404).json({ error: 'Criança não encontrada.' });
      return;
    }
    res.json({ child });
  });

  router.post('/triages', requireAuth, (req: AuthedRequest, res) => {
    const childId = String(req.body?.childId ?? '').trim();
    const child = db.findChildById(childId);
    if (!child) {
      res.status(404).json({ error: 'Criança vinculada não encontrada.' });
      return;
    }
    const parsed = validateTriagePayload(req.body ?? {}, child.birth);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    // RF04: Novas triagens permanecem pendentes ate validacao de instrumento clinico.
    const triage = db.createTriage(
      {
        ...parsed.data,
        risk: 'Pendente',
        professional: req.authUser!.name,
        simulated: true,
      },
      req.authUser!.id,
    );
    res.status(201).json({ triage });
  });

  router.post('/followups', requireAuth, (req: AuthedRequest, res) => {
    const parsed = validateFollowupPayload(req.body ?? {});
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const child = db.findChildById(parsed.data.childId);
    if (!child) {
      res.status(404).json({ error: 'Criança vinculada não encontrada.' });
      return;
    }

    let resolvedTriageId: string | undefined;
    if (parsed.data.triageId) {
      const triage = db.findTriageById(parsed.data.triageId);
      if (!triage || triage.childId !== child.id) {
        res.status(400).json({ error: 'Triagem informada não pertence à criança selecionada.' });
        return;
      }
      resolvedTriageId = triage.id;
    } else {
      resolvedTriageId = db.findLatestTriageForChild(child.id)?.id;
    }

    const followup = db.createFollowup(
      {
        ...parsed.data,
        triageId: resolvedTriageId,
      },
      req.authUser!.id,
    );
    res.status(201).json({ followup });
  });

  router.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint não encontrado.' });
  });

  router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[API Error]', err);
    res.status(500).json({ error: 'Erro interno ao processar a solicitação.' });
  });

  return router;
}
