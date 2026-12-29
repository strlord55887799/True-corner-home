import { readFile } from "node:fs/promises";
import pg from "pg";

const file = process.argv[2] || "store-export.json";
const url = process.env.DATABASE_URL?.trim() ?? "";
if (url === "") {
  console.error("import: DATABASE_URL is required");
  process.exit(1);
}

const dump = JSON.parse(await readFile(file, "utf8"));
const client = new pg.Client({ connectionString: url });
await client.connect();

const keys = {
  orders: "id",
  contact_messages: "id",
  subscribers: "id",
  rate_limits: "key",
};

try {
  for (const [table, key] of Object.entries(keys)) {
    const rows = dump.tables?.[table] ?? [];
    for (const row of rows) {
      const columns = Object.keys(row);
      const values = columns.map((column) => {
        const value = row[column];
        return value !== null && typeof value === "object" ? JSON.stringify(value) : value;
      });
      const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ");
      const updates = columns
        .filter((column) => column !== key)
        .map((column) => `${column} = excluded.${column}`)
        .join(", ");
      await client.query(
        `insert into ${table} (${columns.join(", ")}) values (${placeholders})
         on conflict (${key}) do update set ${updates}`,
        values,
      );
    }
    console.log(`import: ${table} ${rows.length}`);
  }
} finally {
  await client.end();
}
