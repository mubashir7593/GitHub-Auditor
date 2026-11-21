
import httpx

from fastapi import HTTPException, status

from app.core.config import settings


async def supabase_request(
    table: str,
    method: str = "GET",
    headers: dict | None = None,
    params: dict | None = None,
    data: dict | list | None = None
):
    """
    Send an authenticated request to a Supabase database table.
    """

    if not settings.supabase_url:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Supabase URL is not configured"
        )

    url = (
        f"{settings.supabase_url.rstrip('/')}"
        f"/rest/v1/{table}"
    )

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.request(
                method=method,
                url=url,
                headers=headers,
                params=params,
                json=data
            )

        if response.status_code >= 400:
            raise HTTPException(
                status_code=response.status_code,
                detail="Supabase database request failed"
            )

        if not response.content:
            return None

        return response.json()

    except httpx.RequestError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to connect to Supabase database"
        )
