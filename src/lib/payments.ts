export function stripeSecret(): string {
  return process.env.STRIPE_SECRET_KEY?.trim() ?? "";
}

export function demoCheckoutAllowed(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  const flag = process.env.ALLOW_DEMO_CHECKOUT?.trim().toLowerCase() ?? "";
  return flag === "1" || flag === "true";
}

export function paymentsMode(): "stripe" | "demo" | "unavailable" {
  if (stripeSecret() !== "") return "stripe";
  return demoCheckoutAllowed() ? "demo" : "unavailable";
}

export const CHECKOUT_UNAVAILABLE = "Checkout is unavailable until payment processing is configured.";
