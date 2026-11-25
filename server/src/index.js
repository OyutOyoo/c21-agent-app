import { config } from './config.js';
import { connectDB } from './db.js';
import { createApp } from './app.js';

await connectDB(config.mongoUri);
console.log('MongoDB connected');
createApp().listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));
