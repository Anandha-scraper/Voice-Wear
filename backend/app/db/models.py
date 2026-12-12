"""Explicit domain model discovery for Alembic. Domain tables are not implemented yet."""

from app.modules.auth import models as auth_models
from app.modules.cart import models as cart_models
from app.modules.catalog import models as catalog_models
from app.modules.customisation import models as customisation_models
from app.modules.inventory import models as inventory_models
from app.modules.notifications import models as notifications_models
from app.modules.orders import models as orders_models
from app.modules.payments import models as payments_models
from app.modules.shipping import models as shipping_models
from app.modules.store import models as store_models
from app.modules.uploads import models as uploads_models
from app.modules.users import models as users_models

__all__ = [
    "auth_models", "cart_models", "catalog_models", "customisation_models",
    "inventory_models", "notifications_models", "orders_models", "payments_models",
    "shipping_models", "store_models", "uploads_models", "users_models",
]
