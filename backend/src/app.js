import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import pinoHttp from 'pino-http';
import rateLimit from 'express-rate-limit';
import logger from './logger.js';
import * as service from './services.js';
import { HttpError, errorHandler } from './errors.js';

const app = express();
app.disable('x-powered-by');
app.use(pinoHttp({ logger, redact: ['req.headers.cookie', 'req.headers.authorization', 'res.headers["set-cookie"]'] }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

const cookie = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' };
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: { message: 'Too many attempts. Please try again in 15 minutes.' } });

function startSession(res, user, status) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  logger.info({ userId: user.id }, 'user authenticated');
  res.cookie('token', token, { ...cookie, maxAge: 86400000 }).status(status).json(user);
}

function auth(req, res, next) {
  try {
    req.userId = jwt.verify(req.cookies.token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).sub;
  } catch {
    throw new HttpError(401, 'Please log in');
  }
  next();
}

app.post('/api/auth/signup', limiter, async (req, res) => startSession(res, await service.signup(req.body), 201));
app.post('/api/auth/login', limiter, async (req, res) => startSession(res, await service.login(req.body), 200));
app.post('/api/auth/logout', (req, res) => res.clearCookie('token', cookie).status(204).end());
app.get('/api/auth/me', auth, async (req, res) => res.json(await service.getUser(req.userId)));

const activity = (req, noteId, action) => logger.info({ userId: req.userId, noteId }, action);

app.get('/api/notes', auth, async (req, res) => res.json(await service.notes.list(req.userId)));
app.get('/api/notes/:id', auth, async (req, res) => res.json(await service.notes.get(req.userId, req.params.id)));
app.post('/api/notes', auth, async (req, res) => {
  const note = await service.notes.create(req.userId, req.body);
  activity(req, note.id, 'note created');
  res.status(201).json(note);
});
app.put('/api/notes/:id', auth, async (req, res) => {
  const note = await service.notes.update(req.userId, req.params.id, req.body);
  activity(req, note.id, 'note updated');
  res.json(note);
});
app.delete('/api/notes/:id', auth, async (req, res) => {
  await service.notes.remove(req.userId, req.params.id);
  activity(req, req.params.id, 'note deleted');
  res.status(204).end();
});

app.use(errorHandler);
export default app;
