import catalog from "../data/products.json" with { type: "json" };
import pg from "pg";

const rate = 0.1;
const minMargin = 0.25;

function excludedByMargin(price, cost) {
  const discounted = (1 - rate) * price;
  if (discounted <= 0) return true;
  const fees = 0.029 * discounted + 0.3;
  return (discounted - cost - fees) / discounted < minMargin;
}

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
if (!databaseUrl) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: databaseUrl, max: 1 });
try {
  const rows = (await pool.query("select product_id, data from supplier_items")).rows;
  const costs = new Map();
  for (const row of rows) {
    const data = typeof row.data === "string" ? JSON.parse(row.data) : row.data;
    const unitCost = Number(data?.unitCost);
    if (!Number.isFinite(unitCost)) continue;
    const storeUnits = data?.storeUnits == null ? 1 : Number(data.storeUnits);
    costs.set(row.product_id, unitCost * (Number.isFinite(storeUnits) ? storeUnits : 1));
  }
  let marginExcluded = 0;
  let missingCost = 0;
  for (const product of catalog.products) {
    const cost = costs.get(product.id);
    if (cost === undefined) {
      missingCost += 1;
      continue;
    }
    if (excludedByMargin(product.price, cost)) marginExcluded += 1;
  }
  console.log(`margin-rule exclusions: ${marginExcluded}`);
  console.log(`products missing cost: ${missingCost}`);
} finally {
  await pool.end();
}
