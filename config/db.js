// config/db.js
require("dotenv").config()
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Local MongoDB (agar MongoDB Compass ya locally install hai)
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database connection failed: ${error.message}`);
    process.exit(1); // Stop app if DB fails
  }
};

module.exports = connectDB;
