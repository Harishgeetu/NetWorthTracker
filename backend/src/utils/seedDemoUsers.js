import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import path from 'path';
import { env } from '../config/env.js';
import { connectDatabase } from '../config/db.js';
import { User } from '../models/User.js';
import { recordAudit } from './audit.js';
import mongoose from 'mongoose';

async function upsertSeedAccount({ name, email, password, role }) {
  if (!email || !password) {
    return { email: email || '(not configured)', role, action: 'skipped' };
  }

  const normalizedEmail = email.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);

  let user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      role,
      plan: role === 'Admin' ? 'Pro' : 'Free',
      currency: 'USD',
      isDemoAccount: true,
      occupation: role === 'Admin' ? 'Platform Administrator' : 'WealthFlow Member',
    });

    await recordAudit({
      user,
      action: `Seeded ${role.toLowerCase()} account (${normalizedEmail})`,
      category: 'system',
    });

    return { email: normalizedEmail, role, action: 'created' };
  }

  user.role = role;
  user.isDemoAccount = true;
  if (!user.passwordHash) {
    user.passwordHash = passwordHash;
  }
  await user.save();
  return { email: normalizedEmail, role, action: 'verified' };
}

export const ensureDemoUsers = async () => {
  const results = [];
  if (env.defaultAdmin.email && env.defaultAdmin.password) {
    results.push(
      await upsertSeedAccount({
        name: env.defaultAdmin.name,
        email: env.defaultAdmin.email,
        password: env.defaultAdmin.password,
        role: 'Admin',
      })
    );
  }
  if (env.defaultUser.email && env.defaultUser.password) {
    results.push(
      await upsertSeedAccount({
        name: env.defaultUser.name,
        email: env.defaultUser.email,
        password: env.defaultUser.password,
        role: 'Standard',
      })
    );
  }
  return results;
};

// Allow standalone CLI execution: `npm run seed`
const currentFile = path.resolve(fileURLToPath(import.meta.url));
const invokedFile = process.argv[1] ? path.resolve(process.argv[1]) : '';

if (currentFile === invokedFile) {
  connectDatabase()
    .then(async () => {
      const seeded = await ensureDemoUsers();
      console.log('Seed accounts result in MongoDB:', seeded);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to seed accounts:', err);
      process.exit(1);
    });
}
