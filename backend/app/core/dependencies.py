from typing import Optional
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import get_settings
from app.core.security import get_jwt_verifier, TokenPayload
from app.core.exceptions import AuthenticationError, AuthorizationError
from app.database.session import get_db
from app.models.user import User
from app.models.seller import Seller
from sqlalchemy import select


async def get_current_user_token(
    authorization: Optional[str] = Header(None),
) -> TokenPayload:
    """Extract and verify JWT token from Authorization header."""
    if not authorization:
        raise AuthenticationError("Missing Authorization header")

    try:
        scheme, token = authorization.split(" ", 1)
        if scheme.lower() != "bearer":
            raise AuthenticationError("Invalid authentication scheme")
    except ValueError:
        raise AuthenticationError("Invalid Authorization header format")

    verifier = get_jwt_verifier()
    try:
        payload = await verifier.verify_token(token)
        return TokenPayload(payload)
    except Exception as e:
        raise AuthenticationError(f"Invalid token: {str(e)}")


async def get_current_user(
    token: TokenPayload = Depends(get_current_user_token),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Get current user from database."""
    user_id = token.sub
    if not user_id:
        raise AuthenticationError("Token missing user identifier")

    result = await db.execute(select(User).where(User.supabase_user_id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise AuthenticationError("User not found")

    if not user.is_active:
        raise AuthorizationError("Account is deactivated")

    return user


async def get_optional_user(
    authorization: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db),
) -> Optional[User]:
    """Get current user if authenticated, otherwise None."""
    if not authorization:
        return None

    try:
        return await get_current_user(await get_current_user_token(authorization), db)
    except (AuthenticationError, AuthorizationError):
        return None


def require_customer(user: User = Depends(get_current_user)) -> User:
    """Require CUSTOMER role."""
    if user.role != "CUSTOMER" and user.role != "ADMIN":
        raise AuthorizationError("Customer access required")
    return user


def require_seller(user: User = Depends(get_current_user)) -> User:
    """Require SELLER role."""
    if user.role != "SELLER" and user.role != "ADMIN":
        raise AuthorizationError("Seller access required")
    return user


async def require_verified_seller(
    user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
) -> Seller:
    """Require verified (APPROVED) seller with profile."""
    result = await db.execute(select(Seller).where(Seller.user_id == user.id))
    seller = result.scalar_one_or_none()

    if not seller:
        raise AuthorizationError("Seller profile not found")

    if seller.verification_status != "APPROVED":
        raise AuthorizationError(f"Seller not verified (status: {seller.verification_status})")

    if seller.is_suspended:
        raise AuthorizationError("Seller account is suspended")

    return seller


def require_admin(user: User = Depends(get_current_user)) -> User:
    """Require ADMIN role."""
    if user.role != "ADMIN":
        raise AuthorizationError("Admin access required")
    return user


# Type aliases for common dependency combinations
CurrentUser = User
VerifiedSeller = Seller
AdminUser = User