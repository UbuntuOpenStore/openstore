// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Backfills the ai_use field for packages that were created before the field existed.
 * Existing packages are reported as "not reported" since their AI use is unknown.
 */
import 'db';
import { Package } from '../db/package';
import { AiUse } from '../db/package/types';

async function backfillAiUse() {
  console.log('Backfilling ai_use...');

  const totalCount = await Package.countDocuments({});
  console.log(`Total packages: ${totalCount}`);

  const result = await Package.updateMany(
    { $or: [{ ai_use: { $exists: false } }, { ai_use: null }] },
    { $set: { ai_use: AiUse.NOT_REPORTED } },
  );

  console.log(`Not reported: Matched: ${result.matchedCount}, Modified: ${result.modifiedCount}`);

  const counts = await Package.aggregate([{ $group: { _id: '$ai_use', count: { $sum: 1 } } }]);
  console.log('\nai_use summary:');
  for (const entry of counts) {
    console.log(`  - ${entry._id}: ${entry.count}`);
  }

  const remaining = await Package.countDocuments({ $or: [{ ai_use: { $exists: false } }, { ai_use: null }] });
  if (remaining > 0) {
    console.warn(`Warning: ${remaining} packages still need migration`);
    process.exit(1);
  }

  console.log('\nMigration successful!');
  process.exit(0);
}

void backfillAiUse();
