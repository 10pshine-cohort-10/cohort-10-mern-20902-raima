import bcrypt from 'bcryptjs';
import sanitizeHtml from 'sanitize-html';
import { User, Note } from './models.js';
import { HttpError } from './errors.js';

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

export async function signup({ name, email, password } = {}) {
  if (![name, email, password].every((v) => typeof v === 'string') || password.length < 8) {
    throw new HttpError(400, 'Name, email and a password of at least 8 characters are required');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return publicUser(await User.create({ name, email, passwordHash }));
}

export async function login({ email, password } = {}) {
  const valid = typeof email === 'string' && typeof password === 'string';
  const user = valid && await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Incorrect email or password');
  }
  return publicUser(user);
}

export async function getUser(id) {
  const user = await User.findById(id);
  if (!user) throw new HttpError(401, 'Please log in');
  return publicUser(user);
}

function clean({ title, content = '' } = {}) {
  if (typeof title !== 'string' || !title.trim() || typeof content !== 'string') {
    throw new HttpError(400, 'A title is required');
  }
  return { title, content: sanitizeHtml(content) };
}

const found = (note) => {
  if (!note) throw new HttpError(404, 'Note not found');
  return note;
};

export const notes = {
  list: (userId) => Note.find({ userId }).sort({ updatedAt: -1 }),
  get: async (userId, _id) => found(await Note.findOne({ _id, userId })),
  create: (userId, body) => Note.create({ ...clean(body), userId }),
  update: async (userId, _id, body) =>
    found(await Note.findOneAndUpdate({ _id, userId }, clean(body), { returnDocument: 'after', runValidators: true })),
  remove: async (userId, _id) => found(await Note.findOneAndDelete({ _id, userId })),
};
