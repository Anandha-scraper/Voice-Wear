# Backend

One FastAPI application organized into business modules. Stack: Python, PostgreSQL, SQLAlchemy and Alembic. Modules share the application and database.

## Structure

```text
backend/
  app/
    main.py                 Application creation and liveness endpoint
    api.py                  Composes module routers under /api/v1
    core/                   Typed application settings
    db/                     SQLAlchemy base, session and model discovery
    modules/
      <module>/
        router.py           HTTP endpoints and dependencies
        schemas.py          Request/response validation
        models.py           Module-owned database tables
        service.py          Business rules and transaction ownership
        repository.py       Scoped queries and locking when required
    integrations/           Provider-specific adapters
    tasks/                  Future durable retries and background operations
  migrations/               Alembic configuration and future revisions
  tests/                    Future unit, integration and contract tests
  .env.example              Safe configuration examples
  pyproject.toml            Dependencies and tooling
```

## Module responsibilities

| Module | Owns |
|---|---|
| `auth` | Verified identity, active-user lookup and admin/owner permissions |
| `users` | Customer profiles and saved addresses |
| `catalog` | Products, categories, images and size/color variants |
| `inventory` | Stock, reservations, release/consumption and adjustment history |
| `cart` | Customer cart, quantities, revisions and attached design references |
| `customisation` | Artwork revisions, instructions and admin review |
| `uploads` | Upload authorization, content validation and private file access |
| `orders` | Checkout totals, purchase/address snapshots and order transitions |
| `payments` | Payment attempts, captured-payment verification, refunds and webhook records |
| `shipping` | Shipment operations, provider identifiers and tracking events |
| `notifications` | Transactional email intent, templates and attempts |
| `store` | Basic contact and validated policy settings |

Request flow: router validates HTTP input → service checks permissions/business rules and owns the transaction → repository queries or locks data → SQLAlchemy maps PostgreSQL records. Services call provider adapters when needed. Keep business logic out of route handlers and independent commits out of repositories used by one transaction.

Orders coordinates catalog, inventory and designs. Payments reports verified financial outcomes to orders. Shipping checks fulfilment eligibility. Customisation attaches only validated, owned uploads. Notifications follows committed business transitions.

## Integrations

| Adapter | Responsibility |
|---|---|
| `razorpay.py` | Provider Orders, signature verification and financial reconciliation |
| `shiprocket.py` | API authentication, shipment/AWB/pickup steps and tracking |
| `s3.py` | Constrained uploads, immutable accepted file references and authorized reads |
| `ses.py` | Transactional email transport |
| `cognito.py` | Proposed Cognito access-token validation |

Cognito establishes identity; local application permissions determine customer/admin access. The API must validate tokens and ownership, rather than trusting client-provided user IDs or roles. Provider adapters remain unconnected scaffold files.

## Data and engineering rules

- Store users/addresses, products/categories/variants, inventory/reservations, carts/items, orders/items, designs/files/reviews, payments/refunds, shipments/tracking, webhook records and notification/task records in PostgreSQL as each feature is implemented.
- Store file bytes in S3 and ownership/key/version metadata in PostgreSQL. Private artwork requires owner/admin authorization and short-lived access. Check actual file bytes, size and type; pin accepted content so pending upload grants cannot overwrite approved art.
- Calculate prices and totals server-side in integer minor units with currency. Freeze product, price, address and artwork details in each order so future catalog edits cannot rewrite a purchase.
- Reserve stock atomically at checkout, not on cart addition. Consume/release each reservation once and handle late payment capture after expiry explicitly.
- Verify Razorpay payment callbacks against stored order mappings and reconcile captured status. Authenticate webhooks using raw-body signatures; durably accept, deduplicate and process unordered events without state regression.
- Separate order, payment, fulfilment and refund states. Count pending refund commitments when enforcing captured-amount limits. Do not restock solely because money was refunded.
- Persist external operation intent and reconcile ambiguous timeouts before retrying shipment/refund creation. Keep provider calls outside database row-lock transactions.
- Keep credentials server-side and redact sensitive logs. Record admin actor/reason for important mutations.
- Use reviewed Alembic migrations and meaningful PostgreSQL concurrency, ownership and financial-state tests as business logic is added.

Current status: `/api/v1/health` is implemented as liveness only. Module layers, database session setup and migration environment are scaffolded. No domain endpoints, tables, provider connections or durable task runner exist yet.
