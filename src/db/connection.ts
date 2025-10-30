import { MongoClient, Db, Collection } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'repmove';

// Connection options for better compatibility
const clientOptions = {
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  directConnection: true, // Use direct connection for localhost
};

let client: MongoClient | null = null;
let db: Db | null = null;

/**
 * Connect to MongoDB
 */
export const connectToDatabase = async (): Promise<Db> => {
  if (db) {
    return db;
  }

  console.log('Attempting to connect to MongoDB...');
  console.log('MONGODB_URI:', MONGODB_URI.replace(/:[^:@]+@/, ':****@')); // Hide password
  console.log('DB_NAME:', DB_NAME);

  try {
    // Use clientOptions only for localhost connections
    const isLocalhost = MONGODB_URI.includes('localhost') || MONGODB_URI.includes('127.0.0.1');
    client = new MongoClient(MONGODB_URI, isLocalhost ? clientOptions : {});
    await client.connect();
    db = client.db(DB_NAME);
    console.log(`✅ Connected to MongoDB database: ${DB_NAME}`);
    return db;
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    console.error('\nTroubleshooting:');
    console.error('1. Make sure MongoDB is running locally, OR');
    console.error('2. Use MongoDB Atlas (cloud) by setting MONGODB_URI in .env file');
    console.error('   Example: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/');
    throw error;
  }
};

/**
 * Get database instance
 */
export const getDatabase = (): Db => {
  if (!db) {
    throw new Error('Database not initialized. Call connectToDatabase first.');
  }
  return db;
};

/**
 * Get accounts collection
 */
export const getAccountsCollection = (): Collection => {
  const database = getDatabase();
  return database.collection('accounts');
};

/**
 * Close database connection
 */
export const closeDatabaseConnection = async (): Promise<void> => {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('Database connection closed');
  }
};

