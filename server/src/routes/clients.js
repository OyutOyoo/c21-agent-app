import Client from '../models/Client.js';
import { crudRouter, escapeRegex } from './crud.js';
import { asyncHandler } from '../middleware/error.js';
import { scopeFilter } from '../middleware/auth.js';

const router = crudRouter(Client, {
  buildFilter: (q) => {
    const f = {};
    if (q.status) f.status = q.status;
    if (q.type) f.type = q.type;
    if (q.q) {
      const rx = { $regex: escapeRegex(q.q), $options: 'i' };
      f.$or = [{ name: rx }, { phone: rx }, { email: rx }];
    }
    return f;
  },
});

router.post(
  '/:id/notes',
  asyncHandler(async (req, res) => {
    if (!req.body.text) return res.status(400).json({ error: 'Temdeglel hooson baina' });
    const client = await Client.findOne({ _id: req.params.id, ...scopeFilter(req) });
    if (!client) return res.status(404).json({ error: 'Oldsongui' });
    client.notes.push({ text: req.body.text, author: req.user._id });
    await client.save();
    res.status(201).json(client);
  })
);

export default router;
