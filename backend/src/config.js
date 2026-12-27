export function checkConfig({ MONGO_URI, JWT_SECRET } = {}) {
  if (!MONGO_URI) throw new Error('Set MONGO_URI in backend/.env');
  if (!JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET.startsWith('replace-')) {
    throw new Error('Set JWT_SECRET in backend/.env to a random string of at least 32 characters');
  }
}
