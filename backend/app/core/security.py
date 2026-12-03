import json
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional
from jose import jwt, JWTError
from jose.utils import base64url_decode
import httpx
from app.core.config import get_settings


class SupabaseJWTVerifier:
    """Verifies Supabase JWT tokens using JWKS endpoint."""

    def __init__(self):
        self.settings = get_settings()
        self._jwks_cache: Optional[Dict] = None
        self._jwks_fetched_at: Optional[datetime] = None
        self._cache_ttl = timedelta(hours=1)

    async def get_jwks(self) -> Dict:
        """Fetch and cache JWKS from Supabase."""
        now = datetime.now(timezone.utc)
        if (
            self._jwks_cache
            and self._jwks_fetched_at
            and (now - self._jwks_fetched_at) < self._cache_ttl
        ):
            return self._jwks_cache

        jwks_url = f"{self.settings.SUPABASE_URL}/auth/v1/.well-known/jwks.json"
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(jwks_url)
            response.raise_for_status()
            self._jwks_cache = response.json()
            self._jwks_fetched_at = now
            return self._jwks_cache

    def get_signing_key(self, jwks: Dict, kid: str) -> Optional[str]:
        """Extract RSA public key from JWKS for given key ID."""
        for key in jwks.get("keys", []):
            if key.get("kid") == kid:
                return jwt.algorithms.RSAAlgorithm.from_jwk(json.dumps(key))
        return None

    async def verify_token(self, token: str) -> Dict[str, Any]:
        """Verify Supabase JWT and return payload."""
        try:
            # Get unverified header to find key ID
            unverified_header = jwt.get_unverified_header(token)
            kid = unverified_header.get("kid")
            if not kid:
                raise JWTError("Token missing key ID")

            # Fetch JWKS and get signing key
            jwks = await self.get_jwks()
            signing_key = self.get_signing_key(jwks, kid)
            if not signing_key:
                raise JWTError(f"Signing key not found for kid: {kid}")

            # Verify and decode
            payload = jwt.decode(
                token,
                signing_key,
                algorithms=["RS256"],
                audience=self.settings.SUPABASE_JWT_AUDIENCE,
                issuer=self.settings.SUPABASE_JWT_ISSUER or f"{self.settings.SUPABASE_URL}/auth/v1",
                options={"verify_exp": True},
            )
            return payload

        except JWTError as e:
            raise JWTError(f"Token verification failed: {str(e)}")


class TokenPayload:
    """Parsed token payload with typed access."""

    def __init__(self, payload: Dict[str, Any]):
        self._payload = payload

    @property
    def sub(self) -> str:
        return self._payload.get("sub", "")

    @property
    def email(self) -> Optional[str]:
        return self._payload.get("email")

    @property
    def phone(self) -> Optional[str]:
        return self._payload.get("phone")

    @property
    def role(self) -> str:
        # Check app_metadata first, then user_metadata
        app_metadata = self._payload.get("app_metadata", {})
        user_metadata = self._payload.get("user_metadata", {})
        return app_metadata.get("role") or user_metadata.get("role") or "CUSTOMER"

    @property
    def exp(self) -> Optional[int]:
        return self._payload.get("exp")

    @property
    def iat(self) -> Optional[int]:
        return self._payload.get("iat")

    @property
    def aud(self) -> Optional[str]:
        return self._payload.get("aud")

    @property
    def raw(self) -> Dict[str, Any]:
        return self._payload


# Global verifier instance
_jwt_verifier: Optional[SupabaseJWTVerifier] = None


def get_jwt_verifier() -> SupabaseJWTVerifier:
    global _jwt_verifier
    if _jwt_verifier is None:
        _jwt_verifier = SupabaseJWTVerifier()
    return _jwt_verifier