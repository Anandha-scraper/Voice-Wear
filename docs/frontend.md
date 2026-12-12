# Frontend

One Next.js App Router application serves the storefront and admin panel. Stack: React, TypeScript, Tailwind CSS and CSS Modules.

## Structure

```text
frontend/
  src/
    app/                    URL routes, layouts, loading and error boundaries
      (storefront)/         Store layout; group name is excluded from URLs
      admin/                Separate admin routes and layout
    features/               UI grouped by business feature
      <feature>/
        parts/              Large page sections
        components/         Smaller UI specific to this feature
        styles/             Feature CSS Modules
        hooks/              Client state and interactions
        api/                Feature-specific API requests
        types/              Feature view models and types
    components/
      ui/                   Shared UI primitives
      layout/               StoreHeader, StoreFooter, AdminSidebar
    lib/                    Shared formatting and future API/session helpers
    styles/                 Global CSS and shared design tokens
    types/                  Future generated API contracts
  public/                   Checked-in brand assets
  tests/                    Future unit and browser scenarios
  .env.example              Safe configuration examples
```

## Routes and features

| Routes | Feature folder |
|---|---|
| `/` | `home` |
| `/products` | `catalog` |
| `/products/[slug]` | `product-details` |
| `/customise/[variantId]` | `customisation` |
| `/cart` | `cart` |
| `/checkout` | `checkout` |
| `/account`, `/account/addresses`, `/account/orders`, `/account/orders/[orderId]` | `account` |
| `/admin` | `admin-dashboard` |
| `/admin/products`, `/admin/products/[productId]` | `admin-products` |
| `/admin/inventory` | `admin-inventory` |
| `/admin/orders`, `/admin/orders/[orderId]` | `admin-orders` |
| `/admin/customers` | `admin-customers` |
| `/admin/settings` | `admin-settings` |

A route composes a screen; a part is a substantial section such as a product gallery or checkout summary. A feature component is smaller, such as a size selector. Shared UI belongs in `src/components` when multiple features actually reuse it.

For product details, `page.tsx` composes parts; future `PurchasePanel` and `ProductGallery` belong in `parts/`, `VariantSelector` in `components/`, `useVariantSelection` in `hooks/` and product requests in `api/`. The existing `ProductDetailsContent` is a clearly labeled starter section.

## Rules

- Use Server Components for initial reads; Client Components for selection, upload progress and checkout interactions.
- Use Tailwind for ordinary layout; add CSS Modules under feature `styles/` for custom effects. Global styles and tokens stay in `src/styles/`.
- Pages and hooks display server-calculated amounts; they do not decide final prices, stock or permissions.
- Keep tokens and secrets server-side. Future session handling should forward authenticated requests to FastAPI through restricted transport.
- Admin layouts are presentation boundaries. FastAPI must independently authorize every protected action.
- Keep customer/admin data out of shared caches. Include loading, empty, failure and accessible keyboard states as features are implemented.
- Add files only when needed. Empty feature subfolders reserve the requested structure; they do not represent implemented behavior.

Current status: 18 route pages render starter sections. Authentication, API transport and commerce interactions are not implemented.
