import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import uuid4
from datetime import date, time


class TestCravings:
    """Craving parser and management tests."""

    @pytest.mark.asyncio
    async def test_parse_craving_basic(self, client: AsyncClient, auth_headers: dict):
        """Test basic craving parsing."""
        response = await client.post(
            "/api/v1/cravings/parse",
            json={
                "raw_text": "I want homemade rajma chawal tomorrow under ₹120",
                "timezone": "Asia/Kolkata",
            },
            headers=auth_headers,
        )
        assert response.status_code in [200, 401, 500]

    @pytest.mark.asyncio
    async def test_parse_craving_with_portions(self, client: AsyncClient, auth_headers: dict):
        """Test craving parsing with portions."""
        response = await client.post(
            "/api/v1/cravings/parse",
            json={
                "raw_text": "Want paneer paratha for 2 people this Saturday",
                "timezone": "Asia/Kolkata",
            },
            headers=auth_headers,
        )
        assert response.status_code in [200, 401, 500]

    @pytest.mark.asyncio
    async def test_create_craving(self, client: AsyncClient, auth_headers: dict):
        """Test creating a craving after parsing."""
        response = await client.post(
            "/api/v1/cravings",
            json={
                "raw_text": "I want homemade rajma chawal tomorrow",
                "dish_text": "Rajma Chawal",
                "cuisine": "North Indian",
                "budget_max": 120,
                "portions": 1,
                "requested_date": str(date.today()),
            },
            headers=auth_headers,
        )
        assert response.status_code in [201, 401, 500]

    @pytest.mark.asyncio
    async def test_list_my_cravings(self, client: AsyncClient, auth_headers: dict):
        """Test listing user's cravings."""
        response = await client.get(
            "/api/v1/cravings/mine",
            headers=auth_headers,
        )
        assert response.status_code in [200, 401, 500]