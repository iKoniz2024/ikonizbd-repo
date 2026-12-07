import 'dotenv/config';
import { disconnectFromMongoDB, getUsersCollection } from '../lib/db/mongodb';
import { hashPassword, isAcceptableAdminPassword, revokeAdminSessionsForEmail } from '../lib/auth';

async function seedAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || !isAcceptableAdminPassword(adminPassword)) {
    throw new Error('Set ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 12 characters before seeding.');
  }

  console.log(`[Seed] Connecting to MongoDB to seed admin: ${adminEmail}`);

  try {
    const users = await getUsersCollection();
    const existing = await users.findOne({ email: adminEmail });

    const hashedPassword = await hashPassword(adminPassword);

    if (existing) {
      await users.updateOne(
        { _id: existing._id },
        { $set: { password: hashedPassword, role: 'admin', updatedAt: new Date() } }
      );
      console.log('[Seed] Admin user updated successfully.');
    } else {
      await users.insertOne({
        name: 'Ikoniz Administrator',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log('[Seed] Admin user created successfully.');
    }
    await revokeAdminSessionsForEmail(adminEmail);
    console.log('[Seed] Existing admin sessions revoked.');
  } catch (error) {
    console.error('[Seed] Error seeding admin:', error);
    process.exitCode = 1;
  }
}

seedAdmin()
  .catch((error) => {
    console.error('[Seed] Admin seeding stopped:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectFromMongoDB();
  });
