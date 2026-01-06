// config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Local MongoDB (agar MongoDB Compass ya locally install hai)
    const conn = await mongoose.connect('mongodb+srv://admin_db_user:JHpfBqEApYBjPNtP@elearning.rvbgnza.mongodb.net/?appName=ELearning', {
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
