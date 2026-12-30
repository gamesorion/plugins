---
title: Purchases
group: Platform
description: Test payments, orders and a player's inventory.
keywords: payments iap shop buy stripe inventory monetization currency
---

> **Test only:** real payments are not available. Purchases work with Stripe's test cards, for products and testers that Orion has approved. For everyone else `capabilities.payments` is `false`.

## How it works

1. Your game shows products from the catalog.
2. The player buys, and Orion opens the payment page. Your game is paused.
3. Orion checks the payment and adds the product to the player's inventory.
4. Your game reads the inventory.

```js
if (context.capabilities.payments) {
  const [product] = await sdk.purchases.getCatalog();
  const order = await sdk.purchases.purchase({
    productId: product.id,
    requestId: crypto.randomUUID(),
  });
  // `order` is still pending. The inventory is what counts.
  const inventory = await sdk.purchases.restore();
}
```

> **Important:** never give a product because `purchase()` has resolved. Only the inventory shows what was paid.

## sdk.purchases.getCatalog() {0.3.0}

Lists products: `{ id, title, kind, quantity, amount, currency }`. `kind` is `consumable` or `permanent`. `amount` is in the smallest unit, so `499` with `usd` is $4.99.

## sdk.purchases.purchase({ productId, requestId }) {0.3.0}

Starts an order and resolves with `{ id, productId, status, sandbox }`. Keep `requestId` and repeat the call with it if you don't get an answer. Use a new one for a new purchase.

## sdk.purchases.getOrder(orderId) {0.3.0}

Resolves with the order. `status` is `pending`, `fulfilled`, `canceled`, `failed` or `reversed`. A pending order is checked with the payment service first.

## sdk.purchases.getInventory() {0.3.0}

Lists what the player owns: `{ productId, quantity, kind }`.

## sdk.purchases.restore() {0.3.0}

Checks open orders first and then lists the inventory. Call it when your game starts, because a payment can finish after the game was closed.

## sdk.purchases.consume({ productId, quantity, requestId }) {0.3.0}

Uses up consumable items, once per `requestId`, and resolves with the `quantity` that is left. Give the effect in your game after it resolves.

## Refunds

A refund takes the product out of the inventory. Permanent products are gone, and consumables are taken away as far as they are left. Always follow the inventory, not a copy in your save.

`sdk.getPayments()` resolves with the same object, and fails with `UNSUPPORTED` when purchases are off.
