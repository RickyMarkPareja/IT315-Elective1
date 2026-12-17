console.log('Script started');
import pg from 'pg';

const base = new URL(process.env.DATABASE_URL);
console.log('Host:', base.hostname);
console.log('Username:', base.username);
console.log('Port in .env:', base.port);

for (const port of ['5432', '6543']) {
  const u = new URL(process.env.DATABASE_URL);
  u.port = port;
  const client = new pg.Client({
    connectionString: u.toString(),
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
  });
  console.log(`\nTrying port ${port}...`);
  try {
    await client.connect();
    const r = await client.query('SELECT NOW() AS t');
    console.log(`PORT ${port}: CONNECTED`, r.rows[0].t);
  } catch (e) {
    console.error(`PORT ${port}: FAILED ->`, e.code, e.message);
  } finally {
    await client.end().catch(() => {});
  }
}