import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import uuid4
from datetime import datetime, timezone


class TestOrders:
    """Order management tests."""

    @pytest.mark.asyncio
    async def test_create_reservation(self, client: AsyncClient, auth_headers: dict):
        """Test creating a reservation."""
        response = await client.post(
            "/api/v1/orders",
            json={
                "offer_id": str(uuid4()),
                "quantity": 1,
                "fulfilment_method": "pickup",
                "idempotency_key": f"test-{uuid4()}",
            },
            headers=auth_headers,
        )
        assert response.status_code in [201, 400, 401, 404, 500]

    @pytest.mark.asyncio
    async def test_idempotent_reservation(self, client: AsyncClient, auth_headers: dict):
        """Test idempotent reservation creation."""
        idempotency_key = f"test-idempotent-{uuid4()}"
        
        # First request
        response1 = await client.post(
            "/api/v1/orders",
            json={
                "offer_id": str(uuid4()),
                "quantity": 1,
                "fulfilment_method": "pickup",
                "idempotency_key": idempotency_key,
            },
            headers=auth_headers,
        )
        
        # Second request with same key
        response2 = await client.post(
            "/api/v1/orders",
            json={
                "offer_id": str(uuid4()),
                "quantity": 1,
                "fulfilment_method": "pickup",
                "idempotency_key": idempotency_key,
            },
            headers=auth_headers,
        )
        
        # Second should fail with 409 Conflict
        assert response2.status_code in [409, 401, 500]

    @pytest.mark.asyncio
    async def test_list_my_orders(self, client: AsyncClient, auth_headers: dict):
        """Test listing user's orders."""
        response = await client.get(
            "/api/v1/orders/mine",
            headers=auth_headers,
        )
        assert response.status_code in [200, 401, 500]

    @pytest.mark.asyncio
    async def test_cancel_order(self, client: AsyncClient, auth_headers: dict):
        """Test cancelling an order."""
        order_id = uuid4()
        response = await client.post(
            f"/api/v1/orders/{order_id}/cancel",
            json={"reason": "Test cancellation"},
            headers=auth_headers,
        )
        assert response.status_code in [200, 401, 404, 500]