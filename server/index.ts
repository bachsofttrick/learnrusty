import { createApp } from './app.js';

const isProduction = process.env.NODE_ENV === 'production';
const { server, vite } = await createApp({ vite: !isProduction });
const port = Number(process.env.PORT ?? 8100);
server.listen(port, '0.0.0.0', () => {
  console.log(`LearnRusty listening on http://0.0.0.0:${port}`);
});

const shutdown = async () => {
  server.close();
  await vite?.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
