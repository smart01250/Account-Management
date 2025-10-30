import * as dotenv from 'dotenv';

import express, { Application } from 'express';
import { connectToDatabase, closeDatabaseConnection } from './db/connection';
import accountRoutes from './routes/account.routes';

const PORT = process.env.PORT || 3000;

/**
 * Initialize Express application
 */
const createApp = (): Application => {
  const app = express();
  
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  app.use('/accounts', accountRoutes);
  
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });
  
  return app;
};

/**
 * Start the server
 */
const startServer = async (): Promise<void> => {
  try {
    await connectToDatabase();
    
    const app = createApp();
    
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`Endpoints:`);
      console.log(`  POST   http://localhost:${PORT}/accounts`);
      console.log(`  PUT    http://localhost:${PORT}/accounts/:id`);
      console.log(`  GET    http://localhost:${PORT}/accounts/stats`);
    });
    
    process.on('SIGINT', async () => {
      console.log('\nShutting down gracefully...');
      await closeDatabaseConnection();
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      console.log('\nShutting down gracefully...');
      await closeDatabaseConnection();
      process.exit(0);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();