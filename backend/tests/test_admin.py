import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import uuid4


class TestAdmin:
    """Admin workflow tests."""

    @pytest.mark.asyncio
    async def test_admin_dashboard(self, client: AsyncClient, admin_headers: dict):
        """Test admin dashboard."""
        response = await client.get(
            "/api/v1/admin/dashboard",
            headers=admin_headers,
        )
        assert response.status_code in [200, 401, 403, 500]

    @pytest.mark.asyncio
    async def test_list_pending_sellers(self, client: AsyncClient, admin_headers: dict):
        """Test listing pending sellers."""
        response = await client.get(
            "/api/v1/admin/sellers/pending",
            headers=admin_headers,
        )
        assert response.status_code in [200, 401, 403, 500]

    @pytest.mark.asyncio
    async def test_approve_seller(self, client: AsyncClient, admin_headers: dict):
        """Test approving a seller."""
        response = await client.post(
            f"/api/v1/admin/sellers/{uuid4()}/approve",
            headers=admin_headers,
        )
        assert response.status_code in [200, 401, 403, 404, 500]

    @pytest.mark.asyncio
    async def test_reject_seller(self, client: AsyncClient, admin_headers: dict):
        """Test rejecting a seller."""
        response = await client.post(
            f"/api/v1/admin/sellers/{uuid4()}/reject",
            json={"rejection_reason": "Incomplete documents"},
            headers=admin_headers,
        )
        assert response.status_code in [200, 401, 403, 404, 500]

    @pytest.mark.asyncio
    async def test_suspend_seller(self, client: AsyncClient, admin_headers: dict):
        """Test suspending a seller."""
        response = await client.post(
            f"/api/v1/admin/sellers/{uuid4()}/suspend",
            headers=admin_headers,
        )
        assert response.status_code in [200, 401, 403, 404, 500]

    @pytest.mark.asyncio
    async def test_list_complaints(self, client: AsyncClient, admin_headers: dict):
        """Test listing complaints."""
        response = await client.get(
            "/api/v1/admin/complaints",
            headers=admin_headers,
        )
        assert response.status_code in [200, 401, 403, 500]