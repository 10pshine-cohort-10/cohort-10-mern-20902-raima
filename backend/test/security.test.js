import { expect } from 'chai';
import request from 'supertest';
import app from '../src/app.js';
import logger from '../src/logger.js';
import { checkConfig } from '../src/config.js';

describe('security', () => {
  it('keeps passwords out of parser error logs', async () => {
    const calls = [];
    const original = logger.warn;
    logger.warn = (...args) => calls.push(args);
    try {
      await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"password":"hunter2secret",}').expect(400);
    } finally {
      logger.warn = original;
    }
    expect(calls).to.have.length(1);
    expect(JSON.stringify(calls)).not.to.include('hunter2secret');
  });

  it('rejects a weak JWT secret', () => {
    expect(() => checkConfig({ MONGO_URI: 'mongodb://x', JWT_SECRET: 'short' })).to.throw('32 characters');
  });

  it('returns JSON when rate limited', async () => {
    let res;
    for (let i = 0; i < 51; i += 1) res = await request(app).post('/api/auth/login').send({});
    expect(res.status).to.equal(429);
    expect(res.body.message).to.include('Too many attempts');
  });
});
