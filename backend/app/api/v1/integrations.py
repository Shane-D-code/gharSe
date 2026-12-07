from typing import List
from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_user
from app.core.config import get_settings
from app.schemas.integrations import SwiggyIntegrationStatus, IntegrationAdapterResponse

router = APIRouter()
settings = get_settings()


@router.get("/swiggy/status", response_model=SwiggyIntegrationStatus)
async def get_swiggy_status():
    """Get Swiggy MCP integration status."""
    capabilities = []

    if settings.SWIGGY_MCP_ENABLED:
        capabilities.append({
            "capability": "Restaurant Discovery",
            "status": "LIVE" if settings.SWIGGY_DISCOVERY_ENABLED else "NOT_CONNECTED",
        })
        capabilities.append({
            "capability": "Menu Lookup",
            "status": "LIVE" if settings.SWIGGY_MENU_LOOKUP_ENABLED else "NOT_CONNECTED",
        })
        capabilities.append({
            "capability": "Delivery Tracking",
            "status": "LIVE" if settings.SWIGGY_TRACKING_ENABLED else "NOT_CONNECTED",
        })
    else:
        capabilities = [
            {"capability": "Restaurant Discovery", "status": "SIMULATED"},
            {"capability": "Menu Lookup", "status": "SIMULATED"},
            {"capability": "Delivery Tracking", "status": "SIMULATED"},
        ]

    return SwiggyIntegrationStatus(
        connected=settings.SWIGGY_MCP_ENABLED,
        capabilities=capabilities,
        server_url=settings.SWIGGY_MCP_SERVER_URL,
        last_checked=None,
    )


@router.get("", response_model=List[IntegrationAdapterResponse])
async def list_integrations():
    """List all integration adapters."""
    return [
        IntegrationAdapterResponse(
            id="gharse-delivery",
            label="GharSe Home Delivery",
            description="Delivery fee, ETA and rider hand-off for home-chef orders.",
            status="simulated",
            capabilities=["Fee quote", "ETA", "Pickup hand-off"],
            note="Simulated locally. Adapter ready for a real courier API.",
        ),
        IntegrationAdapterResponse(
            id="gharse-location",
            label="Neighbourhood Location Service",
            description="Neighbourhood resolution used for demand circles and radius.",
            status="simulated",
            capabilities=["Area lookup", "Radius", "Demand grouping"],
            note="Four demo neighbourhoods are hard-coded; no GPS permission requested.",
        ),
        IntegrationAdapterResponse(
            id="gharse-payments",
            label="Payment Gateway",
            description="Reservation checkout and future UPI / card capture.",
            status="not_connected",
            capabilities=["Authorisation", "Refunds"],
            note="Checkout is simulated. No payment is processed in this prototype.",
        ),
        IntegrationAdapterResponse(
            id="gharse-order-status",
            label="Order Status Sync",
            description="Keeps customer tracking in sync with kitchen status.",
            status="simulated",
            capabilities=["Status events", "Timeline"],
            note="Shared app state is the source of truth for this demo.",
        ),
        IntegrationAdapterResponse(
            id="swiggy-mcp",
            label="Swiggy MCP",
            description="Future delivery tracking and merchant discovery via Swiggy MCP.",
            status="not_connected",
            capabilities=["Delivery partner tracking", "Restaurant & merchant discovery", "Payments (future consumer flow)"],
            note="No Swiggy MCP tool is connected in this build. Buttons are disabled and labelled simulated until credentials and tools are available.",
        ),
    ]