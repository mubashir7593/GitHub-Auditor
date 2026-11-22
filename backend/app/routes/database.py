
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

@router.get("/repository-index-status")
async def get_repository_index_status(
    repository_name: str,
    connection_id: str,
    current_user: dict = Depends(get_current_user),
    headers: dict = Depends(get_supabase_headers)
):
    """
    Check saved code chunks and embedding status
    for the authenticated user's repository.
    """

    chunks = await supabase_request(
        table="code_chunks",
        method="GET",
        headers=headers,
        params={
            "select": "id,embedding",
            "user_id": f"eq.{current_user['id']}",
            "repository_name": f"eq.{repository_name}",
            "connection_id": f"eq.{connection_id}"
        }
    )

    total_chunks = len(chunks or [])

    embedded_chunks = sum(
        1 for chunk in (chunks or [])
        if chunk.get("embedding") is not None
    )

    missing_embeddings = total_chunks - embedded_chunks

    return {
        "success": True,
        "repository_name": repository_name,
        "total_chunks": total_chunks,
        "embedded_chunks": embedded_chunks,
        "missing_embeddings": missing_embeddings,
        "status": (
            "Completed"
            if total_chunks > 0 and missing_embeddings == 0
            else "Incomplete"
        )
    }
