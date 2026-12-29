import "server-only";
import { sql } from "./db";

export type SupplierRecord = {
  itemNumber: string;
  productUrl: string;
  casePack: number;
  casePrice?: number;
  unitCost: number;
  storeUnits?: number;
  erosTitle?: string;
};

type SupplierRow = {
  product_id: string;
  data: SupplierRecord | string;
};

function asRecord(data: SupplierRecord | string): SupplierRecord | undefined {
  if (typeof data === "string") {
    try {
      return JSON.parse(data) as SupplierRecord;
    } catch {
      return undefined;
    }
  }
  return data;
}

export async function getSuppliers(ids: string[]): Promise<Map<string, SupplierRecord>> {
  const unique = [...new Set(ids.filter(Boolean))];
  const found = new Map<string, SupplierRecord>();
  if (unique.length === 0) return found;
  try {
    const rows = await sql<SupplierRow>(
      "select product_id, data from supplier_items where product_id = any($1::text[])",
      [unique],
    );
    for (const row of rows) {
      const record = asRecord(row.data);
      if (record) found.set(row.product_id, record);
    }
  } catch {
    return new Map();
  }
  return found;
}

export async function getSupplier(id: string): Promise<SupplierRecord | undefined> {
  const found = await getSuppliers([id]);
  return found.get(id);
}
