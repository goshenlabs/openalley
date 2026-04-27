import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dbQuery } from "../lib/db";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  const migrationsDir = path.resolve(__dirname, "../db/migrations");

  await dbQuery(`
    create table if not exists schema_migrations (
      filename text primary key,
      applied_at timestamptz not null default now()
    )
  `);

  const files = (await readdir(migrationsDir)).filter((name) => name.endsWith(".sql")).sort();

  for (const file of files) {
    const already = await dbQuery<{ filename: string }>(
      "select filename from schema_migrations where filename = $1",
      [file]
    );

    if (already.rows[0]) {
      continue;
    }

    const sql = await readFile(path.join(migrationsDir, file), "utf8");
    await dbQuery(sql);
    await dbQuery("insert into schema_migrations (filename) values ($1)", [file]);
    console.log(`Applied migration: ${file}`);
  }

  console.log("Migrations complete.");
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
