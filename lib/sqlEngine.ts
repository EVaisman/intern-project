import initSqlJs, { Database } from 'sql.js';

let SQL: any = null;
let db: Database | null = null;

export async function initializeSQL() {
  if (!SQL) {
    try {
      SQL = await initSqlJs({
        locateFile: (file) => `https://sql.js.org/dist/${file}`
      });
    } catch (error: any) {
      console.error('Failed to initialize SQL.js:', error);
      throw new Error(`Failed to load SQL.js: ${error?.message || 'Unknown error'}`);
    }
  }
  return SQL;
}

export async function createDatabase() {
  const SQL = await initializeSQL();
  db = new SQL.Database();
  return db;
}

export function getDatabase() {
  return db;
}

export interface QueryResult {
  columns: string[];
  values: any[][];
}

export async function executeQuery(query: string): Promise<QueryResult> {
  if (!db) {
    throw new Error('Database not initialized. Please upload a CSV first.');
  }

  try {
    const results = db.exec(query);

    if (results.length === 0) {
      return { columns: [], values: [] };
    }

    return {
      columns: results[0].columns,
      values: results[0].values
    };
  } catch (error: any) {
    throw new Error(`SQL Error: ${error.message}`);
  }
}

export async function loadCSVData(data: any[], tableName: string = 'tablename') {
  try {
    if (!db) {
      db = await createDatabase();
    }

    if (!db) {
      throw new Error('Failed to create database');
    }
  } catch (error: any) {
    console.error('Failed to create database:', error);
    throw new Error(`Database initialization failed: ${error?.message || 'Unknown error'}`);
  }

  if (data.length === 0) {
    throw new Error('No data to load');
  }

  try {
    db.run(`DROP TABLE IF EXISTS ${tableName}`);
  } catch (e) {
    // Table might not exist
  }

  const columns = Object.keys(data[0]);
  const columnDefs = columns.map(col => `"${col}" TEXT`).join(', ');

  db.run(`CREATE TABLE ${tableName} (${columnDefs})`);

  const chunkSize = 1000;
  for (let i = 0; i < data.length; i += chunkSize) {
    const chunk = data.slice(i, i + chunkSize);
    const placeholders = columns.map(() => '?').join(', ');
    const stmt = db.prepare(`INSERT INTO ${tableName} VALUES (${placeholders})`);

    for (const row of chunk) {
      const values = columns.map(col => row[col] ?? null);
      stmt.run(values);
    }

    stmt.free();
  }

  return true;
}

export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}
