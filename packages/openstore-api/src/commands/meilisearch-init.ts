// SPDX-License-Identifier: AGPL-3.0-or-later
import { PackageSearch as MeilisearchPackageSearch } from '../db/package/search-meilisearch';

const meilisearchSearch = new MeilisearchPackageSearch();

// Without the flag the index is dropped and recreated, which empties search until a reindex.
const ifMissing = process.argv.includes('--if-missing');

async function init() {
  try {
    if (ifMissing) {
      const created = await meilisearchSearch.ensureIndex();
      console.log(created ? 'Created Meilisearch index' : 'Meilisearch index already exists');
      process.exit(0);
    }

    console.log('Creating Meilisearch index...');
    await meilisearchSearch.removeIndex().catch(() => {
      console.log('Index did not exist, creating new one');
    });
    await meilisearchSearch.createIndex();
    console.log('Successfully created Meilisearch index');
    process.exit(0);
  } catch (error) {
    console.error('Failed to create index:', error);
    process.exit(1);
  }
}

void init();
