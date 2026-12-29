import { shippingFor } from "./money";

export type CheckoutQuote = {
  subtotal: number;
  discount: number;
  discountCode: string | null;
  shipping: number;
  total: number;
  message?: string;
};

export type DisplayedCartTotals = {
  subtotal: number;
  discount: number;
  discountCode: string | null;
  shipping: number;
  total: number;
  shippingBasis: number;
};

export function displayedCartTotals(
  merchandise: number,
  quote: CheckoutQuote | null,
  freeShippingOver: number,
  flatRate: number,
): DisplayedCartTotals {
  if (quote) {
    return {
      subtotal: Math.round((quote.subtotal + quote.discount) * 100) / 100,
      discount: quote.discount,
      discountCode: quote.discount > 0 ? quote.discountCode : null,
      shipping: quote.shipping,
      total: quote.total,
      shippingBasis: quote.subtotal,
    };
  }
  const shipping = shippingFor(merchandise, freeShippingOver, flatRate);
  return {
    subtotal: merchandise,
    discount: 0,
    discountCode: null,
    shipping,
    total: Math.round((merchandise + shipping) * 100) / 100,
    shippingBasis: merchandise,
  };
}
