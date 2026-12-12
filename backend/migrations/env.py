"""Alembic uses the same metadata and DATABASE_URL as the application."""

from alembic import context
from sqlalchemy import create_engine, pool

from app.core.config import get_settings
from app.db import models  # noqa: F401
from app.db.base import Base

url = get_settings().database_url
if url is None:
    raise RuntimeError("Configure DATABASE_URL before running migrations")
target_metadata = Base.metadata

if context.is_offline_mode():
    context.configure(
        url=url.get_secret_value(), target_metadata=target_metadata,
        literal_binds=True, dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()
else:
    engine = create_engine(url.get_secret_value(), poolclass=pool.NullPool)
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()
