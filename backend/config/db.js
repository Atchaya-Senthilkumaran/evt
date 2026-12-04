const mongoose = require('mongoose');

let cachedPromise = null;

/**
 * Connects to MongoDB Atlas using the MONGO_URI environment variable.
 * Reuses an existing connection across serverless invocations.
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<password>')) {
    throw new Error(
      'MongoDB connection error: Please set a valid MongoDB Atlas MONGO_URI in environment variables'
    );
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(mongoUri)
      .then((conn) => {
        console.log(`MongoDB Atlas connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        throw new Error(`MongoDB Atlas connection failed: ${error.message}`);
      });
  }

  return cachedPromise;
};

module.exports = connectDB;
