import "server-only";
import { sql } from "./db";

export type SupplierRecord = {
  supplier?: string;
  variant?: string;
  itemNumber: string;
  productUrl: string;
  casePack: number | string;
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
      if (record?.supplier) {
        const details = [record.supplier, record.itemNumber];
        if (record.variant) details.push("variant: " + record.variant);
        if (record.storeUnits != null) details.push("units per store item: " + record.storeUnits);
        found.set(row.product_id, { ...record, itemNumber: details.join(" · "), casePack: record.casePack ?? "n/a" });
      } else if (record) found.set(row.product_id, record);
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

export async function getSupplierCosts(ids: string[]): Promise<Map<string, number> | null> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return new Map();
  try {
    const rows = await sql<SupplierRow>(
      "select product_id, data from supplier_items where product_id = any($1::text[])",
      [unique],
    );
    const costs = new Map<string, number>();
    for (const row of rows) {
      const record = asRecord(row.data);
      const unitCost = Number(record?.unitCost);
      if (!record || !Number.isFinite(unitCost)) continue;
      const storeUnits = record.storeUnits == null ? undefined : Number(record.storeUnits);
      costs.set(row.product_id, unitCost * (storeUnits == null || !Number.isFinite(storeUnits) ? 1 : storeUnits));
    }
    return costs;
  } catch {
    return null;
  }
}
