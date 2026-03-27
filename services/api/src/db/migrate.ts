import { readFileSync } from 'fs';
import { join } from 'path';
import { sql } from './client';
import { logger } from '../utils/logger';

async function migrate() {
  logger.info('Running migrations...');
  try {
    await sql.unsafe(readFileSync(join(__dirname, 'schema.sql'), 'utf-8'));
    logger.info('Schema migration complete');
    await sql.unsafe(readFileSync(join(__dirname, 'seeds/worlds.sql'), 'utf-8'));
    logger.info('Worlds seed complete');
  } catch (err) {
    logger.error('Migration failed:', err);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

migrate();
