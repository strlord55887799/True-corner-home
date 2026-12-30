export function stripePromoConsentEnabled(): boolean {
  return process.env.STRIPE_PROMO_CONSENT === "1";
}

export function isConsentCollectionError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message: unknown }).message)
        : String(error ?? "");
  return message.includes("consent_collection");
}
