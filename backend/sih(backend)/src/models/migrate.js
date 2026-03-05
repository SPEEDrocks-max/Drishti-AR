import { up as createTable } from './migrations/20250911_create_heritage_models.js';

async function run() {
  try {
    await createTable();
    // eslint-disable-next-line no-console
    console.log('Migration completed.');
    process.exit(0);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

run();


