import { jan10Active } from "./discounts";

export function chicagoStamp(now = new Date()): string {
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
  return `${read("year")}-${read("month")}-${read("day")} ${read("hour")}:${read("minute")}`;
}

export function holidayNoteActive(now = new Date()): boolean {
  return chicagoStamp(now) < "2027-01-01 00:00";
}

export const BUNDLE_BANNER = "New year, tidy home. Shop bundles and save.";

export function offerBanner(now = new Date()): string {
  if (jan10Active(now)) {
    return "New Year savings: Use JAN10 for 10% off through Jan 31. Valid through January 31, 2027. Excludes bundles and sale-priced items. Free shipping on orders of $45+.";
  }
  return "Free shipping on orders of $45+ · New customer? Use WELCOME10 for 10% off your first order. First orders only. Excludes bundles and sale-priced items.";
}

export function discountHint(now = new Date()): string {
  if (jan10Active(now)) {
    return "Enter JAN10 for 10% off. Valid through January 31, 2027. Excludes bundles and sale-priced items. Free shipping when your subtotal is $45 or more after discounts. JAN10 and WELCOME10 cannot be combined.";
  }
  return "First order? Enter WELCOME10 for 10% off. First orders only. Excludes bundles and sale-priced items. Free shipping when your subtotal is $45 or more after discounts.";
}

export function homeHeroSupport(now = new Date()): string {
  if (jan10Active(now)) {
    return "Shop affordable storage, kitchen essentials, and home decor. Use JAN10 for 10% off through January 31.";
  }
  return "Shop affordable storage, kitchen essentials, and home decor. Get 10% off your first order with WELCOME10.";
}

export function homeMeta(now = new Date()): { title: string; description: string; ogDescription: string } {
  if (jan10Active(now)) {
    return {
      title: "Affordable Home Goods & Storage | True Corner Home",
      description:
        "Start the new year with affordable storage, kitchen essentials, and decor. Use JAN10 for 10% off in January. Free shipping on orders of $45+.",
      ogDescription:
        "Start the year with a more organized home. Use JAN10 for 10% off through January 31 on eligible items. Free shipping on orders of $45+.",
    };
  }
  return {
    title: "Affordable Home Goods & Storage | True Corner Home",
    description:
      "Refresh your home with affordable storage, kitchen essentials, and decor. Get 10% off your first order with WELCOME10. Free shipping on orders of $45+.",
    ogDescription:
      "Affordable storage, kitchen essentials, and home decor. New customers save 10% with WELCOME10. Free shipping on orders of $45+.",
  };
}

export const HOME_OG_TITLE = "A Fresh Start at Home | True Corner Home";
export const HOME_OG_ALT =
  "A bright living space with plants, wood furniture, and a woven basket | True Corner Home";
