
// Shared database connections used by the feature files. Settings come from backend/.env
import dns from 'node:dns';
import pg from 'pg';
import { MongoClient } from 'mongodb';

let pool;
let mongo;

// PostgreSQL (Supabase)
export function query(sql, params) {
  if (!pool) {
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 15000 });
    pool.on('error', (error) => console.error('PostgreSQL:', error.message));
  }
  return pool.query(sql, params);
}

// MongoDB Atlas
export async function mongoDb() {
  if (!mongo) {
    const servers = (process.env.MONGODB_DNS_SERVERS || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (servers.length) dns.setServers(servers);
    mongo = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 }).connect()
      .catch((error) => { mongo = undefined; throw error; });
  }
  return (await mongo).db(process.env.MONGODB_DB);
}
