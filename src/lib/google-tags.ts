const ADS_ID = /^AW-\d+$/;
const GA_ID = /^G-[A-Z0-9]+$/;

export function googleAdsId(): string {
  const value = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() ?? "";
  return ADS_ID.test(value) ? value : "";
}

export function googleAdsPurchaseLabel(): string {
  return process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL?.trim() ?? "";
}

export function googleAnalyticsId(): string {
  const value = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";
  return GA_ID.test(value) ? value : "";
}

export function googleTagsEnabled(): boolean {
  return googleAdsId() !== "" || googleAnalyticsId() !== "";
}
