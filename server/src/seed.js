import { config } from './config.js';
import { connectDB } from './db.js';
import mongoose from 'mongoose';
import User from './models/User.js';
import Property from './models/Property.js';
import Client from './models/Client.js';
import Showing from './models/Showing.js';
import Deal from './models/Deal.js';

await connectDB(config.mongoUri);
await Promise.all([User, Property, Client, Showing, Deal].map((M) => M.deleteMany({})));

const admin = await User.create({ name: 'Admin', email: 'admin@c21.mn', password: 'admin123', role: 'admin' });
const agent = await User.create({
  name: 'Bat-Erdene', email: 'agent@c21.mn', password: 'agent123', phone: '99112233', role: 'agent', office: 'Central',
});

const props = await Property.insertMany([
  { title: '3 öröö bair, Zaisan', price: 450_000_000, area: 98, rooms: 3, floor: 7, totalFloors: 16,
    address: { district: 'Khan-Uul', khoroo: '11' }, agent: agent._id },
  { title: '2 öröö bair, 13-r horoolol', price: 210_000_000, area: 56, rooms: 2, floor: 3, totalFloors: 9,
    address: { district: 'Bayanzurkh' }, agent: agent._id },
  { title: 'Ofis türeesend', listingType: 'rent', propertyType: 'office', price: 3_500_000, area: 120,
    address: { district: 'Sükhbaatar' }, agent: agent._id },
]);

const clients = await Client.insertMany([
  { name: 'Saraa', phone: '88001122', type: 'buyer', status: 'qualified', budgetMax: 500_000_000, agent: agent._id },
  { name: 'Tömör', phone: '95004455', type: 'tenant', status: 'new', source: 'facebook', agent: agent._id },
]);

await Showing.create({
  property: props[0]._id, client: clients[0]._id, agent: agent._id,
  scheduledAt: new Date(Date.now() + 2 * 864e5),
});
await Deal.create({ property: props[0]._id, client: clients[0]._id, agent: agent._id, amount: 440_000_000, stage: 'negotiation' });

console.log('Seeded. Logins: admin@c21.mn / admin123, agent@c21.mn / agent123', admin.id);
await mongoose.disconnect();
