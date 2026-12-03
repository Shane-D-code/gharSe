from fastapi import APIRouter
from app.core.config import get_settings
from app.api.v1 import (
    auth,
    users,
    customers,
    sellers,
    cravings,
    clusters,
    offers,
    orders,
    batches,
    listings,
    food_drops,
    reviews,
    complaints,
    admin,
    integrations,
)

settings = get_settings()

api_router = APIRouter(prefix=settings.API_V1_PREFIX)

# Auth
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])

# Users
api_router.include_router(users.router, prefix="/users", tags=["users"])

# Customers
api_router.include_router(customers.router, prefix="/customers", tags=["customers"])

# Sellers
api_router.include_router(sellers.router, prefix="/sellers", tags=["sellers"])

# Cravings
api_router.include_router(cravings.router, prefix="/cravings", tags=["cravings"])

# Clusters (Demand Circles)
api_router.include_router(clusters.router, prefix="/clusters", tags=["clusters"])

# Offers
api_router.include_router(offers.router, prefix="/offers", tags=["offers"])

# Orders
api_router.include_router(orders.router, prefix="/orders", tags=["orders"])

# Batches
api_router.include_router(batches.router, prefix="/batches", tags=["batches"])

# Listings (Everyday Kitchen)
api_router.include_router(listings.router, prefix="/listings", tags=["listings"])

# Food Drops
api_router.include_router(food_drops.router, prefix="/drops", tags=["food-drops"])

# Reviews
api_router.include_router(reviews.router, prefix="/reviews", tags=["reviews"])

# Complaints
api_router.include_router(complaints.router, prefix="/complaints", tags=["complaints"])

# Admin
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])

# Integrations
api_router.include_router(integrations.router, prefix="/integrations", tags=["integrations"])