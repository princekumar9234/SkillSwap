const dns = require('dns');
const mongoose = require('mongoose');

/**
 * Connect to MongoDB using MONGO_URI.
 * Logs explicit failure details rather than silently succeeding.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  // On Windows, Node's c-ares resolver can fail SRV lookups on local DNS; use public DNS for mongodb+srv.
  if (mongoUri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 8000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
