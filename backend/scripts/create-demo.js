/**
 * Creates (or resets) the read-only demo login that portfolio visitors use:
 *   email:    demo@example.com
 *   password: demo12345
 * The DEMO role can view every page and chart but cannot add, edit or delete anything.
 *
 * From the backend folder:
 *   npm run create-demo
 */
require('dotenv/config');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const EMAIL = 'demo@example.com';
const PASSWORD = 'demo12345';

async function main() {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    const hash = await bcrypt.hash(PASSWORD, 12);
    const user = await prisma.user.upsert({
      where: { email: EMAIL },
      update: { password: hash, role: 'DEMO' },
      create: { email: EMAIL, name: 'Demo Visitor', password: hash, role: 'DEMO' },
    });
    console.log(`Demo login ready (read-only): ${user.email} / ${PASSWORD}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
