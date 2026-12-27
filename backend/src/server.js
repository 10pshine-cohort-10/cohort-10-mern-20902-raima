import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import logger from './logger.js';
import { checkConfig } from './config.js';

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;
const { JWT_SECRET, PORT = 5000 } = process.env;

try {
  checkConfig({ MONGO_URI, JWT_SECRET });
  await mongoose.connect(MONGO_URI);
  app.listen(PORT, () => logger.info({ PORT }, 'server started'));
} catch (err) {
  const reason = String(err.message).replace(/mongodb(\+srv)?:\/\/\S+/g, '[connection string]');
  logger.fatal({ name: err.name, reason }, 'startup failed');
  process.exit(1);
}
