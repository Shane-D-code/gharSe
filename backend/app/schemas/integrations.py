from pydantic import BaseModel
from typing import List, Optional


class SwiggyCapabilityStatus(BaseModel):
    capability: str
    status: str  # LIVE, SIMULATED, NOT_CONNECTED
    details: Optional[str] = None


class SwiggyIntegrationStatus(BaseModel):
    connected: bool
    capabilities: List[SwiggyCapabilityStatus]
    server_url: Optional[str] = None
    last_checked: Optional[str] = None


class IntegrationAdapterResponse(BaseModel):
    id: str
    label: str
    description: str
    status: str  # simulated, not_connected, live
    capabilities: List[str]
    note: str