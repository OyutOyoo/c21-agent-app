import Property from '../models/Property.js';
import { crudRouter, escapeRegex } from './crud.js';

export default crudRouter(Property, {
  populate: { path: 'agent', select: 'name phone email' },
  buildFilter: (q) => {
    const f = {};
    if (q.status) f.status = q.status;
    if (q.listingType) f.listingType = q.listingType;
    if (q.propertyType) f.propertyType = q.propertyType;
    if (q.district) f['address.district'] = q.district;
    if (q.minPrice || q.maxPrice) {
      f.price = {};
      if (q.minPrice) f.price.$gte = Number(q.minPrice);
      if (q.maxPrice) f.price.$lte = Number(q.maxPrice);
    }
    if (q.rooms) f.rooms = Number(q.rooms);
    if (q.q) f.title = { $regex: escapeRegex(q.q), $options: 'i' };
    return f;
  },
});
