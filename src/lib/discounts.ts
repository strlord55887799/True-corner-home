export type DiscountCode = "WELCOME10" | "JAN10";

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
  return stamp >= "2027-01-16 00:00" && stamp <= "2027-01-17 23:59";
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
