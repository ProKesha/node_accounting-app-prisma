require('dotenv').config({ quiet: true });

const prisma = require('./prisma');

async function main() {
  const user = await prisma.user.create({
    data: {
      name: 'Dmytro',
    },
  });

  const users = await prisma.user.findMany();

  process.stdout.write(`${JSON.stringify({ user, users }, null, 2)}\n`);
}

main()
  .catch((error) => {
    process.stderr.write(`${error.stack}\n`);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
