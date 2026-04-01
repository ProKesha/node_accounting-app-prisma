'use strict';

const { createServer } = require('./createServer');
const prisma = require('./prisma');

const PORT = Number(process.env.PORT) || 3000;
const server = createServer().listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server is running on port ${PORT}`);
});

async function shutdown() {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
