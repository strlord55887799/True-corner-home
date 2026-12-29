import { cents } from "./catalog";
import type { PricedCart } from "./checkout";

export function checkoutLineItems(priced: PricedCart) {
  return [
    ...priced.items.map((item) => ({
      quantity: 1,
      price_data: {
        currency: "usd" as const,
        unit_amount: cents(item.lineTotal),
        product_data: { name: item.quantity > 1 ? `${item.name} × ${item.quantity}` : item.name },
      },
    })),
    ...(priced.shipping > 0
      ? [
          {
            quantity: 1,
            price_data: {
              currency: "usd" as const,
              unit_amount: cents(priced.shipping),
              product_data: { name: "Shipping" },
            },
          },
        ]
      : []),
  ];
}
