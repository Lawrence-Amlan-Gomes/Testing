import { Request, Response } from 'express';
import { greetHandler } from '../routes/greet';

const mockRes = (): Response => {
  const res = {} as Response;
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('greetHandler', () => {
  it('returns default greeting when no name param', () => {
    const req = { query: {} } as Request;
    const res = mockRes();

    greetHandler(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'Hello! Welcome to the app.' });
  });

  it('returns named greeting when name param provided', () => {
    const req = { query: { name: 'Lawrence' } } as unknown as Request;
    const res = mockRes();

    greetHandler(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'Hello, Lawrence! Welcome to the app.' });
  });

  it('returns default greeting when name param is empty string', () => {
    const req = { query: { name: '' } } as unknown as Request;
    const res = mockRes();

    greetHandler(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'Hello! Welcome to the app.' });
  });

  it('trims whitespace from name param', () => {
    const req = { query: { name: '  Lawrence  ' } } as unknown as Request;
    const res = mockRes();

    greetHandler(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'Hello, Lawrence! Welcome to the app.' });
  });
});
