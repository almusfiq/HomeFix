import type { Request, Response } from 'express';
import { app, ensureDbReady } from '../server/index';

function normalizeApiUrl(req: Request): void {
  const rawUrl = req.url || '/api';
  const parsed = new URL(rawUrl, 'http://localhost');
  const vpath = parsed.searchParams.get('__vpath');

  if (vpath !== null) {
    parsed.searchParams.delete('__vpath');
    const qs = parsed.searchParams.toString();
    const cleanedPath = vpath.replace(/^\/+/, '');
    req.url = `/api/${cleanedPath}${qs ? `?${qs}` : ''}`;
    return;
  }

  if (!parsed.pathname.startsWith('/api')) {
    const qs = parsed.searchParams.toString();
    req.url = `/api${parsed.pathname.startsWith('/') ? '' : '/'}${parsed.pathname}${qs ? `?${qs}` : ''}`;
  }
}

export async function handleVercelApi(req: Request, res: Response): Promise<void> {
  normalizeApiUrl(req);

  try {
    await ensureDbReady();
  } catch (err: any) {
    const message =
      err?.message || 'Database connection failed. Check MONGODB_URI and MongoDB Atlas Network Access.';
    console.error('Vercel API DB error:', err);

    if (req.url?.startsWith('/api/health')) {
      res.status(200).json({ ok: false, dbState: 'disconnected', error: message });
      return;
    }

    res.status(500).json({ error: message });
    return;
  }

  await new Promise<void>((resolve) => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    res.once('finish', done);
    res.once('close', done);
    app(req, res, () => {
      if (!res.headersSent) {
        res.status(404).json({ error: `API route not found: ${req.method} ${req.url}` });
      }
      done();
    });
  });
}
