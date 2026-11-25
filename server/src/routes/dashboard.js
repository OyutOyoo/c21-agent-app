import { Router } from 'express';
import Property from '../models/Property.js';
import Client from '../models/Client.js';
import Showing from '../models/Showing.js';
import Deal from '../models/Deal.js';
import { asyncHandler } from '../middleware/error.js';
import { scopeFilter } from '../middleware/auth.js';

const router = Router();

const countBy = async (Model, match, field) => {
  const rows = await Model.aggregate([{ $match: match }, { $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  return Object.fromEntries(rows.map((r) => [r._id, r.count]));
};

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const scope = scopeFilter(req);
    const now = new Date();
    const in7 = new Date(now.getTime() + 7 * 864e5);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [propertiesByStatus, clientsByStatus, dealsByStage, upcomingShowings, wonThisMonth] = await Promise.all([
      countBy(Property, scope, 'status'),
      countBy(Client, scope, 'status'),
      countBy(Deal, scope, 'stage'),
      Showing.find({ ...scope, status: 'scheduled', scheduledAt: { $gte: now, $lte: in7 } })
        .sort('scheduledAt')
        .limit(10)
        .populate('property', 'title')
        .populate('client', 'name phone'),
      Deal.aggregate([
        { $match: { ...scope, stage: 'closed_won', closedAt: { $gte: monthStart } } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            volume: { $sum: '$amount' },
            commission: { $sum: { $divide: [{ $multiply: ['$amount', '$commissionRate'] }, 100] } },
          },
        },
      ]),
    ]);

    const m = wonThisMonth[0] || { count: 0, volume: 0, commission: 0 };
    res.json({
      propertiesByStatus,
      clientsByStatus,
      dealsByStage,
      upcomingShowings,
      thisMonth: { dealsWon: m.count, volume: m.volume, commission: Math.round(m.commission) },
    });
  })
);

export default router;
