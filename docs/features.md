# Project features

Voice Wear is a clothing store with customer artwork upload and a separate admin panel. This file describes intended behavior. The current code is a scaffold, not a functioning store.

## Customer features

| Feature | Expected behavior | Frontend / backend |
|---|---|---|
| Browse catalog | Filter visible products by category, size and color | `catalog` / `catalog` |
| Product details | View images, price, stock and select a size/color variant | `product-details` / `catalog`, `inventory` |
| Custom artwork | Upload a validated private file, add print instructions and attach the accepted revision to an item | `customisation` / `customisation`, `uploads`; S3 |
| Cart | Add/remove items and edit quantities; stock is checked again at checkout | `cart` / `cart` |
| Checkout/payment | Review server-calculated charges, create an order and pay through Razorpay | `checkout` / `orders`, `inventory`, `payments` |
| Account/orders | Manage addresses, view purchase history and delivery progress | `account` / `users`, `orders`, `shipping` |
| Cancellation/refund request | Submit a request and see the admin decision and independent refund progress | `account` / `orders`, `payments` |

## Admin features

| Feature | Expected behavior | Frontend / backend |
|---|---|---|
| Dashboard | View basic order and fulfilment queues | `admin-dashboard` / `orders`, `store` |
| Products | Create/edit products, categories, photos, variants and prices | `admin-products` / `catalog`, `uploads` |
| Inventory | View on-hand/reserved stock and make audited adjustments | `admin-inventory` / `inventory` |
| Artwork review | Inspect the exact submitted revision and approve/reject with a reason | `admin-orders` / `customisation`, `uploads` |
| Fulfilment | Process eligible paid orders and request shipping through Shiprocket | `admin-orders` / `orders`, `shipping` |
| Cancellations/refunds | Apply policy, block further fulfilment where appropriate and initiate bounded refunds | `admin-orders` / `orders`, `payments` |
| Customers/settings | View necessary customer details and maintain basic store information | `admin-customers`, `admin-settings` / `users`, `store` |

## Automatic behavior

The backend calculates totals and reserves stock, verifies payment signatures and captured state, safely processes duplicate/late webhooks, reconciles shipment tracking and queues confirmation emails through SES. Admins maintain catalog/stock, approve artwork and fulfilment, and decide policy-dependent cancellation/refund requests. Email delivery failure must not undo a confirmed payment.

Typical purchase: select variant → optionally attach validated artwork → add to cart → review charges/address → reserve stock and create order → verify payment → admin artwork/fulfilment review → Shiprocket shipment → delivery tracking.

## Implementation order

1. Catalog, variants, identity/permissions and protected admin product/stock management.
2. Cart, addresses, server pricing, order snapshots and atomic reservations.
3. Razorpay verification/webhooks, recovery and confirmation emails.
4. Private artwork upload, immutable design revisions and admin review.
5. Shiprocket fulfilment/tracking and cancellation/refund handling.

Artwork upload is confirmed scope. A live design editor with text/drag/preview is optional future work and would extend customisation after approval.

Before implementing affected flows, agree on guest checkout, tax/shipping charges, artwork formats/limits and approval timing, reservation expiry, cancellation/refund windows and returns/exchanges. INR and authenticated checkout are starting recommendations, not confirmed business policies.
