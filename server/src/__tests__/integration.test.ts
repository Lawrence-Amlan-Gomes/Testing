import request from 'supertest';
import app from '../app';

describe('GET /api/greet', () => {
  it('returns default greeting when no name param', async () => {
    const res = await request(app).get('/api/greet');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Hello! Welcome to the app.' });
  });

  it('returns named greeting when name param provided', async () => {
    const res = await request(app).get('/api/greet?name=Lawrence');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Hello, Lawrence! Welcome to the app.' });
  });

  it('returns default greeting when name param is empty string', async () => {
    const res = await request(app).get('/api/greet?name=');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Hello! Welcome to the app.' });
  });

  it('trims whitespace from name param', async () => {
    const res = await request(app).get('/api/greet?name=%20Lawrence%20');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Hello, Lawrence! Welcome to the app.' });
  });

  it('returns JSON content-type', async () => {
    const res = await request(app).get('/api/greet');

    expect(res.headers['content-type']).toMatch(/application\/json/);
  });
});
