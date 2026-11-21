
from fastapi import APIRouter, Depends

from app.core.security import (
    get_current_user,
    get_supabase_headers
)
from app.core.supabase import supabase_request


router = APIRouter(
    prefix="/database",
    tags=["Database"]
)


@router.get("/repositories")
async def get_user_repositories(
    current_user: dict = Depends(get_current_user),
    headers: dict = Depends(get_supabase_headers)
):
    """
    Retrieve repositories belonging to the authenticated user.
    Supabase RLS ensures users can only access their own records.
    """

    repositories = await supabase_request(
        table="repositories",
        method="GET",
        headers=headers,
        params={
            "select": "*",
            "user_id": f"eq.{current_user['id']}",
            "order": "created_at.desc"
        }
    )

    return {
        "success": True,
        "count": len(repositories),
        "repositories": repositories
    }


@router.get("/pull-requests")
async def get_user_pull_requests(
    current_user: dict = Depends(get_current_user),
    headers: dict = Depends(get_supabase_headers)
):
    """
    Retrieve saved pull requests belonging to the authenticated user.
    Also retrieves the associated repository information.
    """

    pull_requests = await supabase_request(
        table="pull_requests",
        method="GET",
        headers=headers,
        params={
            "select": "*,repositories(name,full_name)",
            "user_id": f"eq.{current_user['id']}",
            "order": "github_created_at.desc"
        }
    )

    return {
        "success": True,
        "count": len(pull_requests),
        "pull_requests": pull_requests
    }
