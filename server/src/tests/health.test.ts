import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { disconnectDatabase } from '../config/db.js';

const app = createApp('http://localhost:5173');

describe('GET /api/health when disconnected', () => {
  it('returns 503 when MongoDB is disconnected', async () => {
    await disconnectDatabase();
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.database).toBe('disconnected');
  });
});
