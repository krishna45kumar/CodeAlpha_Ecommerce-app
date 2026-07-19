// config/db.js
// Handles the MongoDB connection using Mongoose.
// Keeping this in its own file follows the MVC principle of separation of concerns:
// the rest of the app never needs to know *how* we connect, just that we do.

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    // Exit the process if we can't connect to the DB - the app is unusable without it.
    process.exit(1);
  }
};

module.exports = connectDB;
