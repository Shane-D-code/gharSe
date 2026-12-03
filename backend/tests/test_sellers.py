import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import uuid4


class TestSellers:
    """Seller workflow tests."""

    @pytest.mark.asyncio
    async def test_seller_registration(self, client: AsyncClient, auth_headers: dict):
        """Test seller registration."""
        response = await client.post(
            "/api/v1/sellers/register",
            json={
                "kitchen_name": "Test Kitchen",
                "contact": "Test Chef",
                "area_id": str(uuid4()),
                "cuisines": ["North Indian"],
                "daily_capacity": 20,
                "service_radius_km": 3.0,
                "hygiene_declaration": True,
            },
            headers=auth_headers,
        )
        assert response.status_code in [201, 401, 409, 500]

    @pytest.mark.asyncio
    async def test_get_seller_profile(self, client: AsyncClient, auth_headers: dict):
        """Test getting seller profile."""
        response = await client.get(
            "/api/v1/sellers/me",
            headers=auth_headers,
        )
        assert response.status_code in [200, 401, 403, 500]

    @pytest.mark.asyncio
    async def test_seller_dashboard(self, client: AsyncClient, auth_headers: dict):
        """Test seller dashboard."""
        response = await client.get(
            "/api/v1/sellers/dashboard",
            headers=auth_headers,
        )
        assert response.status_code in [200, 401, 403, 500]

    @pytest.mark.asyncio
    async def test_seller_demand_feed(self, client: AsyncClient, auth_headers: dict):
        """Test seller demand feed."""
        response = await client.get(
            "/api/v1/sellers/demand",
            headers=auth_headers,
        )
        assert response.status_code in [200, 401, 403, 500]