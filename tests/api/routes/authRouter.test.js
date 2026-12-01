import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Stub the model so this route test does not need a running database.
vi.mock('../../../api/services/authService.js', () => ({
        createUser: vi.fn()
    })
);

import { createUser } from '../../../api/services/authService.js';
import authRouter from '../../../api/routes/authRouter.js';
import errorHandler from '../../../api/middleware/errorHandler.js';

// Mount the real router on a small Express app for Supertest.
const app = express();
app.use(express.json());
app.use('/api/auth', authRouter);
app.use(errorHandler);

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('Luo uuden käyttäjän', async () => {
    createUser.mockResolvedValue({ id: 1, username: 'testaaja', email: 'testaaja@test.fi'});
    const response = await request(app)
    .post('/api/auth/register')
    .send({ username: 'testaaja', email: 'testi@test.fi', password: 'Salasana123!'})
    .expect(201)
    .expect('Content-Type', /json/);
    
    expect(response.body).toEqual({ message: 'Käyttäjä luotu', user: { id: 1, username: 'testaaja', email: 'testaaja@test.fi'}});
  });

  it('Palauttaa validointivirheen', async () => {
    createUser.mockRejectedValue({ message: 'Sähköpostiosoite on jo käytössä', status: 409});
    const response = await request(app)
    .post('/api/auth/register')
    .send({ username: 'testaaja', email: 'testi@test.fi', password: 'Salasana123!'});
    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: { message: 'Sähköpostiosoite on jo käytössä', status: 409}});
  });
});