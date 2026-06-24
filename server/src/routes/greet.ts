import { Request, Response } from 'express';
import { formatGreeting } from '../utils';

export function greetHandler(req: Request, res: Response): void {
  const name = req.query.name as string | undefined;
  res.json({ message: formatGreeting(name) });
}
