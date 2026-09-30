const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const demoUsers = [
  { name: 'Admin User', email: 'admin@pharmacore.in', password: 'admin123', role: 'admin' },
  { name: 'Dr. Rekha Sharma', email: 'pharma@pharmacore.in', password: 'pharm123', role: 'pharmacist' },
  { name: 'Mohan Kumar', email: 'staff@pharmacore.in', password: 'staff123', role: 'staff' },
];

const ensureDemoUsers = async () => {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error('Demo users can only be created when NODE_ENV=development');
  }

  await mongoose.connect(process.env.MONGO_URI);

  for (const demoUser of demoUsers) {
    const existingUser = await User.findOne({ email: demoUser.email });
    if (existingUser) {
      console.log(`Skipped existing demo user: ${demoUser.email}`);
      continue;
    }

    await User.create(demoUser);
    console.log(`Created demo user: ${demoUser.email}`);
  }
};

ensureDemoUsers()
  .catch((error) => {
    console.error(`Could not ensure demo users: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());