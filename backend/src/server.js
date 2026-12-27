import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import logger from './logger.js';

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;
const { JWT_SECRET, PORT = 5000 } = process.env;

try {
  if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env');
  await mongoose.connect(MONGO_URI);
  app.listen(PORT, () => logger.info({ PORT }, 'server started'));
} catch (err) {
  logger.fatal({ err }, 'startup failed');
  process.exit(1);
}
