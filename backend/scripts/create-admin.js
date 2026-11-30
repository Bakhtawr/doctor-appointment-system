/**
 * Creates an admin account, or resets an existing account's password and makes it an admin.
 *
 * Usage (PowerShell, from the backend folder):
 *   $env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="a-long-password"; npm run create-admin
 *
 * ADMIN_NAME is optional (defaults to "Admin").
 */
require('dotenv/config');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').trim();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = process.env.ADMIN_NAME || 'Admin';

  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD first.');
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('ADMIN_PASSWORD must be at least 10 characters.');
    process.exit(1);
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    const hash = await bcrypt.hash(password, 12);
    const user = await prisma.user.upsert({
      where: { email },
      update: { password: hash, role: 'ADMIN' },
      create: { email, name, password: hash, role: 'ADMIN' },
    });
    console.log(`Admin ready: ${user.email} (id ${user.id})`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
