# Voice Wear

Clothing e-commerce project using one Next.js application and one modular FastAPI backend.
Repository: `git@github.com:Anandha-scraper/Voice-Wear.git`.

## Current status

The local project structure is scaffolded. Next.js routes render clearly labeled starter sections; FastAPI provides `/api/v1/health` and composed module routers. Database session/migration setup is present, but no domain tables or commerce endpoints are implemented. Authentication, payments, uploads, shipping and admin permissions remain planned. No real transactions or customer data access are enabled.

## Project structure

```text
frontend/
  src/app/                 Storefront and admin routes/layouts
  src/features/            Feature folders with parts/components/styles/hooks/api/types
  src/components/          Shared UI and layout components
  src/lib/                 Shared display helpers and future server transport
  src/styles/              Global styles and design tokens
  tests/                   Unit/E2E scenario locations
backend/
  app/core/                Typed settings
  app/db/                  SQLAlchemy base, session and model discovery
  app/modules/             Twelve business modules, each with its own layers
  app/integrations/        Razorpay, Shiprocket, S3, SES and Cognito adapter locations
  app/tasks/               Durable task implementation location
  migrations/              Alembic environment and future schema revisions
  tests/                   Unit/integration/contract scenario locations
docs/                      Architecture, contracts, workflow and 17 use cases
.github/                   PR template and scaffold validation workflow
```

Feature subfolders reserve their responsibility as described in the frontend documentation. Backend layer files contain explicit scaffold docstrings; they do not pretend to implement store behavior. Optional live design editing has not been added.

## Start frontend

Requires Node.js 22 and npm. From the repository root:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

After the dependency lockfile is created, use `npm ci` for repeat installs.

## Start backend

Requires Python 3.12 or newer. In another terminal:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install '.[dev]'
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Liveness: `http://localhost:8000/api/v1/health`. API schema: `http://localhost:8000/docs`.
The health endpoint does not require a database and does not claim provider readiness.

Set a valid PostgreSQL `DATABASE_URL` in backend `.env` before database operations:

```bash
alembic upgrade head
```

No table revisions exist yet. Add reviewed migrations with implemented models. Provider settings in `.env.example` are placeholders and adapters are not connected. Never commit real credentials or place them in repository URLs.

## Validation

Frontend: `npm run lint`, `npm run typecheck`, `npm run build`.
Backend: `ruff check .` and `python -m compileall -q app migrations` after installing development dependencies.
Domain tests, PostgreSQL concurrency scenarios and browser E2E should be added with the relevant business features; they are not implemented yet.

## Documentation

- [Frontend](docs/frontend.md) — routes, features, components and styles.
- [Backend](docs/backend.md) — modules, database, integrations and engineering rules.
- [GitHub](docs/github.md) — branches, pull requests and automated checks.
- [Project features](docs/features.md) — customer/admin behavior and implementation order.
