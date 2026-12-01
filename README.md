# Malabar Code website

T-shirt shop in a minimal white "glass" design, built mobile-first.

Plain HTML, CSS and JavaScript. No build step and no server, so it runs on GitHub Pages as it is.

| Page | File |
| --- | --- |
| Home | `index.html` |
| Wardrobe (category rack you swipe through) | `rack.html` |
| Product, with "Find my size" | `product.html` |
| Bag | `bag.html` |
| Checkout | `checkout.html` |
| Order confirmation and my orders | `orders.html` |

The earlier virtual try-on site is kept in `legacy/` for reference. Nothing links to it.

## Set up your shop

Everything lives in **`data/catalog.js`**:

- **Products:** the products in the file now are **sample data**. Replace them with yours. Each colour has its own photos (`assets/products/...`) and stock per size. A colour with no photo shows a drawn tee in that colour.
- **Prices:** `price` is what the shopper pays and `mrp` is the crossed-out price. `null` shows "Price TBA".
- **Offers:** automatic discounts (no `code`) or coupon codes, for the whole store, a category or chosen products.
- **Settings:** fill these in before going live.
  - `whatsapp`: your number, digits only with country code (e.g. `919876543210`). **Orders reach you through this**, see below.
  - `upiId`: turns on the "Pay with a UPI app" button after an order.
  - `freeDeliveryAbove`, `deliveryFee`, `codFee`, `codEnabled`, `exchangeDays`.

## How orders work for now

There is no backend yet, so:

1. The bag, wishlist and orders are kept in the shopper's browser.
2. After placing an order the shopper taps **Send order on WhatsApp**. That opens WhatsApp with the full order (items, sizes, address, payment method) ready to send to you.
3. UPI: if `upiId` is set they can pay straight from their UPI app. Otherwise you send a payment request on WhatsApp. Check payments yourself before shipping.
4. Card and net banking show as "Coming soon".

The pincode check only checks the format. Real delivery dates need your courier's API.

## Next

- Admin panel (`admin/`), following the approved V2 design
- A real backend (database for products and orders, sign-in) and a payment gateway, so orders don't depend on WhatsApp

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

You can also open `index.html` directly in a browser.
