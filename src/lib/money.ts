export function money(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export function shippingFor(subtotal: number, freeShippingOver: number, flatRate: number): number {
  if (subtotal <= 0) return 0;
  if (subtotal >= freeShippingOver) return 0;
  return flatRate;
}
