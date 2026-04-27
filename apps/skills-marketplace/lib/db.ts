import { Pool, type QueryResult, type QueryResultRow } from "pg";
import { getServerEnv } from "./env";

let pool: Pool | null = null;

function getPool() {
  if (pool) return pool;

  const env = getServerEnv();
  const isLocalDb = env.DATABASE_URL.includes("localhost") || env.DATABASE_URL.includes("127.0.0.1");
  const allowInsecureSsl = env.DB_SSL_INSECURE === "true";

  pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
    ssl: isLocalDb ? false : { rejectUnauthorized: !allowInsecureSsl }
  });

  return pool;
}

export async function dbQuery<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  const instance = getPool();
  return instance.query<T>(text, params);
}

export async function withDbTransaction<T>(run: (query: typeof dbQuery) => Promise<T>): Promise<T> {
  const instance = getPool();
  const client = await instance.connect();

  const txQuery: typeof dbQuery = async (text, params = []) => client.query(text, params);

  try {
    await client.query("BEGIN");
    const result = await run(txQuery);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
