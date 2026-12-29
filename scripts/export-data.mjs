import { writeFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const tables = ["orders", "contact_messages", "subscribers", "rate_limits"];
const out = process.argv[2] || "store-export.json";
const url = process.env.DATABASE_URL?.trim() ?? "";

async function readTable(query, table) {
  const result = await query(`select * from ${table}`);
  return result.rows ?? result;
}

let close = async () => {};
let query;
if (url !== "") {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  query = (text) => client.query(text);
  close = () => client.end();
} else {
  const db = new PGlite(".pglite");
  query = (text) => db.query(text);
  close = () => db.close();
}

try {
  const dump = { exported_at: new Date().toISOString(), tables: {} };
  for (const table of tables) {
    dump.tables[table] = await readTable(query, table);
  }
  await writeFile(out, JSON.stringify(dump, null, 2));
  console.log(`export: wrote ${out}`);
} finally {
  await close();
}
