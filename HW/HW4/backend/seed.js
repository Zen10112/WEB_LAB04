import mongoose from 'mongoose';
import { connectDatabase } from './src/database.js';
import { Dossier, initModels } from './src/models.js';
import { Profile } from './src/models/Profile.js';

const profiles = [
  { seedKey: 'minh-anh', order: 10, name: 'Minh Anh', age: 24, bio: 'Thích cà phê sáng và những chuyến đi ngắn.' },
  { seedKey: 'thao-vy', order: 20, name: 'Thảo Vy', age: 25, bio: 'Hay ghé tiệm sách và thử công thức mới vào cuối tuần.' },
  { seedKey: 'bao-tran', order: 30, name: 'Bảo Trân', age: 26, bio: 'Thích chụp ảnh đường phố và nghe nhạc sống.' },
];

const deadlineAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
const dossiers = [
  { playerID: 'himass', displayName: 'Himass', reference: 'HW4-HIMASS', topic: 'Review workflow', deadlineAt,
    summary: 'Illustrative classroom record about documenting a review timeline.',
    comparisons: [{ policyReference: 'Sample rule A', recommendedPenaltyDays: 3, imposedPenaltyDays: 5 }] },
  { playerID: 'tanvuu', displayName: 'TanVuu', reference: 'HW4-TANVUU', topic: 'Evidence intake', deadlineAt,
    summary: 'Illustrative classroom record about organizing materials for review.',
    comparisons: [{ policyReference: 'Sample rule B', recommendedPenaltyDays: 7, imposedPenaltyDays: 7 }] },
];

async function seedMissing(Model, key, records) {
  let inserted = 0;
  for (const record of records) {
    try {
      const result = await Model.updateOne({ [key]: record[key] }, { $setOnInsert: record }, { upsert: true, runValidators: true });
      inserted += result.upsertedCount;
    } catch (error) {
      if (error.code !== 11000 || !(await Model.exists({ [key]: record[key] }))) throw error;
    }
  }
  return inserted;
}

try {
  await connectDatabase();
  await initModels();
  const profilesInserted = await seedMissing(Profile, 'seedKey',
    profiles.map((profile) => ({ ...profile, imageUrl: `/profiles/${profile.seedKey}.webp` })));
  const dossiersInserted = await seedMissing(Dossier, 'playerID', dossiers);
  console.log(`HW4 seed complete: ${profilesInserted} profiles and ${dossiersInserted} dossiers inserted.`);
} catch (error) {
  console.error('HW4 seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
