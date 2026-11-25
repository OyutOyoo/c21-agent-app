import { Router } from 'express';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/error.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

// Bootstrap: the very first account becomes admin. After that, admins create agents via /api/users.
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    if ((await User.estimatedDocumentCount()) > 0) {
      return res.status(403).json({ error: 'Burtgel haalttai. Admin-aar agent nemuulne uu.' });
    }
    const { name, email, password, phone } = req.body;
    const user = await User.create({ name, email, password, phone, role: 'admin' });
    res.status(201).json({ token: signToken(user), user });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email bolon nuuts ug shaardlagatai' });
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user || !user.active || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Email esvel nuuts ug buruu' });
    }
    res.json({ token: signToken(user), user });
  })
);

router.get('/me', requireAuth, (req, res) => res.json(req.user));

router.patch(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('+password');
    for (const k of ['name', 'phone', 'office', 'licenseNo']) if (req.body[k] !== undefined) user[k] = req.body[k];
    if (req.body.newPassword) {
      if (!(await user.comparePassword(req.body.currentPassword || ''))) {
        return res.status(400).json({ error: 'Odoogiin nuuts ug buruu' });
      }
      user.password = req.body.newPassword;
    }
    await user.save();
    res.json(user);
  })
);

export default router;
