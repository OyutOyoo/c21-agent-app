import Showing from '../models/Showing.js';
import Property from '../models/Property.js';
import Client from '../models/Client.js';
import { crudRouter } from './crud.js';

export default crudRouter(Showing, {
  sort: 'scheduledAt',
  refs: { property: Property, client: Client },
  populate: [
    { path: 'property', select: 'title address price' },
    { path: 'client', select: 'name phone' },
  ],
  buildFilter: (q) => {
    const f = {};
    if (q.status) f.status = q.status;
    if (q.from || q.to) {
      f.scheduledAt = {};
      if (q.from) f.scheduledAt.$gte = new Date(q.from);
      if (q.to) f.scheduledAt.$lte = new Date(q.to);
    }
    return f;
  },
});
