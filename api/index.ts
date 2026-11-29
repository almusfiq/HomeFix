import type { Request, Response } from 'express';
import { handleVercelApi } from './_handler';

export default async function handler(req: Request, res: Response) {
  return handleVercelApi(req, res);
}
