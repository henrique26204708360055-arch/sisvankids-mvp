import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createDatabase } from './server/db.ts';
import { createApiRouter } from './server/routes.ts';

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const host = '0.0.0.0';
  const db = createDatabase();

  const app = express();
  app.disable('x-powered-by');
  app.use('/api', createApiRouter(db));

  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event === 'start' && fs.existsSync(distIndex));

  if (isProduction) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(distIndex);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const disableClientHmrSocket = {
      name: 'disable-client-hmr-socket',
      enforce: 'post' as const,
      transform(code: string, id: string) {
        if (id.includes('vite/dist/client/client.mjs')) {
          return {
            code: code.replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR WebSocket disabled in preview proxy */',
            ),
            map: null,
          };
        }
        return null;
      },
    };
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      plugins: [disableClientHmrSocket],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(port, host, () => {
    console.log(`SISVANKids server running at http://${host}:${port}`);
  });

  const shutdown = () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start SISVANKids server:', err);
  process.exit(1);
});
