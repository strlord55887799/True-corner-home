# True Corner Home

Online shop for Dan Mitchell / Mitchell Builders LLC in Cedar Lake, Indiana.

## Edit products and prices

All catalog data lives in `data/products.json`.

Each product has:

- `name`
- `price`
- `description`
- `category`
- `image`
- `inStock`

Set `inStock` to `false` to mark an item unavailable. Items with `"placeholder": true` are starter listings Dan can rewrite or delete.

Bundles are in the same file under `bundles`. Shipping rates are in `store.shippingFlatRate` and `store.freeShippingOver`.

Product photos live in `public/products/`. Point `image` at a file such as `/products/tape-measure.jpg`.

Builder Tips articles live in `data/articles.json`.

## Payments

The shop runs in demo mode until `STRIPE_SECRET_KEY` is set. Demo orders are saved and no card is charged.

To take real payments, add a Stripe secret key for the published app. After the key is in place, checkout sends customers to Stripe Checkout.

## Owner orders

Orders and contact messages are listed at `/orders`. That page is limited to a signed-in shop owner.
