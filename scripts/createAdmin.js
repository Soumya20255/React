const dotenv = require('dotenv');
const connectDB = require('../app/config/db.js');
const User = require('../app/models/User.js');

dotenv.config();

const createAdmin = async () => {
  await connectDB();

  const name = process.env.ADMIN_NAME || 'Super Admin';
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'admin';
    await existing.save();
    console.log('Admin ensured:', email);
  } else {
    await User.create({ name, email, password, role: 'admin' });
    console.log('Admin created:', email);
  }

  process.exit(0);
};

createAdmin();
