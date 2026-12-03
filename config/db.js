import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import { seedData } from '../data/seedData.js';

dotenv.config();

const uri = process.env.MONGODB_URI || '';
const dbName = process.env.DB_NAME || 'dummyjson_clone';

let cachedClient = null;
let cachedDb = null;
let seeded = false;

/**
 * Connects to MongoDB using native MongoClient with connection caching for serverless (Vercel)
 * Automatically seeds the 4 collections if connected and empty, or falls back gracefully to in-memory seedData
 */
export async function connectToDatabase() {
  if (!uri) {
    return { db: null, isFallback: true };
  }

  if (cachedDb && cachedClient) {
    return { db: cachedDb, isFallback: false };
  }

  try {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    await client.connect();
    const db = client.db(dbName);

    cachedClient = client;
    cachedDb = db;

    if (!seeded) {
      await autoSeedDatabase(db);
      seeded = true;
    }

    return { db, isFallback: false };
  } catch (error) {
    console.warn('MongoDB connection warning (using built-in mock dataset):', error.message);
    return { db: null, isFallback: true };
  }
}

async function autoSeedDatabase(db) {
  const categories = ['products', 'users', 'posts', 'recipes'];
  for (const cat of categories) {
    const collection = db.collection(cat);
    const count = await collection.countDocuments();
    if (count === 0 && seedData[cat]?.length) {
      await collection.insertMany(seedData[cat]);
      console.log(`Seeded ${seedData[cat].length} records into '${cat}' collection.`);
    }
  }
}

/**
 * Helper to fetch paginated collection items from MongoDB (or fallback seedData if MONGODB_URI is not set yet)
 */
export async function getPaginatedResource(resourceName, { limit = 10, skip = 0, search = '' } = {}) {
  const parsedLimit = Math.max(0, parseInt(limit, 10) || 10);
  const parsedSkip = Math.max(0, parseInt(skip, 10) || 0);
  const { db, isFallback } = await connectToDatabase();

  if (!isFallback && db) {
    const collection = db.collection(resourceName);
    let query = {};
    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      if (resourceName === 'products') query = { $or: [{ title: regex }, { description: regex }, { category: regex }] };
      if (resourceName === 'users') query = { $or: [{ firstName: regex }, { lastName: regex }, { email: regex }, { username: regex }] };
      if (resourceName === 'posts') query = { $or: [{ title: regex }, { body: regex }, { tags: regex }] };
      if (resourceName === 'recipes') query = { $or: [{ name: regex }, { cuisine: regex }, { tags: regex }] };
    }

    const total = await collection.countDocuments(query);
    let cursor = collection.find(query, { projection: { _id: 0 } }).sort({ id: 1 }).skip(parsedSkip);
    if (parsedLimit > 0) {
      cursor = cursor.limit(parsedLimit);
    }
    const items = await cursor.toArray();

    return {
      [resourceName]: items,
      total,
      skip: parsedSkip,
      limit: parsedLimit === 0 ? total : parsedLimit,
    };
  }

  // Fallback dataset when testing locally without MONGODB_URI
  let items = [...(seedData[resourceName] || [])];
  if (search && search.trim() !== '') {
    const q = search.trim().toLowerCase();
    items = items.filter((item) => JSON.stringify(item).toLowerCase().includes(q));
  }
  const total = items.length;
  const paginated = parsedLimit === 0 ? items.slice(parsedSkip) : items.slice(parsedSkip, parsedSkip + parsedLimit);

  return {
    [resourceName]: paginated,
    total,
    skip: parsedSkip,
    limit: parsedLimit === 0 ? total : parsedLimit,
  };
}

/**
 * Helper to fetch a single item by numeric ID
 */
export async function getSingleResourceById(resourceName, id) {
  const numericId = parseInt(id, 10);
  if (isNaN(numericId)) return null;

  const { db, isFallback } = await connectToDatabase();

  if (!isFallback && db) {
    const collection = db.collection(resourceName);
    return await collection.findOne({ id: numericId }, { projection: { _id: 0 } });
  }

  const items = seedData[resourceName] || [];
  return items.find((item) => item.id === numericId) || null;
}
