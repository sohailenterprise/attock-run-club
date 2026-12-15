const mongoose = require('mongoose');

const connectDB = async (uriOverride) => {
  const uri = uriOverride || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/attock_run_club';
  try {
    const conn = await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error(`[DB] MongoDB connection error: ${err.message}`);
    throw err;
  }
};

module.exports = connectDB;
