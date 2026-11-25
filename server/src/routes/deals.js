import Deal from '../models/Deal.js';
import Property from '../models/Property.js';
import Client from '../models/Client.js';
import { crudRouter } from './crud.js';

export default crudRouter(Deal, {
  refs: { property: Property, client: Client },
  populate: [
    { path: 'property', select: 'title price listingType' },
    { path: 'client', select: 'name phone' },
  ],
  buildFilter: (q) => (q.stage ? { stage: q.stage } : {}),
});
