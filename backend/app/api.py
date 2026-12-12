"""One API router composes all business modules; domain routes are not enabled yet."""

from fastapi import APIRouter

from app.modules.auth.router import router as auth_router
from app.modules.cart.router import router as cart_router
from app.modules.catalog.router import router as catalog_router
from app.modules.customisation.router import router as customisation_router
from app.modules.inventory.router import router as inventory_router
from app.modules.notifications.router import router as notifications_router
from app.modules.orders.router import router as orders_router
from app.modules.payments.router import router as payments_router
from app.modules.shipping.router import router as shipping_router
from app.modules.store.router import router as store_router
from app.modules.uploads.router import router as uploads_router
from app.modules.users.router import router as users_router

router = APIRouter()

router.include_router(auth_router)
router.include_router(cart_router)
router.include_router(catalog_router)
router.include_router(customisation_router)
router.include_router(inventory_router)
router.include_router(notifications_router)
router.include_router(orders_router)
router.include_router(payments_router)
router.include_router(shipping_router)
router.include_router(store_router)
router.include_router(uploads_router)
router.include_router(users_router)
