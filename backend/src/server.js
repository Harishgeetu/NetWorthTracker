import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { ensureDemoUsers } from './utils/seedDemoUsers.js';

const startServer = async () => {
  try {
    await connectDatabase();
    if (env.seedDemoUsers) {
      const seeded = await ensureDemoUsers();
      console.log('Demo accounts verified in MongoDB:', seeded.map((s) => `${s.email} (${s.role}: ${s.action})`).join(', '));
    }
    app.listen(env.port, () => {
      console.log(`WealthFlow Backend running at http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start WealthFlow Backend:', error.message);
    process.exit(1);
  }
};

startServer();
