import { Router } from 'express';
import { asyncHandler } from '../middleware/error.js';
import { scopeFilter } from '../middleware/auth.js';

/**
 * Generic CRUD router scoped by agent ownership.
 * - buildFilter(query) -> extra Mongo filter from query string
 * - populate: populate spec for list/get
 * - refs: { field: Model } referenced docs that must belong to the same agent
 */
export function crudRouter(Model, { buildFilter = () => ({}), populate = '', sort = '-createdAt', refs = {} } = {}) {
  const router = Router();

  const resolveAgent = (req) =>
    req.user.role !== 'agent' && req.body.agent ? req.body.agent : req.user._id;

  async function checkRefs(req, body) {
    for (const [field, RefModel] of Object.entries(refs)) {
      if (body[field] === undefined) continue;
      const ref = await RefModel.findOne({ _id: body[field], ...scopeFilter(req) }).select('_id');
      if (!ref) {
        const err = new Error(`${field} oldsongui`);
        err.status = 400;
        throw err;
      }
    }
  }

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
      const filter = { ...buildFilter(req.query), ...scopeFilter(req) };
      const [items, total] = await Promise.all([
        Model.find(filter).sort(req.query.sort || sort).skip((page - 1) * limit).limit(limit).populate(populate),
        Model.countDocuments(filter),
      ]);
      res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
    })
  );

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const doc = await Model.findOne({ _id: req.params.id, ...scopeFilter(req) }).populate(populate);
      if (!doc) return res.status(404).json({ error: 'Oldsongui' });
      res.json(doc);
    })
  );

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const body = { ...req.body, agent: resolveAgent(req) };
      await checkRefs(req, body);
      const doc = await Model.create(body);
      res.status(201).json(await doc.populate(populate));
    })
  );

  router.patch(
    '/:id',
    asyncHandler(async (req, res) => {
      const doc = await Model.findOne({ _id: req.params.id, ...scopeFilter(req) });
      if (!doc) return res.status(404).json({ error: 'Oldsongui' });
      const body = { ...req.body };
      delete body._id;
      if (req.user.role === 'agent') delete body.agent;
      await checkRefs(req, body);
      doc.set(body);
      await doc.save();
      res.json(await doc.populate(populate));
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const doc = await Model.findOneAndDelete({ _id: req.params.id, ...scopeFilter(req) });
      if (!doc) return res.status(404).json({ error: 'Oldsongui' });
      res.status(204).end();
    })
  );

  return router;
}

export const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
