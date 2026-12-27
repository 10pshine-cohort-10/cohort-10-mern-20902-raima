import { expect } from 'chai';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import * as service from '../src/services.js';
import { User, Note } from '../src/models.js';

process.env.JWT_SECRET = 'test-only-secret';
let db;

before(async () => {
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
  await User.init();
});
after(async () => {
  await mongoose.disconnect();
  await db.stop();
});
beforeEach(() => Promise.all([User.deleteMany(), Note.deleteMany()]));

async function agentFor(email) {
  const agent = request.agent(app);
  await agent.post('/api/auth/signup').send({ name: 'Test', email, password: 'password123' }).expect(201);
  return agent;
}

describe('API', () => {
  it('blocks requests without a login', () => request(app).get('/api/notes').expect(401));

  it('creates, updates and deletes a note', async () => {
    const a = await agentFor('a@test.com');
    const { body } = await a.post('/api/notes').send({ title: 'One', content: '<p>Hi</p><script>x()</script>' }).expect(201);
    expect(body.content).to.equal('<p>Hi</p>');
    await a.put(`/api/notes/${body._id}`).send({ title: 'Two' }).expect(200);
    await a.delete(`/api/notes/${body._id}`).expect(204);
  });

  it('hides notes from other users', async () => {
    const a = await agentFor('a@test.com');
    const b = await agentFor('b@test.com');
    const { body } = await a.post('/api/notes').send({ title: 'Private' });
    await b.get(`/api/notes/${body._id}`).expect(404);
    await b.delete(`/api/notes/${body._id}`).expect(404);
  });
});

describe('services', () => {
  it('rejects a wrong password', async () => {
    await service.signup({ name: 'A', email: 'a@test.com', password: 'password123' });
    const error = await service.login({ email: 'a@test.com', password: 'wrong' }).catch((e) => e);
    expect(error.status).to.equal(401);
  });
});
