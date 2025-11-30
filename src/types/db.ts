import { Pool, QueryResult, QueryResultRow } from "pg";

// IMPORTANT: Supabase gives you a full Postgres connection string.
// Example: postgres://USER:PASSWORD@HOST:PORT/DATABASE
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // If Supabase requires SSL:
  ssl: { rejectUnauthorized: false },
});

// Generic query helper with strong typing support
async function query<T extends import("pg").QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return pool.query(text, params);
}

// Optional: Helper to manually control transactions if needed
async function getClient() {
  const client = await pool.connect();

  return {
    query: <T extends import("pg").QueryResultRow = QueryResultRow>(
      text: string,
      params?: unknown[]
    ) => client.query<T>(text, params),
    release: () => client.release(),
    begin: () => client.query("BEGIN"),
    commit: () => client.query("COMMIT"),
    rollback: () => client.query("ROLLBACK"),
  };
}

const db = {
  query,
  getClient,
};

export default db;
