import 'dotenv/config';
import { start } from './server.js';

// Set environment variables
process.env.DB_DIALECT = 'sqlite';
process.env.SQLITE_STORAGE = './dev.sqlite';
process.env.NODE_ENV = 'development';

console.log('Starting server with SQLite...');
start().then(() => {
  console.log('Server started successfully!');
}).catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
