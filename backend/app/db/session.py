"""Lazy connection setup; the liveness endpoint does not require PostgreSQL."""

from functools import lru_cache
from typing import Iterator

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.core.config import get_settings


@lru_cache
def get_engine() -> Engine:
    database_url = get_settings().database_url
    if database_url is None:
        raise RuntimeError("Configure DATABASE_URL before using database operations")
    return create_engine(database_url.get_secret_value(), pool_pre_ping=True)


def get_session() -> Iterator[Session]:
    # Business services own transactions; this dependency never commits implicitly.
    with Session(get_engine()) as session:
        yield session
