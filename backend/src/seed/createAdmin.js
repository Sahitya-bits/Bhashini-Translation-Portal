require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const ALLOWED_DOMAIN = (process.env.ALLOWED_EMAIL_DOMAIN || 'digitalindia.gov.in').toLowerCase();

async function run() {
  const name = process.env.ADMIN_NAME || 'Super Admin';
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running this script.');
    process.exit(1);
  }
  if (!email.endsWith(`@${ALLOWED_DOMAIN}`)) {
    console.error(`ADMIN_EMAIL must end with @${ALLOWED_DOMAIN}.`);
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`An account already exists for ${email}. No changes made.`);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({
    name,
    email,
    passwordHash,
    role: 'admin',
    isActive: true,
    mustChangePassword: false,
  });

  console.log(`Admin account created: ${email}`);
  await mongoose.connection.close();
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
