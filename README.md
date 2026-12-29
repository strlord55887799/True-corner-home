# True Corner Home

Online shop for True Corner Home in Cedar Lake, Indiana.

## Edit products and prices

All catalog data lives in `data/products.json`.

Each product has:

- `name`
- `price`
- `description`
- `category`
- `image`
- `inStock`

Set `inStock` to `false` to mark an item unavailable. Supplier item numbers, product URLs, case packs, and unit costs live in `data/supplier.json` and are not shown on the public shop.

Bundles, if any, are in the same file under `bundles`. Shipping rates are in `store.shippingFlatRate` and `store.freeShippingOver`.

Product photos live in `public/products/`. Point `image` at a file such as `/products/tape-measure.jpg`.

Builder Tips articles live in `data/articles.json`.

## Payments

Production checkout requires `STRIPE_SECRET_KEY`. If that key is missing, checkout shows an error and records no order.

Local demo checkout stays available only when `NODE_ENV` is not `production` and `ALLOW_DEMO_CHECKOUT` is `1` or `true`. Demo orders are saved and no card is charged.

To take real payments, add a Stripe secret key for the published app. After the key is in place, checkout sends customers to Stripe Checkout.

Paid Stripe orders email the shop owner at `danmitchell085@gmail.com`. The subject starts with `True Corner Home new order` followed by the order id. Sending uses Resend and the `RESEND_API_KEY` app secret. If the email fails, the order is still saved.

## Owner orders

Orders and contact messages are listed at `/orders`. That page is limited to a signed-in shop owner.
