import { Router } from 'express';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/error.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  requireRole('manager', 'admin'),
  asyncHandler(async (_req, res) => res.json(await User.find().sort('name')))
);

router.post(
  '/',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { name, email, password, phone, role, office, licenseNo } = req.body;
    const user = await User.create({ name, email, password, phone, role, office, licenseNo });
    res.status(201).json(user);
  })
);

router.patch(
  '/:id',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Oldsongui' });
    for (const k of ['name', 'phone', 'role', 'office', 'licenseNo', 'active', 'password']) {
      if (req.body[k] !== undefined) user[k] = req.body[k];
    }
    await user.save();
    res.json(user);
  })
);

export default router;
