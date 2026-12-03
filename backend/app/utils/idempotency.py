import hashlib
import json
from typing import Any, Optional


def generate_idempotency_key(user_id: str, action: str, payload: dict) -> str:
    """Generate a deterministic idempotency key from user, action, and payload."""
    data = {
        "user_id": user_id,
        "action": action,
        "payload": payload,
    }
    serialized = json.dumps(data, sort_keys=True)
    return hashlib.sha256(serialized.encode()).hexdigest()[:32]


def validate_idempotency_key(key: str) -> bool:
    """Validate idempotency key format."""
    return len(key) == 32 and all(c in "0123456789abcdef" for c in key)