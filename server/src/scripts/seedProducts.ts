import mongoose from 'mongoose';
import { loadEnv } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Product } from '../models/Product.js';
import { SEED_PRODUCTS } from '../data/seedCatalog.js';

export async function seedProducts(): Promise<{
  inserted: number;
  updated: number;
  totalInDb: number;
}> {
  let inserted = 0;
  let updated = 0;

  for (const item of SEED_PRODUCTS) {
    const { stock, ...catalogFields } = item;
    const result = await Product.updateOne(
      { sku: item.sku },
      {
        $set: catalogFields,
        $setOnInsert: { stock },
      },
      { upsert: true },
    );

    if (result.upsertedCount > 0) {
      inserted += 1;
    } else {
      updated += 1;
    }
  }

  const totalInDb = await Product.countDocuments();
  return { inserted, updated, totalInDb };
}

async function main() {
  const env = loadEnv();
  await connectDatabase(env.MONGODB_URI);

  const dbName = mongoose.connection.name;
  const admin = mongoose.connection.db?.admin();
  let isReplicaSet = false;
  if (admin) {
    const hello = await admin.command({ hello: 1 });
    isReplicaSet = Boolean(hello.setName);
  }

  const summary = await seedProducts();
  const collections = await mongoose.connection.db?.listCollections().toArray();
  const collectionNames = (collections ?? []).map((c) => c.name).sort();

  console.log(`Connected database: ${dbName} (replicaSet=${isReplicaSet})`);
  console.log(`Collections: ${collectionNames.join(', ')}`);
  console.log(
    `Seed complete — inserted: ${summary.inserted}, updated: ${summary.updated}, total products in DB: ${summary.totalInDb}`,
  );
}

const isCli =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop() ?? '');

if (isCli) {
  main()
    .catch((error) => {
      console.error('Seed failed:', error instanceof Error ? error.message : error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await disconnectDatabase();
    });
}
