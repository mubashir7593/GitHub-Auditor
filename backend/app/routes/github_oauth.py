
import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode

import httpx

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import RedirectResponse

from app.core.config import settings
from app.core.security import get_current_user
from app.core.supabase import supabase_admin_request
from app.services.token_encryption import encrypt_github_token


router = APIRouter(
    prefix="/github",
    tags=["GitHub OAuth"]
)

FRONTEND_URL = "http://localhost:3000"


def hash_oauth_state(state: str) -> str:
    """Create a keyed hash of the OAuth state."""

    secret = (
        settings.github_oauth_state_secret
        .get_secret_value()
        .encode()
    )

    return hmac.new(
        secret,
        state.encode(),
        hashlib.sha256
    ).hexdigest()


@router.get("/login")
async def github_login(
    current_user: dict = Depends(get_current_user)
):
    """Start GitHub OAuth for an authenticated application user."""

    if not settings.github_client_id:
        raise HTTPException(
            status_code=500,
            detail="GitHub Client ID is not configured"
        )

    state = secrets.token_urlsafe(32)
    state_hash = hash_oauth_state(state)

    expires_at = (
        datetime.now(timezone.utc) + timedelta(minutes=10)
    ).isoformat()

    await supabase_admin_request(
        table="github_oauth_states",
        method="POST",
        data={
            "state_hash": state_hash,
            "user_id": current_user["id"],
            "expires_at": expires_at
        }
    )

    authorization_params = {
        "client_id": settings.github_client_id,
        "redirect_uri": settings.github_redirect_uri,
        "scope": "repo",
        "state": state
    }

    authorization_url = (
        "https://github.com/login/oauth/authorize?"
        + urlencode(authorization_params)
    )

    return {
        "success": True,
        "authorization_url": authorization_url
    }


@router.get("/callback")
async def github_callback(
    code: str | None = Query(default=None),
    state: str | None = Query(default=None),
    error: str | None = Query(default=None)
):
    """Handle GitHub's OAuth callback."""

    if error or not code or not state:
        return RedirectResponse(
            f"{FRONTEND_URL}/?github=error"
        )

    state_hash = hash_oauth_state(state)

    state_records = await supabase_admin_request(
        table="github_oauth_states",
        method="GET",
        params={
            "select": "state_hash,user_id,expires_at",
            "state_hash": f"eq.{state_hash}",
            "expires_at": f"gt.{datetime.now(timezone.utc).isoformat()}"
        }
    )

    if not state_records:
        return RedirectResponse(
            f"{FRONTEND_URL}/?github=invalid_state"
        )

    state_record = state_records[0]
    user_id = state_record["user_id"]

    # Delete the state immediately so it cannot be reused.
    await supabase_admin_request(
        table="github_oauth_states",
        method="DELETE",
        params={
            "state_hash": f"eq.{state_hash}"
        }
    )

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:

            # Exchange authorization code for GitHub access token.
            token_response = await client.post(
                "https://github.com/login/oauth/access_token",
                headers={
                    "Accept": "application/json"
                },
                json={
                    "client_id": settings.github_client_id,
                    "client_secret": (
                        settings.github_client_secret
                        .get_secret_value()
                    ),
                    "code": code,
                    "redirect_uri": settings.github_redirect_uri
                }
            )

            token_response.raise_for_status()
            token_data = token_response.json()

            access_token = token_data.get("access_token")

            if not access_token:
                raise ValueError(
                    "GitHub did not return an access token"
                )

            # Verify token and retrieve GitHub account.
            user_response = await client.get(
                "https://api.github.com/user",
                headers={
                    "Authorization": f"Bearer {access_token}",
                    "Accept": "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28"
                }
            )

            user_response.raise_for_status()
            github_user = user_response.json()

        # Encrypt tokens before database storage.
        encrypted_access_token = encrypt_github_token(
            access_token
        )

        refresh_token = token_data.get("refresh_token")

        encrypted_refresh_token = (
            encrypt_github_token(refresh_token)
            if refresh_token else None
        )

        expires_in = token_data.get("expires_in")

        token_expires_at = None

        if expires_in:
            token_expires_at = (
                datetime.now(timezone.utc)
                + timedelta(seconds=int(expires_in))
            ).isoformat()

        scopes = token_data.get("scope", "")

        if isinstance(scopes, str):
            scopes = [
                scope
                for scope in scopes.split(",")
                if scope
            ]

        connection_data = {
            "user_id": user_id,
            "github_user_id": github_user["id"],
            "github_username": github_user["login"],
            "encrypted_access_token": encrypted_access_token,
            "encrypted_refresh_token": encrypted_refresh_token,
            "token_scopes": scopes,
            "token_expires_at": token_expires_at,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }

        # Find this specific GitHub account for this website user.
        existing_connections = await supabase_admin_request(
            table="github_connections",
            method="GET",
            params={
                "select": "id",
                "user_id": f"eq.{user_id}",
                "github_user_id": f"eq.{github_user['id']}"
            }
        )

        if existing_connections:

            # Update only the matching GitHub account.
            connection_id = existing_connections[0]["id"]

            await supabase_admin_request(
                table="github_connections",
                method="PATCH",
                params={
                    "id": f"eq.{connection_id}",
                    "user_id": f"eq.{user_id}"
                },
                data=connection_data
            )

        else:

            # Insert a new GitHub account.
            await supabase_admin_request(
                table="github_connections",
                method="POST",
                data=connection_data
            )

        return RedirectResponse(
            f"{FRONTEND_URL}/repositories?github=connected"
        )

    except (httpx.HTTPError, ValueError) as error:

        print("GITHUB OAUTH ERROR:", str(error))

        return RedirectResponse(
            f"{FRONTEND_URL}/?github=error"
        )
