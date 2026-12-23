import { Router } from 'express';
import type { Pool } from 'pg';
import { withTransaction } from '../db/transaction.js';
import { isFlagActive } from './evaluate.js';
import { createFlag, listChanges, listFlags, updateFlag } from './repository.js';
import { evaluateQuerySchema, flagPatchSchema, newFlagSchema, toFlagPatch } from './schemas.js';
import { requireAdmin } from '../auth/middleware.js';
import { forbiddenFields } from '../auth/permissions.js';

// Se uma rota lançar um erro, o Express 5 o entrega ao errorHandler: não precisa de try/catch.
export function flagRoutes(pool: Pool): Router {
  const router = Router();

  router.get('/flags', async (_req, res) => {
    const flags = await listFlags(pool);
    res.json(flags);
  });

  router.post('/flags', requireAdmin, async (req, res) => {
    const newFlagBody = newFlagSchema.parse(req.body);

    const createdFlag = await withTransaction(pool, (client) =>
      createFlag(client, newFlagBody, res.locals.role),
    );

    res.status(201).json(createdFlag);
  });

  router.patch('/flags/:key', async (req, res) => {
    const body = flagPatchSchema.parse(req.body);
    const patch = toFlagPatch(body);

    const forbidden = forbiddenFields(res.locals.role, Object.keys(body));

    if (forbidden.length !== 0) {
      res
        .status(403)
        .json({ error: 'Sem permissão para alterar estes campos.', fields: forbidden });
      return;
    }

    const updatedFlag = await withTransaction(pool, (client) =>
      updateFlag(client, req.params.key, patch, res.locals.role),
    );

    if (updatedFlag === null) {
      res.status(404).json({ error: 'Flag não encontrada.' });
      return;
    }

    res.json(updatedFlag);
  });

  router.get('/flags/:key/changes', async (req, res) => {
    const changes = await listChanges(pool, req.params.key);
    if (changes.length === 0) {
      res.status(404).json({ error: 'Flag não encontrada.' });
      return;
    }

    res.json(changes);
  });

  router.get('/evaluate', async (req, res) => {
    const { userId } = evaluateQuerySchema.parse(req.query);

    const flags = await listFlags(pool);

    const flagResults: Record<string, boolean> = {};

    const now = new Date();

    for (const flag of flags) {
      flagResults[flag.key] = isFlagActive(flag, userId, now);
    }

    res.json({ flags: flagResults });
  });

  return router;
}
