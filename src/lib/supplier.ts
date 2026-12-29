import supplier from "../../data/supplier.json";

export type SupplierRecord = {
  itemNumber: string;
  productUrl: string;
  casePack: number;
  casePrice?: number;
  unitCost: number;
};

const records = supplier as Record<string, SupplierRecord>;

export function getSupplier(productId: string): SupplierRecord | undefined {
  return records[productId];
}
