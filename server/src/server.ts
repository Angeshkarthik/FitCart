import type { Server } from 'node:http';
import { loadEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';

async function startServer(): Promise<void> {
  const env = loadEnv();

  await connectDatabase(env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const app = createApp(env.CLIENT_URL);

  const server: Server = app.listen(env.PORT, () => {
    console.log(`FitCart API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      try {
        await disconnectDatabase();
        console.log('MongoDB connection closed.');
        process.exit(0);
      } catch (err) {
        console.error(
          'Error during shutdown:',
          err instanceof Error ? err.message : 'Unknown error',
        );
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error(
    'Failed to start FitCart API:',
    err instanceof Error ? err.message : 'Unknown error',
  );
  process.exit(1);
});
