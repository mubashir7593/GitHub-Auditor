
# import httpx

# from fastapi import HTTPException, status

# from app.core.config import settings


# async def supabase_request(
#     table: str,
#     method: str = "GET",
#     headers: dict | None = None,
#     params: dict | None = None,
#     data: dict | list | None = None
# ):
#     """Send a database request using the authenticated user's JWT."""

#     if not settings.supabase_url:
#         raise HTTPException(
#             status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
#             detail="Supabase URL is not configured"
#         )

#     url = (
#         f"{settings.supabase_url.rstrip('/')}"
#         f"/rest/v1/{table}"
#     )

#     try:
#         async with httpx.AsyncClient(timeout=20.0) as client:
#             response = await client.request(
#                 method=method,
#                 url=url,
#                 headers=headers,
#                 params=params,
#                 json=data
#             )

#         if response.status_code >= 400:
#             print("SUPABASE ERROR STATUS:", response.status_code)
#             print("SUPABASE ERROR DETAILS:", response.text)

#             raise HTTPException(
#                 status_code=response.status_code,
#                 detail="Supabase database request failed"
#             )

#         if not response.content:
#             return None

#         return response.json()

#     except httpx.RequestError:
#         raise HTTPException(
#             status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
#             detail="Unable to connect to Supabase database"
#         )


# async def supabase_admin_request(
#     table: str,
#     method: str = "GET",
#     params: dict | None = None,
#     data: dict | list | None = None
# ):
#     """
#     Send a backend-only database request using the Supabase Secret key.

#     This elevated request bypasses Row Level Security.
#     Always validate the user's identity and filter records by user_id.
#     """

#     if not settings.supabase_url:
#         raise HTTPException(
#             status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
#             detail="Supabase URL is not configured"
#         )

#     secret_key = (
#         settings.supabase_secret_key.get_secret_value()
#     )

#     url = (
#         f"{settings.supabase_url.rstrip('/')}"
#         f"/rest/v1/{table}"
#     )

#     headers = {
#         "apikey": secret_key,
#         "Content-Type": "application/json",
#         "Prefer": "return=representation"
#     }

#     try:
#         async with httpx.AsyncClient(timeout=20.0) as client:
#             response = await client.request(
#                 method=method,
#                 url=url,
#                 headers=headers,
#                 params=params,
#                 json=data
#             )

#         if response.status_code >= 400:
#             print(
#                 "SUPABASE ADMIN ERROR STATUS:",
#                 response.status_code
#             )

#             raise HTTPException(
#                 status_code=response.status_code,
#                 detail="Supabase database request failed"
#             )

#         if not response.content:
#             return None

#         return response.json()

#     except httpx.RequestError:
#         raise HTTPException(
#             status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
#             detail="Unable to connect to Supabase database"
#         )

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
    """Send a database request using the authenticated user's JWT."""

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
            print("SUPABASE ERROR STATUS:", response.status_code)
            print("SUPABASE ERROR DETAILS:", response.text)

            raise HTTPException(
                status_code=response.status_code,
                detail="Supabase database request failed"
            )

        if not response.content:
            return None

        return response.json()

    except httpx.RequestError as exc:
        print("SUPABASE CONNECTION ERROR:", repr(exc))

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to connect to Supabase database"
        )


async def supabase_admin_request(
    table: str,
    method: str = "GET",
    params: dict | None = None,
    data: dict | list | None = None
):
    """
    Send a backend-only database request using the Supabase Secret key.

    This elevated request bypasses Row Level Security.
    Always validate the user's identity and filter records by user_id.
    """

    if not settings.supabase_url:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Supabase URL is not configured"
        )

    if not settings.supabase_secret_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Supabase Secret key is not configured"
        )

    secret_key = (
        settings.supabase_secret_key.get_secret_value()
    )

    url = (
        f"{settings.supabase_url.rstrip('/')}"
        f"/rest/v1/{table}"
    )

    headers = {
        "apikey": secret_key,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }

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
            print(
                "SUPABASE ADMIN ERROR STATUS:",
                response.status_code
            )
            print(
                "SUPABASE ADMIN ERROR DETAILS:",
                response.text
            )

            raise HTTPException(
                status_code=response.status_code,
                detail="Supabase database request failed"
            )

        if not response.content:
            return None

        return response.json()

    except httpx.RequestError as exc:
        print("SUPABASE ADMIN CONNECTION ERROR:", repr(exc))

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to connect to Supabase database"
        )
