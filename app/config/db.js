const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config(); // make sure .env is loaded

const connectDB = async () => {
  const uri = process.env.MONGODB_URI // ✅ match variable name in .env
  if (!uri) {
    console.error("❌ MongoDB URI is missing. Please set MONGO_URI in .env file");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
