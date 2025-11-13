import path from 'path';
import { Pool, QueryResult, QueryResultRow } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

let pool: Pool | null = null;

const getDatabaseName = (): string => {
  if (process.env.NODE_ENV === 'test') {
    return process.env.POSTGRES_TEST_DB ?? '';
  }
  return process.env.POSTGRES_DB ?? '';
};

const getPool = (): Pool => {
  if (pool) {
    return pool;
  }

  const database = getDatabaseName();

  if (!database) {
    throw new Error('Database name is not defined. Check your environment variables.');
  }

  pool = new Pool({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT) || 5432,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database
  });

  return pool;
};

export const initialize = async (): Promise<void> => {
  const activePool = getPool();
  await activePool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      text VARCHAR(255) NOT NULL,
      completed BOOLEAN DEFAULT FALSE
    )
  `);
};

export const query = <T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> => {
  const activePool = getPool();
  return activePool.query<T>(text, params);
};

export const clearTodos = (): Promise<QueryResult> => query('DELETE FROM todos');

export const closePool = async (): Promise<void> => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};

