/**
 * ProjectHub Database Preparation Utility
 * Detects whether DATABASE_URL is PostgreSQL or SQLite, adjusts schema.prisma provider accordingly,
 * and generates the Prisma client.
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { execSync } from 'child_process';

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const dbUrl = process.env.DATABASE_URL || 'file:./dev.db';
const isPostgres = dbUrl.startsWith('postgresql:') || dbUrl.startsWith('postgres:');
const targetProvider = isPostgres ? 'postgresql' : 'sqlite';

const schemaPath = path.resolve(process.cwd(), 'prisma', 'schema.prisma');
if (fs.existsSync(schemaPath)) {
  let schema = fs.readFileSync(schemaPath, 'utf8');
  const currentProviderMatch = schema.match(/provider\s*=\s*"([^"]+)"/);
  const currentProvider = currentProviderMatch ? currentProviderMatch[1] : null;

  if (currentProvider !== targetProvider) {
    console.log(`[DB Setup] Switching Prisma schema datasource provider: ${currentProvider} -> ${targetProvider}`);
    schema = schema.replace(
      /datasource\s+db\s*\{[^}]+\}/s,
      `datasource db {\n  provider = "${targetProvider}"\n  url      = env("DATABASE_URL")\n}`
    );
    fs.writeFileSync(schemaPath, schema, 'utf8');
  }
}

console.log(`[DB Setup] Configured for ${targetProvider.toUpperCase()} (${dbUrl.split('@')[1] || dbUrl})`);
