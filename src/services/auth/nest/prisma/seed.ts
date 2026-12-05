import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';

import { PrismaClient, Role } from '../src/generated/prisma/client.js';

interface SeedAccount {
  username: string;
  email: string;
  displayName: string;
  role: Role;
  password: string;
}

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DIRECT_URL or DATABASE_URL must be set to seed the database');
}

const bcryptRounds = Number(process.env.BCRYPT_ROUNDS ?? 12);

const accounts: SeedAccount[] = [
  {
    username: 'admin',
    email: 'admin@example.com',
    displayName: 'Administrator',
    role: Role.ADMIN,
    password: process.env.SEED_ADMIN_PASSWORD ?? 'Admin#2026',
  },
  {
    username: 'user1',
    email: 'user1@example.com',
    displayName: 'User One',
    role: Role.USER,
    password: process.env.SEED_USER1_PASSWORD ?? 'User1#2026',
  },
  {
    username: 'user2',
    email: 'user2@example.com',
    displayName: 'User Two',
    role: Role.USER,
    password: process.env.SEED_USER2_PASSWORD ?? 'User2#2026',
  },
  {
    username: 'user3',
    email: 'user3@example.com',
    displayName: 'User Three',
    role: Role.USER,
    password: process.env.SEED_USER3_PASSWORD ?? 'User3#2026',
  },
];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString, max: 2 }),
});

async function main(): Promise<void> {
  console.log(`Seeding ${accounts.length} accounts (bcrypt cost ${bcryptRounds})...`);

  for (const account of accounts) {
    const passwordHash = await hash(account.password, bcryptRounds);

    const user = await prisma.user.upsert({
      where: { username: account.username },
      create: {
        username: account.username,
        email: account.email,
        displayName: account.displayName,
        role: account.role,
        isActive: true,
        passwordHash,
      },
      update: {
        email: account.email,
        displayName: account.displayName,
        role: account.role,
        isActive: true,
        passwordHash,
      },
      select: { username: true, role: true },
    });

    console.log(`  ✓ ${user.username} (${user.role})`);
  }

  console.log('Seed complete. Passwords are defined in .env (SEED_*_PASSWORD).');
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
