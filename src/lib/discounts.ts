export type DiscountCode = "WELCOME10" | "JAN10";

export const CODE_DISCOUNT_RATE = 0.1;
export const MIN_MARGIN_AFTER_DISCOUNT = 0.25;
export const PAYMENT_FEE_RATE = 0.029;
export const PAYMENT_FEE_FIXED = 0.3;
export const SALE_PRICE_CODE_MESSAGE = "This code doesn't apply to bundles or sale-priced items.";

export function codeDiscountRate(code: string): number {
  if (code === "WELCOME10" || code === "JAN10") return CODE_DISCOUNT_RATE;
  return 0;
}

export function marginAfterDiscount(price: number, cost: number, rate: number): number {
  const discounted = (1 - rate) * price;
  if (discounted <= 0) return Number.NEGATIVE_INFINITY;
  const fees = PAYMENT_FEE_RATE * discounted + PAYMENT_FEE_FIXED;
  return (discounted - cost - fees) / discounted;
}

export function excludedByMargin(price: number, cost: number, rate: number): boolean {
  return marginAfterDiscount(price, cost, rate) < MIN_MARGIN_AFTER_DISCOUNT;
}

export function supplierLineCost(unitCost: number, storeUnits?: number): number {
  const units = storeUnits == null || !Number.isFinite(storeUnits) ? 1 : storeUnits;
  return unitCost * units;
}

export function applyEligibleDiscount(
  lineCents: number[],
  excluded: boolean[],
  rate: number,
): { discountCents: number; shares: number[]; message?: string } {
  const eligibleCents = lineCents.map((value, index) => (excluded[index] ? 0 : value));
  const eligibleTotal = eligibleCents.reduce((sum, value) => sum + value, 0);
  const discountCents = Math.round(eligibleTotal * rate);
  return {
    discountCents,
    shares: allocateDiscount(eligibleCents, discountCents),
    ...(excluded.some(Boolean) ? { message: SALE_PRICE_CODE_MESSAGE } : {}),
  };
}

export function normalizeCode(value: string | undefined): string {
  return String(value ?? "").trim().toUpperCase();
}

export function jan10Active(now = new Date()): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const stamp = `${read("year")}-${read("month")}-${read("day")} ${read("hour")}:${read("minute")}`;
  return stamp >= "2027-01-01 00:00" && stamp <= "2027-01-31 23:59";
}

export function allocateDiscount(lineCents: number[], discountCents: number): number[] {
  const subtotal = lineCents.reduce((sum, value) => sum + value, 0);
  if (subtotal <= 0 || discountCents <= 0) return lineCents.map(() => 0);
  const shares = lineCents.map((value) => Math.floor((discountCents * value) / subtotal));
  let remaining = discountCents - shares.reduce((sum, value) => sum + value, 0);
  for (let index = shares.length - 1; index >= 0 && remaining > 0; index -= 1) {
    const room = lineCents[index] - shares[index];
    const add = Math.min(room, remaining);
    shares[index] += add;
    remaining -= add;
  }
  return shares;
}
