
from datetime import datetime, timezone

from fastapi import HTTPException

from app.core.supabase import supabase_admin_request
from app.services.token_encryption import decrypt_github_token


async def get_connected_github_connection(
    user_id: str,
    connection_id: str | None = None
) -> dict:
    """
    Retrieve a GitHub connection belonging to the logged-in user.
    Returns the connection ID, username, and decrypted access token.
    """

    params = {
        "select": (
            "id,github_username,encrypted_access_token,"
            "token_expires_at"
        ),
        "user_id": f"eq.{user_id}"
    }

    if connection_id:
        params["id"] = f"eq.{connection_id}"
    else:
        params["order"] = "updated_at.desc"
        params["limit"] = "1"

    connections = await supabase_admin_request(
        table="github_connections",
        method="GET",
        params=params
    )

    if not connections:
        raise HTTPException(
            status_code=404,
            detail="GitHub account is not connected. Please connect GitHub first."
        )

    connection = connections[0]

    encrypted_token = connection.get("encrypted_access_token")

    if not encrypted_token:
        raise HTTPException(
            status_code=404,
            detail="GitHub access token was not found. Please reconnect GitHub."
        )

    expires_at = connection.get("token_expires_at")

    if expires_at:
        expiry_time = datetime.fromisoformat(
            expires_at.replace("Z", "+00:00")
        )

        if expiry_time <= datetime.now(timezone.utc):
            raise HTTPException(
                status_code=401,
                detail="GitHub access token has expired. Please reconnect GitHub."
            )

    try:
        access_token = decrypt_github_token(encrypted_token)
    except ValueError:
        raise HTTPException(
            status_code=500,
            detail="Unable to decrypt GitHub token. Check backend encryption configuration."
        )

    return {
        "connection_id": connection["id"],
        "github_username": connection["github_username"],
        "access_token": access_token
    }


async def get_connected_github_token(
    user_id: str,
    connection_id: str | None = None
) -> str:
    """
    Backward-compatible helper for existing routes.
    """

    connection = await get_connected_github_connection(
        user_id,
        connection_id
    )

    return connection["access_token"]
