/**
 * ProjectHub Comprehensive Database Setup
 * Sets up provider, generates client, runs migrations/push, and seeds data.
 */
import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const dbUrl = process.env.DATABASE_URL || 'file:./dev.db';
const isPostgres = dbUrl.startsWith('postgresql:') || dbUrl.startsWith('postgres:');

console.log(`\n📦 Initializing ProjectHub Database for ${isPostgres ? 'PostgreSQL' : 'SQLite'}...`);

// 1. Prepare schema provider
execSync('node scripts/prepare-db.js', { stdio: 'inherit' });

// 2. Generate Prisma Client
console.log('\n⚙️  Running prisma generate...');
execSync('npx prisma generate', { stdio: 'inherit' });

// 3. Migrate / Push Schema
if (isPostgres) {
  console.log('\n🚀 Deploying PostgreSQL migrations (prisma migrate deploy)...');
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
} else {
  console.log('\n🚀 Synchronizing SQLite schema (prisma db push)...');
  execSync('npx prisma db push', { stdio: 'inherit' });
}

// 4. Seed database
const shouldSeed = process.argv.includes('--seed') || !process.argv.includes('--no-seed');
if (shouldSeed) {
  console.log('\n🌱 Seeding database...');
  execSync('npx tsx prisma/seed.ts', { stdio: 'inherit' });
}

console.log('\n✅ Database setup complete and production-ready!\n');
