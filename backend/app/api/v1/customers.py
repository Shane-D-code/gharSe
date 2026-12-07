from typing import List
from fastapi import APIRouter

router = APIRouter(prefix="/customers", tags=["customers"])


@router.get("", response_model=List[dict])
async def list_customers():
    """List customers (placeholder)."""
    return []


@router.get("/{customer_id}", response_model=dict)
async def get_customer(customer_id: str):
    """Get customer by ID (placeholder)."""
    return {"id": customer_id, "name": "Customer", "role": "CUSTOMER"}