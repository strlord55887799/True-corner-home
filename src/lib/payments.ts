export function stripeSecret(): string {
  return process.env.STRIPE_SECRET_KEY?.trim() ?? "";
}

export function paymentsMode(): "stripe" | "demo" {
  return stripeSecret() === "" ? "demo" : "stripe";
}
