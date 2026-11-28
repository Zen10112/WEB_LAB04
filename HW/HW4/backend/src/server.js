import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDatabase } from './database.js';
import { initModels } from './models.js';

try {
  const app = createApp({ frontendOrigin: process.env.FRONTEND_ORIGIN });
  await connectDatabase();
  await initModels();
  const server = app.listen(Number(process.env.PORT ?? 3004), '127.0.0.1', (error) => {
    if (error) {
      console.error('HW4 server could not listen:', error.message);
      process.exitCode = 1;
      void mongoose.disconnect();
      return;
    }
    console.log(`HW4 API listening on http://127.0.0.1:${server.address().port}`);
  });
} catch (error) {
  console.error('HW4 API could not start:', error.message);
  process.exitCode = 1;
  await mongoose.disconnect();
}
