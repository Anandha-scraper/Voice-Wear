"""Voice Wear API entry point. Only liveness is implemented in this scaffold."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import router
from app.core.config import get_settings


def create_app() -> FastAPI:
    settings = get_settings()
    application = FastAPI(title="Voice Wear API", version="0.1.0")
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_allowed_origins,
        allow_credentials=False,
        allow_methods=["GET"],
        allow_headers=[],
    )
    application.include_router(router, prefix="/api/v1")

    @application.get("/api/v1/health", tags=["health"])
    def health() -> dict[str, str]:
        """Liveness only; does not claim database or provider readiness."""
        return {"status": "ok", "application": "voice-wear", "stage": "scaffold"}

    return application


app = create_app()
