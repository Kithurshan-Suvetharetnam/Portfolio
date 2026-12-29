import { ensureAdminFromEnv, ensureSchema, pool } from '../lib/db';

async function main() {
  await ensureSchema();
  await ensureAdminFromEnv();
  console.log('Database schema and admin user verified.');
}

main()
  .catch((err) => {
    console.error('Database setup failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
