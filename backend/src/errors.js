import logger from './logger.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.type === 'entity.parse.failed' ? 'Invalid JSON' : err.message;
  if (err.name === 'ValidationError') status = 400;
  if (err.name === 'CastError') [status, message] = [404, 'Note not found'];
  if (err.code === 11000) [status, message] = [409, 'Email is already registered'];
  if (status >= 500) message = 'Something went wrong. Please try again.';
  // Never log the error object: parser and database errors can carry request data.
  const details = { name: err.name, type: err.type, code: err.code, status, method: req.method, path: req.path };
  if (status >= 500) details.stack = String(err.stack).split('\n').filter((l) => l.trim().startsWith('at ')).join('\n');
  logger[status >= 500 ? 'error' : 'warn'](details, 'request failed');
  if (res.headersSent) return next(err);
  res.status(status).json({ message });
}
