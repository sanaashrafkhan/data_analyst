import fs from "node:fs";
import path from "node:path";
import initSqlJs, { Database } from "sql.js";

let database: Database | undefined;

export async function getDatabase(): Promise<Database> {
  if (database) return database;

  const SQL = await initSqlJs({
    locateFile: (file) => path.resolve(
      process.cwd(),
      path.basename(process.cwd()) === "backend" ? "../node_modules/sql.js/dist" : "node_modules/sql.js/dist",
      file,
    ),
  });
  database = new SQL.Database();

  const seedPath = path.resolve(
    process.cwd(),
    path.basename(process.cwd()) === "backend" ? "../database/seed.sql" : "database/seed.sql",
  );
  const seed = fs.readFileSync(seedPath, "utf8");
  database.run(seed);
  return database;
}

export function queryAll(db: Database, sql: string) {
  const statement = db.prepare(sql);
  const rows: Array<Record<string, string | number | null>> = [];
  while (statement.step()) rows.push(statement.getAsObject() as Record<string, string | number | null>);
  statement.free();
  return rows;
}
