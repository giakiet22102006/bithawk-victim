import express, { Router } from 'express';
import path from 'node:path';

/** Serves the built frontend, so one address carries both the site and its API. */
export function serveWeb(dir: string) {
  const router = Router();

  /* Files under assets/ carry a hash in their name, so a browser may keep them for good. A missing one stays a 404:
     answering with the page would hand HTML to a browser expecting a script. */
  router.use('/assets', express.static(path.join(dir, 'assets'), { immutable: true, maxAge: '1y' }));
  router.use('/assets', (_req, res) => void res.status(404).end());

  /* Link previews and the sites that check them show this picture from their own pages. */
  router.get('/og.jpg', (_req, res, next) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  });
  router.use(express.static(dir));

  /* Every other address is a page of the app, which does its own routing in the browser. */
  router.get('/{*page}', (_req, res) => res.sendFile(path.join(dir, 'index.html')));

  return router;
}
