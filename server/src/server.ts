import { createApp } from './app.js';
import { pool } from './db/pool.js';

const port = Number(process.env.PORT ?? 3001);

createApp(pool).listen(port, (error) => {
  if (error) throw error;
  console.log(`API em http://localhost:${port}/api/flags`);
});
