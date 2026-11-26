import mongoose from 'mongoose';
import { config } from './config.js';

const mask = (uri) => uri.replace(/\/\/([^:/@]+):[^@]*@/, '//$1:****@');

export async function connectDB(uri) {
  mongoose.set('strictQuery', true);
  console.log(`.env: ${config.envFile || 'OLDSONGUI (server/.env fail alga)'}`);
  console.log(`MongoDB: ${mask(uri)}`);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  } catch (err) {
    console.error(`\nMongoDB-d holbogdoj chadsangui: ${err.message}`);
    if (uri.includes('127.0.0.1') || uri.includes('localhost')) {
      console.error('-> Local MongoDB asaagui baina. Atlas ashiglaj baigaa bol server/.env dotor MONGODB_URI=mongodb+srv://... gej tavina uu.');
    } else {
      console.error('-> Atlas: username/password, Network Access (0.0.0.0/0) zovshoorol zov esehiig shalgana uu.');
    }
    process.exit(1);
  }
  return mongoose.connection;
}
