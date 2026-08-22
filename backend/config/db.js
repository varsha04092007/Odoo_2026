const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/employee_management';
    console.log(`[MongoDB] Attempting connection to: ${mongoUri}...`);
    
    // Try connecting with a 4 second timeout
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 4000
    });
    console.log(`[MongoDB Connected] Host: ${mongoose.connection.host}`);
  } catch (error) {
    console.warn(`[MongoDB Warning] Local MongoDB connection failed (${error.message}). Falling back to MongoMemoryServer...`);
    try {
      mongoServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoServer.getUri();
      await mongoose.connect(inMemoryUri);
      console.log(`[MongoDB In-Memory Connected] Host: ${inMemoryUri}`);
    } catch (memErr) {
      console.error(`[MongoDB Fatal Error] ${memErr.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
