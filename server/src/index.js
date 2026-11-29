import 'dotenv/config';
import { createApp } from './app.js';
import { prisma } from './db/prisma.js';

const PORT = Number(process.env.PORT) || 4000;

async function startServer() {
  const { app, apolloServer } = await createApp();

  const httpServer = app.listen(PORT, () => {
    console.log(`ReleaseCheck API ready at http://localhost:${PORT}/graphql`);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    httpServer.close(async () => {
      await apolloServer.stop();
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch(async (error) => {
  console.error('Failed to start ReleaseCheck API:', error);
  await prisma.$disconnect();
  process.exit(1);
});
