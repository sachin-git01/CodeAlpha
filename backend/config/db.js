const mongoose = require('mongoose');

let memoryServer;

const connectMemoryDB = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'connectsphere' }
  });

  const conn = await mongoose.connect(memoryServer.getUri(), {
    serverSelectionTimeoutMS: 5000
  });

  console.log(`MongoDB memory server connected: ${conn.connection.host}`);
  console.log('Data will reset when the backend stops. Use a real MONGO_URI for persistent data.');
};

const connectDB = async () => {
  mongoose.set('bufferCommands', false);

  if (process.env.USE_MEMORY_DB === 'true') {
    await connectMemoryDB();
    return;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    const isDevelopment = process.env.NODE_ENV !== 'production';
    const isLocalMongo = /(?:127\.0\.0\.1|localhost):27017/.test(process.env.MONGO_URI || '');

    if (isDevelopment && isLocalMongo) {
      console.warn(`Local MongoDB unavailable: ${error.message}`);
      console.warn('Starting dev-only in-memory MongoDB fallback...');
      await connectMemoryDB();
      return;
    }

    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

process.on('SIGINT', async () => {
  if (memoryServer) await memoryServer.stop();
  process.exit(0);
});

module.exports = connectDB;
